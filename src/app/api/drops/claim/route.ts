import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { claimDropPortions, seedDemoChef } from "@/lib/store";

const claimSchema = z.object({
  dropId: z.string().min(1),
  quantity: z.number().int().positive().max(10),
});

const limiter = createRateLimiter(20, 60_000);

export async function POST(request: Request) {
  try {
    const requestKey = request.headers.get("x-forwarded-for") ?? "drop-claim";
    const rateResult = limiter(requestKey);

    if (!rateResult.allowed) {
      const response = NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
      response.headers.set("Retry-After", String(Math.ceil((rateResult.retryAfterMs ?? 0) / 1000)));
      addSecurityHeaders(response.headers);
      return response;
    }

    const user = await getCurrentUser();
    if (!user || !hasPermission(user.role, "claim_drop")) {
      const response = NextResponse.json({ ok: false, message: "Sign in with a fan account to reserve a drop" }, { status: 403 });
      addSecurityHeaders(response.headers);
      return response;
    }

    await seedDemoChef();
    const body = await request.json();
    const parsed = claimSchema.safeParse(body);

    if (!parsed.success) {
      const response = NextResponse.json(
        { ok: false, message: "Invalid claim payload", issues: parsed.error.flatten() },
        { status: 400 },
      );
      addSecurityHeaders(response.headers);
      return response;
    }

    const result = await claimDropPortions({
      dropId: parsed.data.dropId,
      fanId: user.id,
      quantity: parsed.data.quantity,
      createdAt: new Date().toISOString(),
    });

    const response = result.ok
      ? NextResponse.json({ ok: true, claim: result.claim, drop: result.drop }, { status: 201 })
      : NextResponse.json(result, { status: 409 });

    addSecurityHeaders(response.headers);
    return response;
  } catch (error) {
    const response = NextResponse.json(
      { ok: false, message: "Internal server error", error: String(error) },
      { status: 500 },
    );
    addSecurityHeaders(response.headers);
    return response;
  }
}
