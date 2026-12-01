import { NextResponse } from "next/server";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { CHEF4Store } from "@/lib/CHEF4-store";

const limiter = createRateLimiter(60, 60_000);

export async function GET(request: Request) {
  const result = limiter(request.headers.get("x-forwarded-for") ?? "health-check");

  let checks: Record<string, { ok: boolean; count?: number; error?: string }> = {};
  let overall = true;

  try {
    const merchants = CHEF4Store.getMerchants();
    checks.merchants = { ok: true, count: merchants.length };
    if (merchants.length === 0) { overall = false; checks.merchants.ok = false; checks.merchants.error = "No merchants"; }
  } catch (e) {
    overall = false;
    checks.merchants = { ok: false, error: String(e) };
  }

  try {
    const couriers = CHEF4Store.getCouriers();
    checks.couriers = { ok: true, count: couriers.length };
    if (couriers.length === 0) { overall = false; checks.couriers.ok = false; checks.couriers.error = "No couriers"; }
  } catch (e) {
    overall = false;
    checks.couriers = { ok: false, error: String(e) };
  }

  try {
    const orders = CHEF4Store.getOrders();
    checks.orders = { ok: true, count: orders.length };
  } catch (e) {
    overall = false;
    checks.orders = { ok: false, error: String(e) };
  }

  try {
    const zones = CHEF4Store.zones;
    checks.zones = { ok: true, count: zones.length };
  } catch (e) {
    overall = false;
    checks.zones = { ok: false, error: String(e) };
  }

  const response = NextResponse.json({
    ok: overall,
    service: "chef4",
    status: overall ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    checks,
  });

  if (!result.allowed) {
    response.headers.set("Retry-After", String(Math.ceil((result.retryAfterMs ?? 0) / 1000)));
    return NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
  }

  addSecurityHeaders(response.headers);
  return response;
}
