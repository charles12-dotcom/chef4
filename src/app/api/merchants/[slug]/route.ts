import { NextResponse } from "next/server";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { CHEF4Store } from "@/lib/CHEF4-store";

const limiter = createRateLimiter(60, 60_000);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const ip = request.headers.get("x-forwarded-for") ?? "merchant-detail";
  const rate = limiter(ip);

  if (!rate.allowed) {
    const response = NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
    response.headers.set("Retry-After", String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)));
    addSecurityHeaders(response.headers);
    return response;
  }

  const { slug } = await params;
  const merchant = CHEF4Store.getMerchantBySlug(slug);

  if (!merchant) {
    const response = NextResponse.json({ ok: false, message: "Merchant not found" }, { status: 404 });
    addSecurityHeaders(response.headers);
    return response;
  }

  if (merchant.verificationStatus !== "verified") {
    const response = NextResponse.json({ ok: false, message: "Merchant is not publicly available" }, { status: 403 });
    addSecurityHeaders(response.headers);
    return response;
  }

  const response = NextResponse.json({ ok: true, merchant });
  addSecurityHeaders(response.headers);
  return response;
}