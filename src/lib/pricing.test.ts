import { describe, it, expect, vi, beforeEach } from "vitest";
import { ObjectId } from "mongodb";
import {
  currencyExponent,
  toStripeMinorAmount,
  calculateMarketplaceMinorPricing,
} from "./pricing";

const store = {
  orders: new Map<string, Record<string, unknown>>(),
  merchantReceipts: new Map<string, Record<string, unknown>>(),
  ledger: new Map<string, Record<string, unknown>>(),
  failLedgerInsertOnce: false,
};

function makeCol(map: Map<string, Record<string, unknown>>) {
  return {
    async insertOne(doc: Record<string, unknown>) {
      const id = String(doc._id ?? map.size);
      if (map === store.ledger && store.failLedgerInsertOnce) {
        store.failLedgerInsertOnce = false;
        throw new Error("temporary ledger outage");
      }
      if (map.has(id)) throw Object.assign(new Error("Duplicate key"), { code: 11000 });
      map.set(id, { ...doc });
      return { insertedId: doc._id };
    },
    async findOne(query: Record<string, unknown>) {
      for (const doc of map.values()) {
        const match = Object.entries(query).every(([k, v]) =>
          v instanceof ObjectId && doc[k] instanceof ObjectId
            ? (doc[k] as ObjectId).equals(v)
            : doc[k] === v,
        );
        if (match) return doc;
      }
      return null;
    },
    async updateOne(filter: Record<string, unknown>, update: { $set?: Record<string, unknown>; $push?: Record<string, unknown> }) {
      const doc = await this.findOne(filter);
      if (!doc) return { matchedCount: 0, modifiedCount: 0 };
      const next = { ...doc, ...(update.$set ?? {}) };
      if (update.$push) {
        for (const [key, value] of Object.entries(update.$push)) {
          next[key] = [...((next[key] as unknown[] | undefined) ?? []), value];
        }
      }
      map.set(String(doc._id), next);
      return { matchedCount: 1, modifiedCount: 1 };
    },
  };
}

vi.mock("./db", async () => {
  const { ObjectId: MongoObjectId } = await import("mongodb");
  return {
    ObjectId: MongoObjectId,
    isDuplicateKey: (error: unknown) => (error as { code?: number })?.code === 11000,
    cols: async () => ({
      orders: makeCol(store.orders),
      merchantReceipts: makeCol(store.merchantReceipts),
      ledger: makeCol(store.ledger),
    }),
  };
});

import { cols } from "./db";
import { settleMarketplaceOrderPayment } from "./order-settlement";

describe("currency & Stripe minor-unit conversion", () => {
  it("handles zero-decimal, two-decimal, and three-decimal currencies", () => {
    expect(currencyExponent("JPY")).toBe(0);
    expect(currencyExponent("ngn")).toBe(2);
    expect(currencyExponent("USD")).toBe(2);
    expect(currencyExponent("KWD")).toBe(3);

    expect(toStripeMinorAmount(1500, "JPY")).toBe(1500);
    expect(toStripeMinorAmount(19.99, "USD")).toBe(1999);
    expect(toStripeMinorAmount(18500, "NGN")).toBe(1850000);
    expect(toStripeMinorAmount(12.345, "KWD")).toBe(12345);
  });
});

describe("marketplace minor-unit pricing", () => {
  it("charges delivery fee below ₦10,000 (1,000,000 kobo) and waives above", () => {
    const under = calculateMarketplaceMinorPricing({
      items: [{ unitPriceMinor: 400_000, quantity: 1 }],
      tipMinor: 50_000,
    });
    expect(under.subtotalMinor).toBe(400_000);
    expect(under.deliveryFeeMinor).toBe(185_000);
    expect(under.serviceFeeMinor).toBe(12_000);
    expect(under.taxMinor).toBe(30_000);
    expect(under.amountMinor).toBe(400_000 + 185_000 + 12_000 + 30_000 + 50_000);

    const over = calculateMarketplaceMinorPricing({
      items: [{ unitPriceMinor: 1_200_000, quantity: 1 }],
    });
    expect(over.deliveryFeeMinor).toBe(0);
  });

  it("waives delivery fee for CHEF4 Plus members", () => {
    const plus = calculateMarketplaceMinorPricing({
      items: [{ unitPriceMinor: 300_000, quantity: 1 }],
      isPlusMember: true,
    });
    expect(plus.deliveryFeeMinor).toBe(0);
  });
});

