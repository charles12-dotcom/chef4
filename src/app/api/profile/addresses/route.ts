import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { cols, type SavedAddress } from "@/lib/db";
import { addSecurityHeaders } from "@/lib/security";

const addressSchema = z.object({
  label: z.enum(["Home", "Work", "Other"]).default("Home"),
  street: z.string().trim().min(5).max(240),
  city: z.string().trim().min(2).max(80),
  notes: z.string().trim().max(240).optional(),
  isDefault: z.boolean().optional().default(false),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional()
    .default({ lat: 6.4474, lng: 3.4737 }),
});

const patchAddressSchema = z.object({
  id: z.string().min(1),
  isDefault: z.boolean().optional(),
  label: z.enum(["Home", "Work", "Other"]).optional(),
  street: z.string().trim().min(5).max(240).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  notes: z.string().trim().max(240).optional(),
});

export async function GET() {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true, addresses: user.savedAddresses ?? [] });
  addSecurityHeaders(response.headers);
  return response;
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const parsed = addressSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid address", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const existing = [...(user.savedAddresses ?? [])];
  const makeDefault = parsed.data.isDefault || existing.length === 0;
  const normalized = makeDefault
    ? existing.map((a) => ({ ...a, isDefault: false }))
    : existing;

  const newAddress: SavedAddress = {
    id: `addr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label: parsed.data.label,
    street: parsed.data.street,
    city: parsed.data.city,
    notes: parsed.data.notes,
    isDefault: makeDefault,
    coordinates: parsed.data.coordinates,
  };

  const nextAddresses = makeDefault ? [newAddress, ...normalized] : [...normalized, newAddress];
  const { users } = await cols();
  await users.updateOne(
    { _id: user._id },
    { $set: { savedAddresses: nextAddresses, updatedAt: new Date() } },
  );

  const response = NextResponse.json({ ok: true, address: newAddress, addresses: nextAddresses });
  addSecurityHeaders(response.headers);
  return response;
}

export async function PATCH(request: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const parsed = patchAddressSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Invalid update payload" }, { status: 400 });
  }

  const existing = user.savedAddresses ?? [];
  if (!existing.some((a) => a.id === parsed.data.id)) {
    return NextResponse.json({ ok: false, message: "Address not found" }, { status: 404 });
  }

  const nextAddresses = existing.map((addr) => {
    if (addr.id !== parsed.data.id) {
      return parsed.data.isDefault ? { ...addr, isDefault: false } : addr;
    }
    return {
      ...addr,
      label: parsed.data.label ?? addr.label,
      street: parsed.data.street ?? addr.street,
      city: parsed.data.city ?? addr.city,
      notes: parsed.data.notes ?? addr.notes,
      isDefault: parsed.data.isDefault ?? addr.isDefault,
    };
  });

  // Keep default address first so checkout picks it automatically
  nextAddresses.sort((a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)));

  const { users } = await cols();
  await users.updateOne(
    { _id: user._id },
    { $set: { savedAddresses: nextAddresses, updatedAt: new Date() } },
  );

  const response = NextResponse.json({ ok: true, addresses: nextAddresses });
  addSecurityHeaders(response.headers);
  return response;
}

export async function DELETE(request: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, message: "Address id required" }, { status: 400 });
  }

  const filtered = (user.savedAddresses ?? []).filter((a) => a.id !== id);
  if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
    filtered[0] = { ...filtered[0], isDefault: true };
  }

  const { users } = await cols();
  await users.updateOne(
    { _id: user._id },
    { $set: { savedAddresses: filtered, updatedAt: new Date() } },
  );

  const response = NextResponse.json({ ok: true, addresses: filtered });
  addSecurityHeaders(response.headers);
  return response;
}
