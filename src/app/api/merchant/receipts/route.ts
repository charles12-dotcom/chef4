import { z } from "zod";
import { api } from "@/lib/api";
import { cols } from "@/lib/db";
import { CHEF4Store } from "@/lib/CHEF4-store";
import { AppError, notFound } from "@/lib/errors";

const querySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  merchantId: z.string().min(1).optional(),
});

export const GET = api({ roles: ["chef", "admin"], limit: { max: 30, windowSec: 60 } }, async ({ req, user }) => {
  const url = new URL(req.url);
  const parsed = querySchema.safeParse({
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
  });
  if (!parsed.success) throw new Error("Invalid date range");

  const merchant = user.role === "admin"
    ? parsed.data.merchantId
      ? CHEF4Store.getMerchantById(parsed.data.merchantId)
      : null
    : user.merchantId
      ? CHEF4Store.getMerchantById(user.merchantId)
      : CHEF4Store.merchants.find((entry: { userId: string }) => entry.userId === user._id.toHexString()) ?? null;
  if (user.role === "admin" && !parsed.data.merchantId) {
    throw new AppError(400, "merchant_required", "Select a merchant to view receipts");
  }
  if (!merchant) {
    if (user.role === "admin") throw notFound("Merchant");
    throw new AppError(403, "merchant_not_linked", "Your account is not linked to a merchant");
  }
  if (user.role !== "admin" && parsed.data.merchantId && parsed.data.merchantId !== merchant.id) {
    throw notFound("Merchant");
  }

  const { merchantReceipts } = await cols();
  const receipts = await merchantReceipts.find({ merchantId: merchant.id }).toArray();
  const filtered = receipts.filter((receipt) => {
    const time = receipt.paidAt.getTime();
    if (parsed.data.from && time < new Date(parsed.data.from).getTime()) return false;
    if (parsed.data.to && time > new Date(parsed.data.to).getTime()) return false;
    return true;
  });

  return {
    ok: true,
    merchant: { id: merchant.id, name: merchant.name },
    receipts: filtered,
    summary: {
      grossMinor: filtered.reduce((sum, entry) => sum + entry.grossAmountMinor, 0),
      commissionMinor: filtered.reduce((sum, entry) => sum + entry.commissionMinor, 0),
      deliveryFeeMinor: filtered.reduce((sum, entry) => sum + entry.deliveryFeeMinor, 0),
      courierPayoutMinor: filtered.reduce((sum, entry) => sum + entry.courierPayoutMinor, 0),
      netMinor: filtered.reduce((sum, entry) => sum + entry.netAmountMinor, 0),
    },
  };
});
