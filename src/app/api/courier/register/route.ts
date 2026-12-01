import { z } from "zod";
import { api, readJson } from "@/lib/api";
import { cols, ObjectId } from "@/lib/db";

const courierRegistration = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  vehicleType: z.enum(["bicycle", "motorbike", "car", "van"]),
  licensePlate: z.string().trim().max(20).optional(),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().length(2).transform((value) => value.toUpperCase()),
  location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
});

export const POST = api({ roles: ["fan", "chef", "courier", "admin"], limit: { max: 5, windowSec: 60 } }, async ({ req, user }) => {
  const body = await readJson(req, courierRegistration);
  const { couriers } = await cols();
  const existing = await couriers.findOne({ userId: user._id });
  const now = new Date();

  if (existing) {
    await couriers.updateOne(
      { _id: existing._id },
      { $set: { ...body, status: existing.status ?? "offline", verificationStatus: "pending", updatedAt: now } },
    );
    return { ok: true, courierId: existing._id.toHexString(), verificationStatus: "pending" };
  }

  const courier = {
    _id: new ObjectId(),
    userId: user._id,
    fullName: body.fullName,
    phone: body.phone,
    vehicleType: body.vehicleType,
    licensePlate: body.licensePlate,
    city: body.city,
    country: body.country,
    location: body.location,
    status: "offline" as const,
    verificationStatus: "pending" as const,
    createdAt: now,
    updatedAt: now,
  };

  await couriers.insertOne(courier);
  return { ok: true, courierId: courier._id.toHexString(), verificationStatus: "pending" };
});
