import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser, setSessionCookie } from "@/lib/auth";
import { cols } from "@/lib/db";
import { addSecurityHeaders } from "@/lib/security";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  preferences: z
    .object({
      emailNotifications: z.boolean().optional(),
      smsNotifications: z.boolean().optional(),
      pushNotifications: z.boolean().optional(),
    })
    .optional(),
});

export async function GET() {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  const response = NextResponse.json({
    ok: true,
    profile: {
      id: user._id.toHexString(),
      email: user.email,
      fullName: user.fullName ?? user.name ?? "",
      phone: user.phone ?? "",
      role: user.role,
      country: user.country,
      savedAddresses: user.savedAddresses ?? [],
      preferences: user.preferences ?? {
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
      },
    },
  });
  addSecurityHeaders(response.headers);
  return response;
}

export async function PATCH(request: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateProfileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid profile payload", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.fullName !== undefined) {
    updates.fullName = parsed.data.fullName;
    updates.name = parsed.data.fullName;
  }
  if (parsed.data.phone !== undefined) {
    updates.phone = parsed.data.phone;
  }
  if (parsed.data.preferences !== undefined) {
    updates.preferences = {
      ...(user.preferences ?? {}),
      ...parsed.data.preferences,
    };
  }

  const { users } = await cols();
  await users.updateOne({ _id: user._id }, { $set: updates });

  const nextName = (updates.fullName as string | undefined) ?? user.fullName ?? user.name ?? "";
  const response = NextResponse.json({
    ok: true,
    profile: {
      id: user._id.toHexString(),
      email: user.email,
      fullName: nextName,
      phone: (updates.phone as string | undefined) ?? user.phone ?? "",
      role: user.role,
      preferences: updates.preferences ?? user.preferences,
    },
  });

  if (parsed.data.fullName !== undefined) {
    await setSessionCookie(response, {
      id: user._id.toHexString(),
      email: user.email,
      fullName: nextName,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
    });
  }

  addSecurityHeaders(response.headers);
  return response;
}
