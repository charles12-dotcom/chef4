import { z } from "zod";
import { api, readJson } from "@/lib/api";
import { cols } from "@/lib/db";
import { AppError } from "@/lib/errors";

const statusSchema = z.object({
  status: z.enum(["offline", "online", "delivering"]),
  location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
});

export const POST = api({ roles: ["fan", "chef", "courier", "admin"] }, async ({ req, user }) => {
  const body = await readJson(req, statusSchema);
  const { couriers } = await cols();
  const courier = await couriers.findOne({ userId: user._id });
  if (!courier) throw new AppError(404, "courier_not_registered", "Register as a courier before updating availability");

  await couriers.updateOne(
    { _id: courier._id },
    { $set: { status: body.status, location: body.location ?? courier.location, updatedAt: new Date() } },
  );
  return { ok: true, status: body.status };
});

export const GET = api({ roles: ["fan", "chef", "courier", "admin"] }, async ({ user }) => {
  const { couriers } = await cols();
  const courier = await couriers.findOne({ userId: user._id });
  if (!courier) throw new AppError(404, "courier_not_registered", "Courier profile not registered");
  return courier;
});
