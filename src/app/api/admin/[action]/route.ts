import { revalidateTag } from "next/cache";
import { z } from "zod";
import { api, readJson } from "@/lib/api";
import { cols, oid, ObjectId } from "@/lib/db";
import { resolveDispute } from "@/lib/ledger";
import { AppError, notFound } from "@/lib/errors";
import { findOrder } from "@/lib/policy";
import { CHEF4Store } from "@/lib/CHEF4-store";

const verify = z.object({ chefId: z.string(), decision: z.enum(["verified", "rejected"]) });
const resolve = z.object({ orderId: z.string(), fault: z.enum(["chef", "courier", "customer"]) });
const linkMerchant = z.object({ userId: z.string(), merchantId: z.string().min(1) });

export const POST = api({ roles: ["admin"], limit: { max: 30, windowSec: 60 } }, async ({ req, user, params }) => {
  const { chefs, audit, users } = await cols();
  switch (params.action) {
    case "link-merchant": {
      const b = await readJson(req, linkMerchant);
      const userId = oid(b.userId);
      const merchant = CHEF4Store.getMerchantById(b.merchantId);
      if (!userId || !merchant) throw notFound("Merchant account");
      const linked = await users.findOne({ merchantId: b.merchantId, _id: { $ne: userId } });
      if (linked) throw new AppError(409, "merchant_already_linked", "That merchant is already linked to another account");
      const target = await users.findOneAndUpdate(
        { _id: userId, role: "chef" },
        { $set: { merchantId: b.merchantId } },
        { returnDocument: "after" },
      );
      if (!target) throw notFound("Merchant account");
      await audit.insertOne({ _id: new ObjectId(), actorId: user._id, action: "merchant.linked", target: target._id.toHexString(), at: new Date() });
      return { ok: true, userId: target._id.toHexString(), merchantId: merchant.id };
    }
    case "verify-chef": {
      const b = await readJson(req, verify);
      const id = oid(b.chefId);
      const chef = id && (await chefs.findOneAndUpdate({ _id: id, "verification.status": "pending" }, { $set: { "verification.status": b.decision } }));
      if (!chef) throw notFound("Pending kitchen");
      await audit.insertOne({ _id: new ObjectId(), actorId: user._id, action: `chef.${b.decision}`, target: chef._id.toHexString(), at: new Date() });
      revalidateTag(`chef:${chef.slug}`, "max");
      revalidateTag("drops", "max");
      return { ok: true };
    }
    case "resolve-dispute": {
      const b = await readJson(req, resolve);
      const order = await findOrder(user, b.orderId);
      if (order.status !== "disputed") throw new AppError(409, "bad_state", "This order has no open dispute");
      await resolveDispute(order, b.fault);
      await audit.insertOne({ _id: new ObjectId(), actorId: user._id, action: `dispute.${b.fault}`, target: b.orderId, at: new Date() });
      return { ok: true };
    }
    default:
      throw notFound();
  }
});
