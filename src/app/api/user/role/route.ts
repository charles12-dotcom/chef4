import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser, setSessionCookie } from "@/lib/auth";
import { cols } from "@/lib/db";

const roleSchema = z.object({
  role: z.enum(["chef", "fan"]),
});

/**
 * Restricted self-onboarding role endpoint:
 * - Never allows escalation to admin or courier.
 * - Prevents privileged users (admin/courier) from overwriting their role.
 * - Refreshes the signed session cookie to match the persisted DB role.
 */
export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = roleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid_role" }, { status: 422 });
  }

  // Prevent admin/courier accounts from mutating their own role via self-service
  if (user.role === "admin" || user.role === "courier") {
    return NextResponse.json({ ok: false, error: "role_locked" }, { status: 403 });
  }

  // Only allow fan -> chef onboarding or staying on current role; prevent arbitrary role hopping
  if (user.role === "chef" && parsed.data.role === "fan") {
    return NextResponse.json({ ok: false, error: "cannot_downgrade_merchant_role" }, { status: 403 });
  }

  const { users } = await cols();
  await users.updateOne(
    { _id: user._id },
    { $set: { role: parsed.data.role, updatedAt: new Date() } },
  );

  const response = NextResponse.json({ ok: true, role: parsed.data.role });
  return setSessionCookie(response, {
    id: user._id.toHexString(),
    email: user.email,
    fullName: user.fullName ?? user.name ?? "",
    role: parsed.data.role,
    createdAt: user.createdAt.toISOString(),
  });
}
