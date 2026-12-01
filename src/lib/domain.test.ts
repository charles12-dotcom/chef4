import { describe, expect, it } from "vitest";
import { canClaimNow, deliveryPin, haversineKm, nearestNeighbourRoute, pinMatches, platformFee, regionalUsdCents, settleDispute, usdCentsToKobo } from "./domain";
import { rateLimit } from "./rate-limit";

describe("geo", () => {
  it("measures roughly 11 km between Yaba and Lekki", () => {
    const d = haversineKm({ lat: 6.5158, lng: 3.3896 }, { lat: 6.4474, lng: 3.4723 });
    expect(d).toBeGreaterThan(9);
    expect(d).toBeLessThan(13);
  });
  it("orders stops by nearest neighbour", () => {
    const start = { lat: 0, lng: 0 };
    const route = nearestNeighbourRoute(start, [{ lat: 0, lng: 3, n: "far" }, { lat: 0, lng: 1, n: "near" }, { lat: 0, lng: 2, n: "mid" }]);
    expect(route.map((r) => r.n)).toEqual(["near", "mid", "far"]);
  });
});

describe("delivery PIN", () => {
  const secret = "x".repeat(32);
  it("is 6 digits, stable per order and different across orders", () => {
    const a = deliveryPin("order-a", secret);
    expect(a).toMatch(/^\d{6}$/);
    expect(deliveryPin("order-a", secret)).toBe(a);
    expect(deliveryPin("order-b", secret)).not.toBe(a);
  });
  it("only accepts the exact PIN", () => {
    const pin = deliveryPin("o1", secret);
    expect(pinMatches("o1", secret, pin)).toBe(true);
    expect(pinMatches("o1", secret, "000000" === pin ? "111111" : "000000")).toBe(false);
    expect(pinMatches("o1", secret, pin.slice(0, 5))).toBe(false);
  });
});

describe("money", () => {
  it("takes the fee on food only", () => expect(platformFee(650_000, 0.05)).toBe(32_500));
  it("applies regional pricing with a $1 floor", () => {
    expect(regionalUsdCents(800, "NG")).toBe(320);
    expect(regionalUsdCents(800, "GB")).toBe(800);
    expect(regionalUsdCents(100, "NG")).toBe(100);
  });
  it("converts USD cents to kobo", () => expect(usdCentsToKobo(320, 1500)).toBe(480_000));
});

describe("dispute fault rule", () => {
  const o = { amountMinor: 800_000, platformFeeMinor: 32_500 };
  it("chef fault refunds the customer and pays the chef nothing", () => expect(settleDispute("chef", o)).toEqual({ refundFan: 800_000, chefEarns: 0, platformCost: 0 }));
  it("courier fault refunds the customer but the chef is still paid", () => expect(settleDispute("courier", o)).toEqual({ refundFan: 800_000, chefEarns: 767_500, platformCost: 800_000 }));
  it("customer fault means no refund", () => expect(settleDispute("customer", o)).toEqual({ refundFan: 0, chefEarns: 767_500, platformCost: 0 }));
});

describe("early access", () => {
  const now = new Date("2026-11-01T12:00:00Z");
  const drop = { status: "live", earlyAccessAt: new Date("2026-11-01T11:50:00Z"), publicAt: new Date("2026-11-01T12:05:00Z") };
  it("lets members in first", () => {
    expect(canClaimNow(drop, true, now)).toBe(true);
    expect(canClaimNow(drop, false, now)).toBe(false);
    expect(canClaimNow(drop, false, new Date("2026-11-01T12:06:00Z"))).toBe(true);
  });
  it("is closed when not live", () => expect(canClaimNow({ ...drop, status: "closed" }, true, now)).toBe(false));
});

describe("rate limit (memory fallback)", () => {
  it("blocks after the limit", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push((await rateLimit("t", "ip-1", 3, 60)).ok);
    expect(results).toEqual([true, true, true, false]);
  });
});
