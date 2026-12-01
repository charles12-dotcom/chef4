import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { createSubscriptionRecord, findActiveSubscription, findChefById, seedDemoChef } from "@/lib/store";

const subscribeSchema = z.object({
  chefId: z.string().min(1),
  tier: z.string().min(1),
});

const limiter = createRateLimiter(25, 60_000);

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "subscribe";
    const rate = limiter(ip);

    if (!rate.allowed) {
      const response = NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
      response.headers.set("Retry-After", String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)));
      addSecurityHeaders(response.headers);
      return response;
    }

    await seedDemoChef();
    const user = await getCurrentUser();
    if (!user || !hasPermission(user.role, "subscribe_to_channel")) {
      const response = NextResponse.json({ ok: false, message: "Sign in with a fan account to subscribe" }, { status: 403 });
      addSecurityHeaders(response.headers);
      return response;
    }

    const body = await request.json();
    const parsed = subscribeSchema.safeParse(body);

    if (!parsed.success) {
      const response = NextResponse.json({ ok: false, message: "Invalid subscription payload", issues: parsed.error.flatten() }, { status: 400 });
      addSecurityHeaders(response.headers);
      return response;
    }

    const chef = await findChefById(parsed.data.chefId);
    if (!chef) {
      const response = NextResponse.json({ ok: false, message: "Chef channel not found" }, { status: 404 });
      addSecurityHeaders(response.headers);
      return response;
    }

    const existingSubscription = await findActiveSubscription(user.id, chef.id);
    if (existingSubscription) {
      const response = NextResponse.json({ ok: true, subscription: existingSubscription, alreadySubscribed: true });
      addSecurityHeaders(response.headers);
      return response;
    }

    const subscription = {
      id: crypto.randomUUID(),
      chefId: chef.id,
      fanId: user.id,
      tier: parsed.data.tier,
      status: "active" as const,
      startedAt: new Date().toISOString(),
    };

    await createSubscriptionRecord(subscription);

    const response = NextResponse.json({ ok: true, subscription });
    addSecurityHeaders(response.headers);
    return response;
  } catch (error) {
    const response = NextResponse.json({ ok: false, message: "Unable to create subscription", error: String(error) }, { status: 500 });
    addSecurityHeaders(response.headers);
    return response;
  }
}