describe("idempotent marketplace order settlement", () => {
  beforeEach(() => {
    store.orders.clear();
    store.merchantReceipts.clear();
    store.ledger.clear();
    store.failLedgerInsertOnce = false;
  });

  it("retries settlement after a ledger write fails without losing the receipt or hold", async () => {
    const { orders, merchantReceipts, ledger } = await cols();
    const orderId = new ObjectId();
    const reference = "retry_ref_" + orderId.toHexString();
    await orders.insertOne({
      _id: orderId, merchantId: "m-terra", commissionRate: 0.14,
      items: [{ productId: "p1", name: "Mixed Grill", unitPriceMinor: 500_000, quantity: 1, modifiers: [] }],
      fanId: new ObjectId(), status: "pending_payment", active: true, amountMinor: 737_500,
      platformFeeMinor: 25_000, currency: "NGN", reference, expiresAt: new Date(Date.now() + 60_000),
      address: { line: "12 Admiralty Way", lat: 6.44, lng: 3.45 }, evidence: {}, createdAt: new Date(),
    });
    store.failLedgerInsertOnce = true;

    await expect(settleMarketplaceOrderPayment({ reference, paidAmountMinor: 737_500 })).rejects.toThrow("temporary ledger outage");
    expect((await orders.findOne({ _id: orderId }))?.status).toBe("pending_payment");
    expect(await merchantReceipts.findOne({ orderId })).not.toBeNull();

    const result = await settleMarketplaceOrderPayment({ reference, paidAmountMinor: 737_500 });
    expect(result.settled).toBe(true);
    expect((await orders.findOne({ _id: orderId }))?.status).toBe("paid");
    expect(await ledger.findOne({ orderId, kind: "hold" })).not.toBeNull();
  });

  it("settles a pending_payment order once and rejects amount or currency mismatch", async () => {
    const { orders, merchantReceipts, ledger } = await cols();
    const orderId = new ObjectId();
    const reference = `test_ref_${orderId.toHexString()}`;

    await orders.insertOne({
      _id: orderId,
      merchantId: "m-terra",
      merchantName: "Terra Grill",
      commissionRate: 0.14,
      deliveryFeeMinor: 185_000,
      courierPayoutMinor: 148_000,
      items: [
        {
          productId: "p1",
          name: "Mixed Grill",
          unitPriceMinor: 500_000,
          quantity: 1,
          modifiers: [],
        },
      ],
      fanId: new ObjectId(),
      status: "pending_payment",
      active: true,
      amountMinor: 737_500,
      platformFeeMinor: 25_000,
      currency: "NGN",
      reference,
      expiresAt: new Date(Date.now() + 60_000),
      address: { line: "12 Admiralty Way", lat: 6.44, lng: 3.45 },
      evidence: {},
      createdAt: new Date(),
    });

    await expect(
      settleMarketplaceOrderPayment({ reference, paidAmountMinor: 100 }),
    ).rejects.toThrow("amount mismatch");

    await expect(
      settleMarketplaceOrderPayment({
        reference,
        paidAmountMinor: 737_500,
        paidCurrency: "USD",
      }),
    ).rejects.toThrow("currency mismatch");

    const first = await settleMarketplaceOrderPayment({
      reference,
      paidAmountMinor: 737_500,
      paidCurrency: "NGN",
    });
    expect(first.settled).toBe(true);

    const second = await settleMarketplaceOrderPayment({
      reference,
      paidAmountMinor: 737_500,
      paidCurrency: "NGN",
    });
    expect(second.settled).toBe(false);

    const receipt = await merchantReceipts.findOne({ reference });
    expect(receipt?.grossAmountMinor).toBe(500_000);
    expect(receipt?.commissionMinor).toBe(70_000);
    expect(receipt?.netAmountMinor).toBe(430_000);

    const ledgerEntry = await ledger.findOne({ orderId });
    expect(ledgerEntry?.amountMinor).toBe(430_000);
  });
});
