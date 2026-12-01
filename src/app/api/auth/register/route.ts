import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, setSessionCookie, type UserRole } from "@/lib/auth";
import { cols, ObjectId, type Role } from "@/lib/db";

const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(["customer", "merchant", "courier"]).default("customer"),
  country: z.string().trim().length(2).transform((s) => s.toUpperCase()).optional().default("NG"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid registration payload", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { users } = await cols();
    const existingUser = await users.findOne({ email: parsed.data.email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ ok: false, message: "User already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const now = new Date();
    const userId = new ObjectId();
    const appRole = parsed.data.role;

    const dbRole: Role = appRole === "customer" ? "fan" : appRole === "merchant" ? "chef" : "courier";
    const sessionRole: UserRole = dbRole;

    const user = {
      _id: userId,
      email: parsed.data.email.toLowerCase(),
      name: parsed.data.fullName,
      fullName: parsed.data.fullName,
      passwordHash,
      role: dbRole,
      country: parsed.data.country,
      disabled: false,
      createdAt: now,
    };

    await users.insertOne(user);

    const response = NextResponse.json({
      ok: true,
      user: {
        id: userId.toHexString(),
        fullName: user.fullName,
        email: user.email,
        role: appRole,
      },
    });

    return setSessionCookie(response, {
      id: userId.toHexString(),
      fullName: user.fullName,
      email: user.email,
      role: sessionRole,
      createdAt: now.toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Registration failed", error: String(error) }, { status: 500 });
  }
}
