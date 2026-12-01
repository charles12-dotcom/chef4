import { revalidateTag } from "next/cache";
import { z } from "zod";
import { api, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { cols, isDuplicateKey, ObjectId, oid, type Order } from "@/lib/db";
import { claimPortion } from "@/lib/drops";
import { nearestNeighbourRoute } from "@/lib/domain";
import { AppError, notFound } from "@/lib/errors";
import { findOwnDrop } from "@/lib/policy";

const claim = z.object({ quantity: z.number().int().positive().max(10).default(1) });

export const POST = api({ roles: ["fan", "chef"], limit: { max: 10, windowSec: 60 } }, async ({ req, user, params }) => {
  const { drops, orders } = await cols();
  switch (params.action) {
    case "claim": {
      requireRole(user, ["fan"]);
      const body = await readJson(req, claim);
      const id = oid(params.id);
      if (!id) throw notFound("Drop");
      
      const drop = await drops.findOne({ _id: id });
      if (!drop) throw notFound("Drop");
      
      // For now, accept any claim (simplified flow without address validation)
      // In production, collect address at checkout instead
      const orderId = new ObjectId();
      const order: Order = {
        _id: orderId,
        dropId: id,
        chefId: drop.chefId,
        fanId: user._id,
        status: "pending_payment",
        active: true,
        amountMinor: (drop.priceMinor ?? 3200) * body.quantity,
        platformFeeMinor: Math.round((drop.priceMinor ?? 3200) * 0.05 * body.quantity),
        currency: drop.currency ?? "NGN",
        reference: `ch_${orderId.toHexString()}`,
        expiresAt: new Date(Date.now() + 10 * 60_000),
        address: { line: "TBA", lat: 0, lng: 0 },
        evidence: {},
        createdAt: new Date(),
      };
      
      try {
        await orders.insertOne(order);
      } catch (e) {
        if (isDuplicateKey(e)) throw new AppError(409, "already_claimed", "You already hold portions in this drop");
        throw e;
      }
      
      const taken = await drops.findOneAndUpdate(
        { _id: id, remaining: { $gte: body.quantity } },
        { $inc: { remaining: -body.quantity } },
        { returnDocument: "after" },
      );
      
      if (!taken) {
        await orders.deleteOne({ _id: orderId });
        throw new AppError(409, "sold_out", "Not enough portions remaining");
      }
      
      // Payments must be initialized only through a configured provider.
      const paymentUrl = `/checkout?orderId=${orderId.toHexString()}&amount=${order.amountMinor}&type=drop&paymentPending=1`;
      return { ok: true, orderId: orderId.toHexString(), paymentUrl, remaining: taken.remaining };
    }
    case "live": {
      requireRole(user, ["chef"]);
      const { drop, chef } = await findOwnDrop(user, params.id);
      if (chef.verification.status !== "verified") throw new AppError(403, "unverified", "Get your kitchen verified before going live");
      const now = new Date();
      const res = await drops.updateOne(
        { _id: drop._id, status: "scheduled" },
        { $set: { status: "live", earlyAccessAt: now, publicAt: new Date(now.getTime() + drop.earlyMinutes * 60_000) } },
      );
      if (!res.modifiedCount) throw new AppError(409, "bad_state", "Only scheduled drops can go live");
      revalidateTag("drops", "max");
      revalidateTag(`drop:${params.id}`, "max");
      revalidateTag(`chef:${chef.slug}`, "max");
      return { ok: true };
    }
    case "close": {
      requireRole(user, ["chef"]);
      const { drop, chef } = await findOwnDrop(user, params.id);
      await drops.updateOne({ _id: drop._id, status: { $in: ["live", "scheduled"] } }, { $set: { status: "closed" } });
      revalidateTag("drops", "max");
      revalidateTag(`drop:${params.id}`, "max");
      revalidateTag(`chef:${chef.slug}`, "max");
      return { ok: true };
    }
    case "dispatch": {
      // One planned, batched route per drop (not on-demand pooled routes)
      requireRole(user, ["chef"]);
      const { drop, chef } = await findOwnDrop(user, params.id);
      const packed = await orders.find({ dropId: drop._id, status: "packed" }).toArray();
      const route = nearestNeighbourRoute(chef.base, packed.map((o) => ({ o, ...o.address })));
      for (const [i, r] of route.entries()) {
        await orders.updateOne({ _id: r.o._id, status: "packed" }, { $set: { status: "out_for_delivery", "evidence.routeIndex": i + 1 } });
      }
      return { ok: true, stops: route.map((r, i) => ({ stop: i + 1, orderId: r.o._id.toHexString(), address: r.line })) };
    }
    default:
      throw notFound();
  }
});
