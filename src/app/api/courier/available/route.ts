import { z } from "zod";
import { publicApi, readJson } from "@/lib/api";
import { cols } from "@/lib/db";
import { haversineKm } from "@/lib/domain";

const querySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().positive().max(100).default(15),
});

export const GET = publicApi({}, async ({ req }) => {
  const url = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return { ok: false, message: "lat, lng and optional radiusKm are required" };
  }

  const { couriers } = await cols();
  const profiles = await couriers.find({ status: { $ne: "offline" } }).toArray();
  const matches = profiles
    .filter((courier) => courier.verificationStatus === "verified" && courier.location)
    .map((courier) => ({
      courier,
      distanceKm: haversineKm(parsed.data, courier.location!),
    }))
    .filter((entry) => entry.distanceKm <= parsed.data.radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .map(({ courier, distanceKm }) => ({
      id: courier._id.toHexString(),
      fullName: courier.fullName,
      vehicleType: courier.vehicleType,
      city: courier.city,
      status: courier.status,
      distanceKm: Math.round(distanceKm * 10) / 10,
    }));

  return { ok: true, couriers: matches };
});
