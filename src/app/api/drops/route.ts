import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { createChefRecord, createDropRecord, findChefByUserId, listDrops, seedDemoChef } from "@/lib/store";

const dropSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  price: z.number().positive(),
  capacity: z.number().int().positive(),
  deliveryWindow: z.string().min(3),
  radiusKm: z.number().positive().max(50),
  status: z.enum(["draft", "open", "locked", "fulfilled"]).default("open"),
});

const limiter = createRateLimiter(40, 60_000);

async function getOrCreateChefProfile(user: { id: string; fullName: string; role: string; createdAt: string }) {
  const existingChef = await findChefByUserId(user.id);
  if (existingChef) return existingChef;

  const slugBase = user.fullName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "chef";

  return createChefRecord({
    id: crypto.randomUUID(),
    userId: user.id,
    slug: `${slugBase}-${user.id.slice(0, 8)}`,
    name: user.fullName,
    city: "Your city",
    cuisine: "Independent chef menu",
    bio: "A chef-run channel for limited menus, scheduled local delivery, and direct community access.",
    verified: false,
    deliveryRadiusKm: 10,
    createdAt: user.createdAt,
  });
}

export async function GET(request: Request) {
  await seedDemoChef();
  const { searchParams } = new URL(request.url);
  const dropId = searchParams.get("id");

  const allDrops = await listDrops();

  if (!dropId) {
    const response = NextResponse.json({ ok: true, drops: allDrops });
    addSecurityHeaders(response.headers);
    return response;
  }

  const drop = allDrops.find((entry) => entry.id === dropId);
  const response = NextResponse.json({ ok: true, drop: drop ?? null });
  addSecurityHeaders(response.headers);
  return response;
}

export async function POST(request: Request) {
  try {
    const requestKey = request.headers.get("x-forwarded-for") ?? "drop-create";
    const rateResult = limiter(requestKey);

    if (!rateResult.allowed) {
      const response = NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
      response.headers.set("Retry-After", String(Math.ceil((rateResult.retryAfterMs ?? 0) / 1000)));
      addSecurityHeaders(response.headers);
      return response;
    }

    const user = await getCurrentUser();
    if (!user || !hasPermission(user.role, "create_drop")) {
      const response = NextResponse.json({ ok: false, message: "Chef access is required to create a drop" }, { status: 403 });
      addSecurityHeaders(response.headers);
      return response;
    }

    const body = await request.json();
    const parsed = dropSchema.safeParse(body);

    if (!parsed.success) {
      const response = NextResponse.json(
        { ok: false, message: "Invalid drop payload", issues: parsed.error.flatten() },
        { status: 400 },
      );
      addSecurityHeaders(response.headers);
      return response;
    }

    const chef = await getOrCreateChefProfile(user);
    const created = {
      id: crypto.randomUUID(),
      chefId: chef.id,
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      capacity: parsed.data.capacity,
      remaining: parsed.data.capacity,
      status: parsed.data.status,
      deliveryWindow: parsed.data.deliveryWindow,
      radiusKm: parsed.data.radiusKm,
      createdAt: new Date().toISOString(),
    };

    await createDropRecord(created);

    const response = NextResponse.json({ ok: true, drop: created }, { status: 201 });
    addSecurityHeaders(response.headers);
    return response;
  } catch (error) {
    const response = NextResponse.json(
      { ok: false, message: "Unable to create drop", error: String(error) },
      { status: 500 },
    );
    addSecurityHeaders(response.headers);
    return response;
  }
}
