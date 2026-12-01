import { NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import { currentUser, hasPermission } from "@/lib/auth";
import { cols, oid, ObjectId, type Order } from "@/lib/db";
import { platformFee } from "@/lib/domain";
import { initTransaction } from "@/lib/paystack";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { CHEF4Store } from "@/lib/CHEF4-store";
import { calculateMarketplaceMinorPricing, toStripeMinorAmount } from "@/lib/pricing";

const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(1),
  unitPriceMinor: z.number().int().nonnegative(),
  quantity: z.number().int().positive().max(20),
  modifiers: z.array(z.string()).default([]),
  specialInstructions: z.string().max(500).optional(),
});

const checkoutSchema = z.object({
  type: z.enum(["subscription", "drop", "marketplace"]),
  chefId: z.string().optional().default(""),
  merchantId: z.string().optional().default(""),
  merchantName: z.string().optional().default(""),
  tier: z.string().optional(),
  amount: z.number().positive().optional(),
  currency: z.string().default("NGN"),
  items: z.array(checkoutItemSchema).optional().default([]),
  address: z
    .object({
      line: z.string().min(5),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

const limiter = createRateLimiter(20, 60_000);

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "checkout";
    const rate = limiter(ip);

    if (!rate.allowed) {
      const response = NextResponse.json({ ok: false, message: "Rate limit exceeded" }, { status: 429 });
      response.headers.set("Retry-After", String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)));
      addSecurityHeaders(response.headers);
      return response;
    }

    const user = await currentUser();
    if (!user || user.role !== "fan") {
      const response = NextResponse.json({ ok: false, message: "Sign in with a customer account to continue to checkout" }, { status: 403 });
      addSecurityHeaders(response.headers);
      return response;
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      const response = NextResponse.json(
        { ok: false, message: "Invalid checkout payload", issues: parsed.error.flatten() },
        { status: 400 },
      );
      addSecurityHeaders(response.headers);
      return response;
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (parsed.data.type === "marketplace") {
      if (!parsed.data.address || parsed.data.items.length === 0 || !parsed.data.merchantId) {
        const response = NextResponse.json({ ok: false, message: "Merchant, address, and items are required" }, { status: 400 });
        addSecurityHeaders(response.headers);
        return response;
      }

      const merchant = CHEF4Store.getMerchantById(parsed.data.merchantId);
      if (!merchant || !merchant.isVerified || merchant.verificationStatus !== "verified") {
        const response = NextResponse.json({ ok: false, message: "Merchant is not publicly available" }, { status: 409 });
        addSecurityHeaders(response.headers);
        return response;
      }

      const verifiedItems = parsed.data.items.map((requested) => {
        const product = merchant.menuItems.find((item) => item.id === requested.productId);
        if (!product || !product.inStock || product.isAvailableNow === false) {
          throw new Error(`Unavailable product: ${requested.productId}`);
        }
        return {
          productId: product.id,
          name: product.name,
          unitPriceMinor: Math.round(product.price * 100),
          quantity: requested.quantity,
          modifiers: requested.modifiers,
          specialInstructions: requested.specialInstructions,
        };
      });

      const pricing = calculateMarketplaceMinorPricing({ items: verifiedItems });
      const amountMinor = pricing.amountMinor;
      const orderId = new ObjectId();
      const order: Order = {
        _id: orderId,
        merchantId: merchant.id,
        merchantName: merchant.name,
        commissionRate: merchant.commissionRate ?? 0.14,
        deliveryFeeMinor: pricing.deliveryFeeMinor,
        courierPayoutMinor: pricing.courierPayoutMinor,
        fanId: user._id,
        items: verifiedItems,
        status: "pending_payment",
        active: true,
        amountMinor,
        platformFeeMinor: pricing.platformFeeMinor,
        currency: "NGN",
        reference: `c4_${orderId.toHexString()}`,
        expiresAt: new Date(Date.now() + 15 * 60_000),
        address: parsed.data.address,
        evidence: {},
        createdAt: new Date(),
      };

      const { orders } = await cols();
      await orders.insertOne(order);

      try {
        const pay = await initTransaction({
          email: user.email,
          amountMinor,
          reference: order.reference,
          metadata: { type: "marketplace", orderId: orderId.toHexString(), merchantId: merchant.id },
          callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/orders?order=${orderId.toHexString()}`,
        });
        const response = NextResponse.json({ ok: true, orderId: orderId.toHexString(), provider: "paystack", checkoutUrl: pay.authorization_url, sessionId: pay.reference });
        addSecurityHeaders(response.headers);
        return response;
      } catch (error) {
        await orders.updateOne({ _id: orderId }, { $set: { status: "expired", active: false } });
        throw error;
      }
    }

    if (secretKey) {
      const stripe = new Stripe(secretKey);
      const session = await stripe.checkout.sessions.create({
        mode: parsed.data.type === "subscription" ? "subscription" : "payment",
        line_items: [
          {
            price_data: {
              unit_amount: toStripeMinorAmount(parsed.data.amount ?? 0, parsed.data.currency),
              currency: parsed.data.currency.toLowerCase(),
              product_data: {
                name: parsed.data.type === "subscription" ? `CHEF4 ${parsed.data.tier ?? "membership"}` : "CHEF4 drop",
              },
            },
            quantity: 1,
          },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/checkout?success=1`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/checkout?cancel=1`,
        metadata: {
          chefId: parsed.data.chefId,
          fanId: user._id.toHexString(),
          tier: parsed.data.tier ?? "standard",
          type: parsed.data.type,
        },
      });

      const response = NextResponse.json({ ok: true, checkoutUrl: session.url, sessionId: session.id, provider: "stripe" });
      addSecurityHeaders(response.headers);
      return response;
    }

    const response = NextResponse.json(
      { ok: false, message: "Live payment provider is not configured", code: "payments_unavailable" },
      { status: 503 },
    );

    addSecurityHeaders(response.headers);
    return response;
  } catch (error) {
    const response = NextResponse.json({ ok: false, message: "Checkout failed", error: String(error) }, { status: 500 });
    addSecurityHeaders(response.headers);
    return response;
  }
}
