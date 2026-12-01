import { NextResponse } from "next/server";
import { z } from "zod";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { CHEF4Store } from "@/lib/CHEF4-store";

const limiter = createRateLimiter(60, 60_000);

const querySchema = z.object({
  category: z.string().optional(),
  city: z.string().optional(),
  search: z.string().optional(),
  minRating: z.coerce.number().optional(),
});

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "merchant-list";
  const rate = limiter(ip);

  if (!rate.allowed) {
    const response = NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
    response.headers.set("Retry-After", String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)));
    addSecurityHeaders(response.headers);
    return response;
  }

  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    category: url.searchParams.get("category") ?? undefined,
    city: url.searchParams.get("city") ?? undefined,
    search: url.searchParams.get("search") ?? undefined,
    minRating: url.searchParams.get("minRating") ?? undefined,
  });

  if (!parsed.success) {
    const response = NextResponse.json({ ok: false, message: "Invalid query", issues: parsed.error.flatten() }, { status: 400 });
    addSecurityHeaders(response.headers);
    return response;
  }

  const { category, city, search, minRating } = parsed.data;
  let merchants = CHEF4Store.getMerchants(category, city);

  if (minRating && minRating > 0) {
    merchants = merchants.filter((m) => m.rating >= minRating);
  }

  if (search?.trim()) {
    const q = search.toLowerCase();
    merchants = merchants.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.cuisineOrType.toLowerCase().includes(q) ||
        m.menuItems.some((d) => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)),
    );
  }

  const response = NextResponse.json({ ok: true, merchants, count: merchants.length });
  addSecurityHeaders(response.headers);
  return response;
}