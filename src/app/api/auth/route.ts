import { NextResponse } from "next/server";
import { z } from "zod";
import { hasPermission, type UserRole } from "@/lib/auth";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";

const authSchema = z.object({
  role: z.enum(["guest", "fan", "chef", "admin"]),
  permission: z.string().min(1),
});

const limiter = createRateLimiter(30, 60_000);

export async function POST(request: Request) {
  try {
    const requestKey = request.headers.get("x-forwarded-for") ?? "auth-check";
    const rateResult = limiter(requestKey);

    if (!rateResult.allowed) {
      const response = NextResponse.json(
        { ok: false, message: "Rate limit exceeded" },
        { status: 429 },
      );
      response.headers.set("Retry-After", String(Math.ceil((rateResult.retryAfterMs ?? 0) / 1000)));
      addSecurityHeaders(response.headers);
      return response;
    }

    const body = await request.json();
    const parsed = authSchema.safeParse(body);

    if (!parsed.success) {
      const response = NextResponse.json(
        { ok: false, message: "Invalid auth payload", issues: parsed.error.flatten() },
        { status: 400 },
      );
      addSecurityHeaders(response.headers);
      return response;
    }

    const role = parsed.data.role as UserRole;
    const allowed = hasPermission(role, parsed.data.permission);

    const response = NextResponse.json({ ok: true, role, permission: parsed.data.permission, allowed });
    addSecurityHeaders(response.headers);
    return response;
  } catch (error) {
    const response = NextResponse.json(
      { ok: false, message: "Auth check failed", error: String(error) },
      { status: 500 },
    );
    addSecurityHeaders(response.headers);
    return response;
  }
}
