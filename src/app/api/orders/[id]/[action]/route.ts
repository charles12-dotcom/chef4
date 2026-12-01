import { z } from "zod";
import { api, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { cols } from "@/lib/db";
import { haversineKm, pinMatches } from "@/lib/domain";
import { env } from "@/lib/env";
import { AppError, notFound } from "@/lib/errors";
import { releaseToChef } from "@/lib/ledger";
import { assertOwnKey, findOrder } from "@/lib/policy";
import { signRead } from "@/lib/storage";

const pack = z.object({ packingPhotoKey: z.string().min(10), tagCode: z.string().trim().min(4).max(20) });
const deliver = z.object({ pin: z.string().length(6), handoffPhotoKey: z.string().min(10), lat: z.number(), lng: z.number() });
const dispute = z.object({ reason: z.string().trim().min(10).max(500) });

/** Evidence trail for an order: packing photo, sealed tag, handoff photo with GPS. Scoped to fan, kitchen or admin. */
export const GET = api({ limit: { max: 30, windowSec: 60 } }, async ({ user, params }) => {
  if (params.action !== "evidence") throw notFound();
  const o = await findOrder(user, params.id);
  const e = o.evidence;
  return {
    status: o.status,
    tagCode: e.tagCode,
    gps: e.gps,
    packingPhotoUrl: e.packingPhotoKey ? await signRead(e.packingPhotoKey) : null,
    handoffPhotoUrl: e.handoffPhotoKey ? await signRead(e.handoffPhotoKey) : null,
  };
});

export const POST = api({ roles: ["fan", "chef"], limit: { max: 12, windowSec: 60 } }, async ({ req, user, params }) => {
  const { orders } = await cols();
  const order = await findOrder(user, params.id);
  switch (params.action) {
    case "pack": {
      requireRole(user, ["chef"]);
      const b = await readJson(req, pack);
      assertOwnKey(user, "packing", b.packingPhotoKey);
      const res = await orders.updateOne(
        { _id: order._id, status: "paid" },
        { $set: { status: "packed", "evidence.packingPhotoKey": b.packingPhotoKey, "evidence.tagCode": b.tagCode } },
      );
      if (!res.modifiedCount) throw new AppError(409, "bad_state", "Only paid orders can be packed");
      return { ok: true };
    }
    case "deliver": {
      requireRole(user, ["chef"]);
      const b = await readJson(req, deliver);
      assertOwnKey(user, "handoff", b.handoffPhotoKey);
      if (!pinMatches(order._id.toHexString(), env().AUTH_SECRET, b.pin)) throw new AppError(403, "wrong_pin", "That PIN is not right. Ask the customer to check their dashboard");
      if (haversineKm(order.address, b) > 0.5) throw new AppError(422, "wrong_place", "You are not at the delivery address");
      const res = await orders.updateOne(
        { _id: order._id, status: "out_for_delivery" },
        { $set: { status: "delivered", deliveredAt: new Date(), "evidence.handoffPhotoKey": b.handoffPhotoKey, "evidence.gps": { lat: b.lat, lng: b.lng } } },
      );
      if (!res.modifiedCount) throw new AppError(409, "bad_state", "This order is not out for delivery");
      await releaseToChef(order); // the PIN handoff is what releases the payout
      return { ok: true };
    }
    case "dispute": {
      requireRole(user, ["fan"]);
      const b = await readJson(req, dispute);
      const recent = order.deliveredAt && Date.now() - order.deliveredAt.getTime() < 24 * 3600_000;
      if (!(order.status === "out_for_delivery" || (order.status === "delivered" && recent))) {
        throw new AppError(409, "bad_state", "Disputes are open while the order is on its way and for 24 hours after delivery");
      }
      await orders.updateOne({ _id: order._id }, { $set: { status: "disputed", dispute: { reason: b.reason, openedAt: new Date() } } });
      return { ok: true };
    }
    default:
      throw notFound();
  }
});
