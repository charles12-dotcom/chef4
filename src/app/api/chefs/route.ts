import { NextResponse } from "next/server";
import { z } from "zod";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { createChefRecord, listChefs, seedDemoChef } from "@/lib/store";

const limiter = createRateLimiter(30, 60_000);

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "chef-list";
  const rate = limiter(ip);

  if (!rate.allowed) {
    const response = NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
    response.headers.set("Retry-After", String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)));
    addSecurityHeaders(response.headers);
    return response;
  }

  await seedDemoChef();
  const response = NextResponse.json({ ok: true, chefs: await listChefs() });
  addSecurityHeaders(response.headers);
  return response;
}

const chefCreateSchema = z.object({
  name: z.string().min(2),
  city: z.string().min(2),
  cuisine: z.string().min(2),
  bio: z.string().min(10),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = chefCreateSchema.safeParse(body);

    if (!parsed.success) {
      const response = NextResponse.json({ ok: false, message: "Invalid chef payload", issues: parsed.error.flatten() }, { status: 400 });
      addSecurityHeaders(response.headers);
      return response;
    }

    const chef = {
      id: crypto.randomUUID(),
      userId: body.userId ?? crypto.randomUUID(),
      slug: parsed.data.name.toLowerCase().replace(/\s+/g, "-"),
      name: parsed.data.name,
      city: parsed.data.city,
      cuisine: parsed.data.cuisine,
      bio: parsed.data.bio,
      verified: true,
      deliveryRadiusKm: 10,
      createdAt: new Date().toISOString(),
    };

    await createChefRecord(chef);

    const response = NextResponse.json({ ok: true, chef });
    addSecurityHeaders(response.headers);
    return response;
  } catch (error) {
    const response = NextResponse.json({ ok: false, message: "Unable to create chef", error: String(error) }, { status: 500 });
    addSecurityHeaders(response.headers);
    return response;
  }
}
