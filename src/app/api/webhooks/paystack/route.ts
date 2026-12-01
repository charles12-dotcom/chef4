import { NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { cols, isDuplicateKey, ObjectId, oid } from "@/lib/db";
import { platformFee } from "@/lib/domain";
import { markPaid } from "@/lib/drops";
import { env } from "@/lib/env";
import { errFields, log } from "@/lib/log";
import { verifySignature } from "@/lib/paystack";
import { settleMarketplaceOrderPayment } from "@/lib/order-settlement";

interface Event {
  event: string;
  data: { id: number; reference: string; amount: number; metadata?: Record<string, string> };
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-paystack-signature"))) return new Response("invalid signature", { status: 401 });
  const evt = JSON.parse(raw) as Event;
  if (evt.event !== "charge.success") return NextResponse.json({ ok: true, ignored: true });

  const { webhookEvents, subscriptions, ledger } = await cols();
  const eventId = `paystack:${evt.event}:${evt.data.id}`;
  try {
    await webhookEvents.insertOne({ _id: eventId, receivedAt: new Date() }); // idempotency: Paystack retries
  } catch (e) {
    if (isDuplicateKey(e)) return NextResponse.json({ ok: true, duplicate: true });
    throw e;
  }
  try {
    const m = evt.data.metadata ?? {};
    if (m.type === "marketplace") {
      await settleMarketplaceOrderPayment({
        reference: evt.data.reference,
        paidAmountMinor: evt.data.amount,
      });
    } else if (m.type === "drop") {
      const result = await markPaid(evt.data.reference, evt.data.amount);
      log("INFO", "drop payment", { reference: evt.data.reference, result });
    } else if (m.type === "pass") {
      const fanId = oid(m.fanId ?? "");
      const chefId = oid(m.chefId ?? "");
      if (!fanId || !chefId) throw new Error("pass payment without ids");
      const now = new Date();
      const existing = await subscriptions.findOne({ fanId, chefId });
      const from = existing && existing.periodEnd > now ? existing.periodEnd : now;
      await subscriptions.updateOne(
        { fanId, chefId },
        { $set: { tierId: m.tierId ?? "t1", periodEnd: new Date(from.getTime() + 30 * 86_400_000) }, $setOnInsert: { _id: new ObjectId(), createdAt: now } },
        { upsert: true },
      );
      const fee = platformFee(evt.data.amount, env().PLATFORM_FEE_SUB);
      await ledger.insertOne({ _id: new ObjectId(), chefId, kind: "subscription", amountMinor: evt.data.amount - fee, currency: "NGN", at: now });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    await webhookEvents.deleteOne({ _id: eventId }); // let Paystack retry
    Sentry.captureException(e);
    log("ERROR", "webhook failed", { eventId, ...errFields(e) });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
