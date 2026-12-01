import { NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import { currentUser } from "@/lib/auth";
import { cols, ObjectId } from "@/lib/db";
import { initTransaction } from "@/lib/paystack";
import { addSecurityHeaders, createRateLimiter } from "@/lib/security";
import { CHEF4Store } from "@/lib/CHEF4-store";
import { calculateMarketplaceMinorPricing } from "@/lib/pricing";

const cartItemSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(1),
  unitPriceMinor: z.number().int().positive().optional(),
  quantity: z.number().int().positive().max(20),
  modifiers: z.array(z.string()).default([]),
  specialInstructions: z.string().max(500).optional(),
});

const createSchema = z.object({
  merchantId: z.string().min(1),
  merchantName: z.string().min(1),
  items: z.array(cartItemSchema).min(1).max(50),
  address: z.object({
    line: z.string().min(3).max(300),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  tipMinor: z.number().int().min(0).default(0),
  provider: z.enum(["paystack", "stripe"]),
  idempotencyKey: z.string().min(8).max(120).optional(),
});

const limiter = createRateLimiter(10, 60_000);

export async function GET() {
  const user = await currentUser();
  if (!user) {
    const response = NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    addSecurityHeaders(response.headers);
    return response;
  }

  const { orders } = await cols();
  const list = await orders
    .find({ fanId: user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  const response = NextResponse.json({
    ok: true,
    orders: list.map((o) => ({
      id: o._id.toHexString(),
      reference: o.reference,
      merchantId: o.merchantId,
      merchantName: o.merchantName,
      status: o.status,
      amountMinor: o.amountMinor,
      currency: o.currency,
      items: o.items ?? [],
      address: o.address,
      createdAt: o.createdAt,
      paidAt: o.paidAt,
      deliveredAt: o.deliveredAt,
    })),
  });
  addSecurityHeaders(response.headers);
  return response;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "checkout";
  const rate = limiter(ip);
  if (!rate.allowed) {
    const response = NextResponse.json({ ok: false, message: "Too many checkout attempts" }, { status: 429 });
    response.headers.set("Retry-After", String(Math.ceil((rate.retryAfterMs ?? 0) / 1000)));
    addSecurityHeaders(response.headers);
    return response;
  }

  try {
    const user = await currentUser();
    if (!user) {
      const response = NextResponse.json({ ok: false, message: "Sign in to place an order" }, { status: 401 });
      addSecurityHeaders(response.headers);
      return response;
    }

    const parsed = createSchema.safeParse(await request.json());
    if (!parsed.success) {
      const response = NextResponse.json(
        { ok: false, message: "Invalid checkout payload", issues: parsed.error.flatten() },
        { status: 400 },
      );
      addSecurityHeaders(response.headers);
      return response;
    }

    const data = parsed.data;

    // Enforce merchant verification & availability server-side
    const merchant =
      CHEF4Store.getMerchantById(data.merchantId) ??
      CHEF4Store.getMerchantBySlug(data.merchantId);

    if (!merchant || !merchant.isVerified || merchant.verificationStatus !== "verified") {
      const response = NextResponse.json(
        { ok: false, message: "Merchant is not verified or publicly available" },
        { status: 409 },
      );
      addSecurityHeaders(response.headers);
      return response;
    }

    // Recompute authoritative item prices from merchant catalog (convert NGN major -> kobo minor)
    const verifiedItems = [];
    for (const requested of data.items) {
      const product = merchant.menuItems.find((item) => item.id === requested.productId);
      if (!product || !product.inStock || product.isAvailableNow === false) {
        const response = NextResponse.json(
          { ok: false, message: `Item unavailable: ${requested.name}` },
          { status: 409 },
        );
        addSecurityHeaders(response.headers);
        return response;
      }
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        unitPriceMinor: Math.round(product.price * 100),
        quantity: requested.quantity,
        modifiers: requested.modifiers,
        specialInstructions: requested.specialInstructions,
      });
    }

    const pricing = calculateMarketplaceMinorPricing({
      items: verifiedItems,
      tipMinor: data.tipMinor,
      isPlusMember: false,
    });

    const { orders } = await cols();

    // Duplicate checkout protection when idempotencyKey is supplied
    if (data.idempotencyKey) {
      const existing = await orders.findOne({
        fanId: user._id,
        reference: `ch4_${data.idempotencyKey}`,
        status: "pending_payment",
      });
      if (existing) {
        const response = NextResponse.json(
          { ok: false, message: "Duplicate checkout request already in progress", orderId: existing._id.toHexString() },
          { status: 409 },
        );
        addSecurityHeaders(response.headers);
        return response;
      }
    }

    const orderId = new ObjectId();
    const reference = data.idempotencyKey ? `ch4_${data.idempotencyKey}` : `ch4_${orderId.toHexString()}`;
    const order = {
      _id: orderId,
      merchantId: merchant.id,
      merchantName: merchant.name,
      commissionRate: merchant.commissionRate ?? 0.14,
      deliveryFeeMinor: pricing.deliveryFeeMinor,
      courierPayoutMinor: pricing.courierPayoutMinor,
      items: verifiedItems,
      fanId: user._id,
      status: "pending_payment" as const,
      active: true,
      amountMinor: pricing.amountMinor,
      platformFeeMinor: pricing.platformFeeMinor,
      currency: "NGN" as const,
      reference,
      expiresAt: new Date(Date.now() + 15 * 60_000),
      address: data.address,
      evidence: {},
      timeline: [{ status: "pending_payment" as const, at: new Date(), note: "Order created awaiting payment" }],
      createdAt: new Date(),
    };

    await orders.insertOne(order);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    if (data.provider === "paystack") {
      if (!process.env.PAYSTACK_SECRET_KEY) {
        await orders.deleteOne({ _id: orderId });
        const response = NextResponse.json({ ok: false, message: "Paystack is not configured" }, { status: 503 });
        addSecurityHeaders(response.headers);
        return response;
      }
      try {
        const transaction = await initTransaction({
          email: user.email,
          amountMinor: pricing.amountMinor,
          reference,
          metadata: { type: "marketplace", orderId: orderId.toHexString(), fanId: user._id.toHexString() },
          callbackUrl: `${appUrl}/checkout?order=${orderId.toHexString()}&provider=paystack`,
        });
        const response = NextResponse.json({
          ok: true,
          orderId: orderId.toHexString(),
          provider: "paystack",
          checkoutUrl: transaction.authorization_url,
          reference,
        });
        addSecurityHeaders(response.headers);
        return response;
      } catch (err) {
        await orders.updateOne({ _id: orderId }, { $set: { status: "expired", active: false } });
        throw err;
      }
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      await orders.deleteOne({ _id: orderId });
      const response = NextResponse.json({ ok: false, message: "Stripe is not configured" }, { status: 503 });
      addSecurityHeaders(response.headers);
      return response;
    }

    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: "ngn",
              unit_amount: pricing.amountMinor,
              product_data: { name: `CHEF4 order from ${merchant.name}` },
            },
            quantity: 1,
          },
        ],
        success_url: `${appUrl}/checkout?order=${orderId.toHexString()}&provider=stripe&success=1`,
        cancel_url: `${appUrl}/checkout?order=${orderId.toHexString()}&provider=stripe&cancel=1`,
        metadata: {
          type: "marketplace",
          orderId: orderId.toHexString(),
          fanId: user._id.toHexString(),
          reference,
        },
      });

      const response = NextResponse.json({
        ok: true,
        orderId: orderId.toHexString(),
        provider: "stripe",
        checkoutUrl: session.url,
        reference,
      });
      addSecurityHeaders(response.headers);
      return response;
    } catch (err) {
      await orders.updateOne({ _id: orderId }, { $set: { status: "expired", active: false } });
      throw err;
    }
  } catch (error) {
    const response = NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "Checkout failed" },
      { status: 500 },
    );
    addSecurityHeaders(response.headers);
    return response;
  }
}
