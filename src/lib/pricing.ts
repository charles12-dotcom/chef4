/**
 * Authoritative server-side pricing & currency minor-unit helpers.
 * All monetary amounts in order/payment persistence are integer minor units (e.g., kobo for NGN).
 */

const ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF", "CLP", "DJF", "GNF", "JPY", "KMF", "KRW", "MGA",
  "PYG", "RWF", "UGX", "VND", "VUV", "XAF", "XOF", "XPF",
]);

const THREE_DECIMAL_CURRENCIES = new Set(["BHD", "JOD", "KWD", "OMR", "TND"]);

export function currencyExponent(currency: string): number {
  const code = currency.trim().toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(code)) return 3;
  return 2;
}

/** Convert a major-unit decimal amount (e.g. 19.99 USD or 18500 NGN) into Stripe integer minor units. */
export function toStripeMinorAmount(amountMajor: number, currency: string): number {
  const exp = currencyExponent(currency);
  return Math.round(amountMajor * 10 ** exp);
}

export interface MarketplacePricingResult {
  subtotalMinor: number;
  deliveryFeeMinor: number;
  serviceFeeMinor: number;
  taxMinor: number;
  tipMinor: number;
  courierPayoutMinor: number;
  platformFeeMinor: number;
  amountMinor: number;
}

const FREE_DELIVERY_THRESHOLD_MINOR = 1_000_000; // ₦10,000 in kobo
const STANDARD_DELIVERY_FEE_MINOR = 185_000; // ₦1,850 in kobo
const SERVICE_FEE_RATE = 0.03;
const VAT_RATE = 0.075;
const PLATFORM_ORDER_FEE_RATE = 0.05;

export function calculateMarketplaceMinorPricing(params: {
  items: { unitPriceMinor: number; quantity: number }[];
  tipMinor?: number;
  isPlusMember?: boolean;
}): MarketplacePricingResult {
  const tipMinor = Math.max(0, Math.round(params.tipMinor ?? 0));
  const subtotalMinor = params.items.reduce(
    (sum, item) => sum + item.unitPriceMinor * item.quantity,
    0,
  );
  const deliveryFeeMinor =
    params.isPlusMember || subtotalMinor >= FREE_DELIVERY_THRESHOLD_MINOR
      ? 0
      : STANDARD_DELIVERY_FEE_MINOR;
  const serviceFeeMinor = Math.round(subtotalMinor * SERVICE_FEE_RATE);
  const taxMinor = Math.round(subtotalMinor * VAT_RATE);
  const baseCourierPay = Math.round(
    (deliveryFeeMinor > 0 ? deliveryFeeMinor : STANDARD_DELIVERY_FEE_MINOR) * 0.8,
  );
  const courierPayoutMinor = baseCourierPay + tipMinor;
  const platformFeeMinor = Math.round(subtotalMinor * PLATFORM_ORDER_FEE_RATE);
  const amountMinor =
    subtotalMinor + deliveryFeeMinor + serviceFeeMinor + taxMinor + tipMinor;

  return {
    subtotalMinor,
    deliveryFeeMinor,
    serviceFeeMinor,
    taxMinor,
    tipMinor,
    courierPayoutMinor,
    platformFeeMinor,
    amountMinor,
  };
}
