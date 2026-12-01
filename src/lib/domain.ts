// Pure business rules: no I/O, fully unit-tested.
import { createHmac, timingSafeEqual } from "node:crypto";

export type LatLng = { lat: number; lng: number };
export type Fault = "chef" | "courier" | "customer";

export function haversineKm(a: LatLng, b: LatLng) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** One planned route per drop instead of ASAP pooled routes: visit the closest remaining stop each time. */
export function nearestNeighbourRoute<T extends LatLng>(start: LatLng, stops: T[]): T[] {
  const left = [...stops];
  const route: T[] = [];
  let here = start;
  while (left.length) {
    let best = 0;
    for (let i = 1; i < left.length; i++) if (haversineKm(here, left[i]) < haversineKm(here, left[best])) best = i;
    here = left[best];
    route.push(left.splice(best, 1)[0]);
  }
  return route;
}

/** 6-digit handoff PIN derived from the order id, so nothing secret is stored. */
export function deliveryPin(orderId: string, secret: string) {
  const n = createHmac("sha256", secret).update(`pin:${orderId}`).digest().readUInt32BE(0) % 1_000_000;
  return String(n).padStart(6, "0");
}
export function pinMatches(orderId: string, secret: string, attempt: string) {
  const a = Buffer.from(deliveryPin(orderId, secret));
  const b = Buffer.from(attempt);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const platformFee = (amountMinor: number, rate: number) => Math.round(amountMinor * rate);

/** Fault rule. `net` is what the chef earns from the order after the platform fee. */
export function settleDispute(fault: Fault, o: { amountMinor: number; platformFeeMinor: number }) {
  const net = o.amountMinor - o.platformFeeMinor;
  if (fault === "chef") return { refundFan: o.amountMinor, chefEarns: 0, platformCost: 0 };
  if (fault === "courier") return { refundFan: o.amountMinor, chefEarns: net, platformCost: o.amountMinor };
  return { refundFan: 0, chefEarns: net, platformCost: 0 };
}

// Regional pricing multipliers: hypotheses to test with real chefs, not facts.
const PPP: Record<string, number> = { NG: 0.4, GH: 0.4, KE: 0.5, IN: 0.4, PH: 0.5, BR: 0.6, ZA: 0.6, EG: 0.4, PK: 0.4 };
export const regionalUsdCents = (baseCents: number, country: string) =>
  Math.max(100, Math.round(baseCents * (PPP[country.toUpperCase()] ?? 1)));
/** USD cents -> NGN kobo */
export const usdCentsToKobo = (cents: number, ngnPerUsd: number) => Math.round(cents * ngnPerUsd);

export function canClaimNow(drop: { status: string; earlyAccessAt?: Date; publicAt?: Date }, isSubscriber: boolean, now: Date) {
  if (drop.status !== "live" || !drop.earlyAccessAt || !drop.publicAt) return false;
  return now >= (isSubscriber ? drop.earlyAccessAt : drop.publicAt);
}

export const formatMoney = (minor: number, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(minor / 100);
