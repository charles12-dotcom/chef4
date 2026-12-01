import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { cols } from "@/lib/db";

const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  bio: z.string().trim().max(500).optional(),
  city: z.string().trim().min(2).max(60),
  country: z.string().trim().length(2).toUpperCase(),
  specialties: z.array(z.string().trim().min(1).max(30)).max(8).optional().default([]),
  yearsExperience: z.enum(["0-2", "3-5", "6-10", "10+"]).optional(),
  idDocKey: z.string().min(10).optional(),
  workCredentialKey: z.string().min(10).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const { chefs } = await cols();
  const userId = (user as any)._id ?? (user as any).id;
  const chef = await chefs.findOne({ userId });
  return NextResponse.json({ ok: true, chef: chef ?? null });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  requireRole(user as any, ["chef"]);

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "validation_error", issues: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { chefs } = await cols();
  const now = new Date();
  const userId = (user as any)._id ?? (user as any).id;
  const data = {
    ...parsed.data,
    userId,
    updatedAt: now,
  };

  await chefs.updateOne(
    { userId },
    {
      $set: data,
      $setOnInsert: { createdAt: now, verified: false },
    },
    { upsert: true },
  );

  return NextResponse.json({ ok: true });
}
