import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession, verifyPassword } from "@/lib/auth";
import { cols } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid login payload", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown";
    const rl = await rateLimit("login", `${ip}:${parsed.data.email}`, 5, 300);
    if (!rl.ok) {
      return NextResponse.json({ ok: false, message: "Too many attempts. Try again in a few minutes." }, { status: 429 });
    }

    const { users } = await cols();
    const user = await users.findOne({ email: parsed.data.email });

    if (!user) {
      return NextResponse.json({ ok: false, message: "User not found" }, { status: 404 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid || user.disabled) {
      return NextResponse.json({ ok: false, message: "Email or password is incorrect" }, { status: 401 });
    }

    await createSession(user);
    return NextResponse.json({ ok: true, role: user.role });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Login failed", error: String(error) }, { status: 500 });
  }
}
