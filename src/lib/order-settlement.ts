import type { Collection, OptionalUnlessRequiredId } from "mongodb";
import { cols, isDuplicateKey, ObjectId, type LedgerEntry, type MerchantReceiptEntry } from "./db";

async function insertOnce<T extends { _id: ObjectId | string }>(collection: Collection<T>, document: T) {
  try {
    await collection.insertOne(document as OptionalUnlessRequiredId<T>);
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
  }
}

/**
 * Shared idempotent marketplace order payment settlement used by both Paystack and Stripe webhooks.
 */
export async function settleMarketplaceOrderPayment(params: {
  reference?: string;
  orderIdHex?: string;
  paidAmountMinor: number;
  paidCurrency?: string;
}): Promise<{ settled: boolean }> {
  const { orders, merchantReceipts, ledger } = await cols();

  const query = params.reference
    ? { reference: params.reference }
    : params.orderIdHex && ObjectId.isValid(params.orderIdHex)
      ? { _id: new ObjectId(params.orderIdHex) }
      : null;

  if (!query) throw new Error("Missing order lookup identifier");

  const order = await orders.findOne(query);
  if (!order) throw new Error("Marketplace order not found");
  if (order.status !== "pending_payment" && order.status !== "paid") {
    throw new Error("Marketplace order cannot be settled from status " + order.status);
  }

  if (params.paidCurrency) {
    const expected = (order.currency ?? "NGN").toUpperCase();
    const given = params.paidCurrency.toUpperCase();
    if (expected !== given) {
      throw new Error(`Marketplace payment currency mismatch: expected ${expected}, got ${given}`);
    }
  }

  if (params.paidAmountMinor !== order.amountMinor) {
    throw new Error(
      `Marketplace payment amount mismatch: expected ${order.amountMinor}, got ${params.paidAmountMinor}`,
    );
  }

  const subtotalMinor = (order.items ?? []).reduce(
    (sum, item) => sum + item.unitPriceMinor * item.quantity,
    0,
  );
  const commissionRate = order.commissionRate ?? 0.14;
  const commissionMinor = Math.round(subtotalMinor * commissionRate);
  const deliveryFeeMinor = Math.max(0, order.deliveryFeeMinor ?? 0);
  const courierPayoutMinor = order.courierPayoutMinor ?? 0;

  const paidAt = order.paidAt ?? new Date();
  const receipt: MerchantReceiptEntry = {
    _id: "merchant_receipt:" + order._id.toHexString(),
    merchantId: order.merchantId ?? "",
    orderId: order._id,
    reference: order.reference,
    grossAmountMinor: subtotalMinor,
    commissionMinor,
    deliveryFeeMinor,
    courierPayoutMinor,
    netAmountMinor: subtotalMinor - commissionMinor,
    currency: order.currency ?? "NGN",
    paidAt,
  };
  await insertOnce(merchantReceipts, receipt);

  const hold: LedgerEntry = {
    _id: "hold:" + order._id.toHexString(),
    ...(order.chefId ? { chefId: order.chefId } : order.merchantId ? { merchantId: order.merchantId } : {}),
    orderId: order._id,
    kind: "hold",
    amountMinor: subtotalMinor - commissionMinor,
    currency: order.currency ?? "NGN",
    at: paidAt,
  };
  if (!hold.chefId && !hold.merchantId) throw new Error("Marketplace order has no merchant or chef owner");
  await insertOnce(ledger, hold);

  if (order.status === "paid") return { settled: false };
  const paid = await orders.updateOne(
    { _id: order._id, status: "pending_payment" },
    {
      $set: { status: "paid", paidAt, active: true },
      $push: { timeline: { status: "paid", at: paidAt, note: "Payment verified" } },
    },
  );
  return { settled: paid.modifiedCount > 0 };

}
