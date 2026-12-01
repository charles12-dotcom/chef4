import type { Filter } from "mongodb";
import { cols, isDuplicateKey, oid, ObjectId, type Order, type User } from "./db";
import { canClaimNow, haversineKm, platformFee } from "./domain";
import { env } from "./env";
import { AppError, notFound } from "./errors";
import { log } from "./log";
import { initTransaction, refund } from "./paystack";

/** Give back portions held by orders whose payment window ran out. */
export async function releaseExpired(dropId?: ObjectId) {
  const { orders, drops } = await cols();
  const filter: Filter<Order> = { status: "pending_payment", expiresAt: { $lt: new Date() }, ...(dropId ? { dropId } : {}) };
  let n = 0;
  for (;;) {
    // Flipping the order first guarantees each portion is returned exactly once.
    const o = await orders.findOneAndUpdate(filter, { $set: { status: "expired", active: false } });
    if (!o) return n;
    await drops.updateOne({ _id: o.dropId }, { $inc: { remaining: 1 } });
    n++;
  }
}

export async function claimPortion(user: User, dropId: string, address: { line: string; lat: number; lng: number }) {
  const { drops, chefs, orders, subscriptions } = await cols();
  const id = oid(dropId);
  if (!id) throw notFound("Drop");
  await releaseExpired(id);

  const drop = await drops.findOne({ _id: id });
  if (!drop || drop.status !== "live") throw new AppError(409, "not_live", "This drop is not open right now");
  const chef = await chefs.findOne({ _id: drop.chefId });
  if (!chef || chef.verification.status !== "verified") throw new AppError(409, "unverified", "This kitchen is not verified yet");

  const sub = await subscriptions.findOne({ fanId: user._id, chefId: drop.chefId, periodEnd: { $gt: new Date() } });
  if (!canClaimNow(drop, !!sub, new Date())) {
    throw new AppError(403, "early_access", "Subscribers go first. This drop opens to everyone shortly");
  }
  if (haversineKm(chef.base, address) > chef.deliveryRadiusKm) {
    throw new AppError(422, "out_of_radius", `Delivery is limited to ${chef.deliveryRadiusKm} km around ${chef.city}`);
  }

  const orderId = new ObjectId();
  const order: Order = {
    _id: orderId,
    dropId: id,
    chefId: drop.chefId,
    fanId: user._id,
    status: "pending_payment",
    active: true,
    amountMinor: drop.priceMinor + drop.deliveryFeeMinor,
    platformFeeMinor: platformFee(drop.priceMinor, env().PLATFORM_FEE_DROP),
    currency: drop.currency,
    reference: `ch_${orderId.toHexString()}`,
    expiresAt: new Date(Date.now() + 10 * 60_000),
    address,
    evidence: {},
    createdAt: new Date(),
  };

  // 1) the unique partial index rejects a second active claim by the same fan
  try {
    await orders.insertOne(order);
  } catch (e) {
    if (isDuplicateKey(e)) throw new AppError(409, "already_claimed", "You already hold a portion in this drop");
    throw e;
  }
  // 2) one atomic update: succeeds only while portions remain, so we can never oversell
  const taken = await drops.findOneAndUpdate(
    { _id: id, status: "live", remaining: { $gt: 0 } },
    { $inc: { remaining: -1 } },
    { returnDocument: "after" },
  );
  if (!taken) {
    await orders.deleteOne({ _id: orderId });
    throw new AppError(409, "sold_out", "Sold out. Every portion has been claimed");
  }
  // 3) payment is authorised and held; a failure here must give the portion back
  try {
    const pay = await initTransaction({
      email: user.email,
      amountMinor: order.amountMinor,
      reference: order.reference,
      metadata: { type: "drop", orderId: orderId.toHexString() },
      callbackUrl: `${env().APP_URL}/dashboard`,
    });
    return { orderId: orderId.toHexString(), paymentUrl: pay.authorization_url, remaining: taken.remaining };
  } catch (e) {
    await orders.updateOne({ _id: orderId }, { $set: { status: "expired", active: false } });
    await drops.updateOne({ _id: id }, { $inc: { remaining: 1 } });
    throw e;
  }
}

/** Called by the payment webhook once Paystack confirms the charge. Safe to call repeatedly. */
export async function markPaid(reference: string, paidMinor: number) {
  const { orders, drops, ledger } = await cols();
  const order = await orders.findOne({ reference });
  if (!order) return "unknown";
  if (paidMinor !== order.amountMinor) {
    log("WARNING", "amount mismatch, refunding", { reference, paidMinor, expected: order.amountMinor });
    await refund(reference).catch(() => undefined);
    return "amount_mismatch";
  }
  if (order.status !== "pending_payment" && order.status !== "expired") return "already_processed";

  const late = order.status === "expired"; // paid after the 10 minute window: try to take a portion again
  if (late) {
    const got = await drops.findOneAndUpdate({ _id: order.dropId, status: "live", remaining: { $gt: 0 } }, { $inc: { remaining: -1 } });
    if (!got) {
      await refund(reference);
      return "refunded_late";
    }
  }
  try {
    const res = await orders.updateOne(
      { _id: order._id, status: { $in: ["pending_payment", "expired"] } },
      { $set: { status: "paid", paidAt: new Date(), active: true } },
    );
    if (res.modifiedCount) {
      await ledger.insertOne({ _id: new ObjectId(), chefId: order.chefId ?? new ObjectId(), orderId: order._id, kind: "hold", amountMinor: order.amountMinor, currency: order.currency, at: new Date() });
    }
  } catch (e) {
    if (late && isDuplicateKey(e)) {
      await drops.updateOne({ _id: order.dropId }, { $inc: { remaining: 1 } });
      await refund(reference);
      return "refunded_late";
    }
    throw e;
  }
  return "paid";
}
