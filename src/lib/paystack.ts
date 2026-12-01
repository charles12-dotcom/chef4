import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";
import { AppError } from "./errors";

async function call<T>(path: string, body: unknown): Promise<T> {
  const key = env().PAYSTACK_SECRET_KEY;
  if (!key) throw new AppError(503, "payments_unavailable", "Payments are not configured yet");
  const res = await fetch(`https://api.paystack.co${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const json = (await res.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: T };
  if (!res.ok || !json.status) throw new AppError(502, "paystack_error", json.message ?? "Payment provider error");
  return json.data as T;
}

export const initTransaction = (p: { email: string; amountMinor: number; reference: string; metadata: Record<string, string>; callbackUrl: string }) =>
  call<{ authorization_url: string; reference: string }>("/transaction/initialize", {
    email: p.email,
    amount: p.amountMinor,
    reference: p.reference,
    metadata: p.metadata,
    callback_url: p.callbackUrl,
    currency: "NGN",
  });

export const refund = (reference: string, amountMinor?: number) => call("/refund", { transaction: reference, amount: amountMinor });

export function verifySignature(rawBody: string, signature: string | null) {
  const { PAYSTACK_WEBHOOK_SECRET, PAYSTACK_SECRET_KEY } = env();
  const key = PAYSTACK_WEBHOOK_SECRET ?? PAYSTACK_SECRET_KEY;
  if (!key || !signature) return false;
  const expected = Buffer.from(createHmac("sha512", key).update(rawBody).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
