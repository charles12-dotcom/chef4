import { z } from "zod";
import { api, readJson } from "@/lib/api";
import { cols, oid, ObjectId } from "@/lib/db";
import { regionalUsdCents, usdCentsToKobo } from "@/lib/domain";
import { env } from "@/lib/env";
import { notFound } from "@/lib/errors";
import { initTransaction } from "@/lib/paystack";

const body = z.object({ chefId: z.string(), tierId: z.string() });

/**
 * Starts a 30-day inner-circle pass (early access, live cooking, recipes, queue priority).
 * Priced in USD with regional multipliers, charged in NGN through Paystack.
 */
export const POST = api({ roles: ["fan"], limit: { max: 6, windowSec: 60 } }, async ({ req, user }) => {
  const b = await readJson(req, body);
  const chefId = oid(b.chefId);
  const { chefs } = await cols();
  const chef = chefId && (await chefs.findOne({ _id: chefId }));
  const tier = chef?.tiers.find((t) => t.id === b.tierId);
  if (!chef || !tier) throw notFound("Tier");
  const usd = regionalUsdCents(tier.priceUsdCents, user.country);
  const pay = await initTransaction({
    email: user.email,
    amountMinor: usdCentsToKobo(usd, env().FX_NGN_PER_USD),
    reference: `sp_${new ObjectId().toHexString()}`,
    metadata: { type: "pass", fanId: user._id.toHexString(), chefId: chef._id.toHexString(), tierId: tier.id },
    callbackUrl: `${env().APP_URL}/dashboard`,
  });
  return { paymentUrl: pay.authorization_url };
});
