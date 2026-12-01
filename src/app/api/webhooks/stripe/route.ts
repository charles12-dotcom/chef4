import { NextResponse } from "next/server";
import Stripe from "stripe";
import * as Sentry from "@sentry/nextjs";
import { cols, isDuplicateKey, ObjectId, oid } from "@/lib/db";
import { platformFee } from "@/lib/domain";
import { env } from "@/lib/env";
import { errFields, log } from "@/lib/log";
import { settleMarketplaceOrderPayment } from "@/lib/order-settlement";

export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) {
    return NextResponse.json({ ok: false, error: "stripe_webhook_unconfigured" }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return new Response("missing signature", { status: 400 });
  }

  const raw = await req.text();
  const stripe = new Stripe(secretKey);

  let evt: Stripe.Event;
  try {
    evt = stripe.webhooks.constructEvent(raw, signature, webhookSecret);
  } catch {
    return new Response("invalid signature", { status: 401 });
  }

  if (evt.type !== "checkout.session.completed") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const { webhookEvents, subscriptions, ledger } = await cols();
  const eventId = `stripe:${evt.id}`;
  try {
    await webhookEvents.insertOne({ _id: eventId, receivedAt: new Date() });
  } catch (e) {
    if (isDuplicateKey(e)) return NextResponse.json({ ok: true, duplicate: true });
    throw e;
  }

  try {
    const session = evt.data.object as Stripe.Checkout.Session;
    const m = session.metadata ?? {};

    if (m.type === "marketplace") {
      await settleMarketplaceOrderPayment({
        reference: m.reference,
        orderIdHex: m.orderId,
        paidAmountMinor: session.amount_total ?? 0,
        paidCurrency: session.currency ?? "ngn",
      });
    } else if (m.type === "subscription" || m.type === "pass") {
      const fanId = oid(m.fanId ?? "");
      const chefId = oid(m.chefId ?? "");
      if (fanId && chefId) {
        const now = new Date();
        const existing = await subscriptions.findOne({ fanId, chefId });
        const from = existing && existing.periodEnd > now ? existing.periodEnd : now;
        await subscriptions.updateOne(
          { fanId, chefId },
          {
            $set: { tierId: m.tier ?? m.tierId ?? "t1", periodEnd: new Date(from.getTime() + 30 * 86_400_000) },
            $setOnInsert: { _id: new ObjectId(), createdAt: now },
          },
          { upsert: true },
        );
        const amountMinor = session.amount_total ?? 0;
        const fee = platformFee(amountMinor, env().PLATFORM_FEE_SUB);
        await ledger.insertOne({
          _id: new ObjectId(),
          chefId,
          kind: "subscription",
          amountMinor: amountMinor - fee,
          currency: (session.currency ?? "ngn").toUpperCase(),
          at: now,
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    await webhookEvents.deleteOne({ _id: eventId });
    Sentry.captureException(e);
    log("ERROR", "stripe webhook failed", { eventId, ...errFields(e) });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
