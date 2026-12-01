import { cols, isDuplicateKey, ObjectId, type Order } from "./db";
import { settleDispute, type Fault } from "./domain";
import { refund } from "./paystack";

/** Append-only. The chef's balance is the sum of release, subscription and clawback entries. */
export async function releaseToChef(order: Order) {
  const { orders, ledger } = await cols();
  const items = order.items ?? [];
  const gross = items.length ? items.reduce((sum, item) => sum + item.unitPriceMinor * item.quantity, 0) : order.amountMinor;
  const commission = items.length ? Math.round(gross * (order.commissionRate ?? 0.14)) : order.platformFeeMinor;
  const net = gross - commission;
  const owner = order.chefId ? { chefId: order.chefId } : order.merchantId ? { merchantId: order.merchantId } : null;
  if (!owner) throw new Error("Cannot release order without a merchant or chef owner");
  const at = new Date();
  for (const entry of [
    { _id: "release:" + order._id.toHexString(), ...owner, orderId: order._id, kind: "release" as const, amountMinor: net, currency: order.currency, at },
    { _id: "platform_fee:" + order._id.toHexString(), ...owner, orderId: order._id, kind: "platform_fee" as const, amountMinor: commission, currency: order.currency, at },
  ]) {
    try {
      await ledger.insertOne(entry);
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
    }
  }
  await orders.updateOne({ _id: order._id, releasedMinor: { $exists: false } }, { $set: { releasedMinor: net } });
}

export async function resolveDispute(order: Order, fault: Fault) {
  const { orders, ledger } = await cols();
  const s = settleDispute(fault, order);
  if (s.refundFan > 0) await refund(order.reference, s.refundFan);
  const released = order.releasedMinor ?? 0;
  const owner = order.chefId ? { chefId: order.chefId } : order.merchantId ? { merchantId: order.merchantId } : null;
  if (!owner) throw new Error("Cannot resolve order without a merchant or chef owner");
  const at = new Date();
  if (fault === "chef" && released) {
    await ledger.insertOne({ _id: "clawback:" + order._id.toHexString(), ...owner, orderId: order._id, kind: "clawback", amountMinor: -released, currency: order.currency, at });
  }
  if (fault !== "chef") await releaseToChef(order);
  if (fault === "courier") {
    await ledger.insertOne({ _id: "platform_cost:" + order._id.toHexString(), ...owner, orderId: order._id, kind: "platform_cost", amountMinor: -s.platformCost, currency: order.currency, at });
  }
  const refunded = s.refundFan > 0;
  await orders.updateOne(
    { _id: order._id },
    { $set: { status: refunded ? "refunded" : "delivered", active: !refunded, "dispute.fault": fault, "dispute.resolvedAt": at } },
  );
}
