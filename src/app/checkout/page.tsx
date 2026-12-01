"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import { csrfHeaders } from "@/lib/csrf";
import { formatCurrency, activeServiceZones, calculateTransparentPricing } from "@/lib/CHEF4-store";
import {
  ShieldCheck,
  MapPin,
  Clock,
  CreditCard,
  CheckCircle2,
  Lock,
  AlertCircle,
  ArrowRight,
  Info,
  ChevronRight,
} from "lucide-react";
import { readCart } from "@/lib/cart-store";

interface CartItem {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  merchantAddress: string;
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
  modifiers: string[];
  specialInstructions?: string;
}

interface CartGroup {
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  merchantAddress: string;
  items: CartItem[];
}

interface UserAddress {
  id: string;
  label: "Home" | "Work" | "Other";
  street: string;
  city: string;
  notes?: string;
  coordinates: { lat: number; lng: number };
}

interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isCHEF4PlusMember?: boolean;
  savedAddresses?: UserAddress[];
}

export default function CheckoutPage() {
  const router = useRouter();
  const zone = activeServiceZones[0];
  const [user, setUser] = useState<SessionUser | null>(null);
  const [cartGroups, setCartGroups] = useState<CartGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [customStreet, setCustomStreet] = useState("");
  const [customCity, setCustomCity] = useState("Lagos");
  const [selectedMerchantId, setSelectedMerchantId] = useState<string | null>(null);
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `ck_${Date.now()}`,
  );
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [deliveryTiming, setDeliveryTiming] = useState<"asap" | "scheduled">("asap");
  const [scheduledSlot, setScheduledSlot] = useState("7:30 PM - 8:15 PM Today");
  const [tipAmount, setTipAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"paystack" | "stripe">("paystack");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.ok && data.user) {
          setUser(data.user);
          const u = data.user as SessionUser;
          if (u.savedAddresses?.[0]) {
            setSelectedAddressId(u.savedAddresses[0].id);
          }
        }
      } catch {
        // auth not available yet
      } finally {
        setLoading(false);
      }
    };
    const refreshCart = () => setCartGroups(readCart());
    refreshCart();
    window.addEventListener("chef4-cart-updated", refreshCart);
    window.addEventListener("storage", refreshCart);
    loadUser();
    return () => {
      window.removeEventListener("chef4-cart-updated", refreshCart);
      window.removeEventListener("storage", refreshCart);
    };
  }, []);

  const primaryGroup =
    cartGroups.find((g) => g.merchantId === selectedMerchantId) ?? cartGroups[0];
  const selectedAddress =
    user?.savedAddresses?.find((a) => a.id === selectedAddressId) ??
    user?.savedAddresses?.[0] ??
    (customStreet.trim().length >= 5
      ? {
          id: "custom",
          label: "Other" as const,
          street: customStreet.trim(),
          city: customCity.trim() || "Lagos",
          notes: deliveryInstructions || undefined,
          coordinates: { lat: 6.4474, lng: 3.4737 },
        }
      : undefined);

  const activeItems = primaryGroup?.items ?? [];
  const firstMerchant = primaryGroup;

  const pricing = calculateTransparentPricing(
    activeItems.map((i) => ({ price: i.unitPrice, quantity: i.quantity })),
    zone,
    4.5,
    tipAmount,
    user?.isCHEF4PlusMember ?? false,
  );

  const totalPayable = pricing.totalPayable;

  const handlePlaceOrder = async () => {
    if (!primaryGroup) {
      setError("No items in cart");
      return;
    }
    if (!selectedAddress) {
      setError("Please select a delivery address");
      return;
    }
    if (!user) {
      setError("Please sign in to checkout");
      return;
    }

    setIsPlacingOrder(true);
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({
          merchantId: primaryGroup.merchantId,
          merchantName: primaryGroup.merchantName,
          items: primaryGroup.items.map((item) => ({
            productId: item.productId,
            name: item.name,
            unitPriceMinor: Math.round(item.unitPrice * 100),
            quantity: item.quantity,
            modifiers: item.modifiers,
            specialInstructions: item.specialInstructions,
          })),
          address: {
            line: selectedAddress.street,
            lat: selectedAddress.coordinates.lat,
            lng: selectedAddress.coordinates.lng,
          },
          tipMinor: Math.round(tipAmount * 100),
          provider: paymentMethod,
          idempotencyKey,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message ?? data.message ?? "Checkout failed");
      }

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      throw new Error("Payment provider did not return a checkout URL");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setIsPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex flex-col items-center justify-center py-20">
        <div className="w-8 h-8 border-3 border-[#E86F45]/30 border-t-[#E86F45] rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-[#77736D]">Preparing checkout…</p>
      </div>
    );
  }

  if (cartGroups.length === 0) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
        <Nav cartCount={0} />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-12 w-full">
          <div className="bg-white rounded-3xl p-16 text-center border border-[#E8E0D5] max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#FFF9F0] text-[#E86F45] flex items-center justify-center mx-auto mb-4 border border-[#E8E0D5]">
              <ShoppingBagIcon className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-bold text-[#292725]">Your cart is empty</h1>
            <p className="text-xs text-[#77736D] mt-1 mb-6">
              Add items from verified merchants before checking out.
            </p>
            <Link href="/">
              <Button variant="coral" size="default">
                Discover Restaurants
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
        <BottomNavWrapper />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={cartGroups.reduce((s, g) => s + g.items.reduce((t, i) => t + i.quantity, 0), 0)} />

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-4">
          <div className="bg-[#FDF1EC] border border-[#E86F45]/30 text-[#E86F45] px-4 py-3 rounded-xl text-xs font-medium">
            {error}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-[#F1E9DF] text-[#293D32] px-3 py-1 rounded-full text-xs font-semibold mb-2">
            <Lock className="w-3.5 h-3.5 text-[#E86F45]" />
            <span>Transparent Checkout</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight">
            Checkout &amp; Delivery Details
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#292725] flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-[#E86F45]" />
                1. Delivery Location
              </h2>
              {user?.savedAddresses?.length ? (
                <div className="space-y-3">
                  {user.savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`p-4 rounded-xl border text-xs cursor-pointer transition-all ${
                        selectedAddressId === addr.id
                          ? "border-[#E86F45] bg-[#FFF9F0] shadow-xs"
                          : "border-[#E8E0D5] hover:bg-[#F1E9DF]/40"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-sm text-[#292725]">
                        <span>{addr.label}</span>
                        {selectedAddressId === addr.id && <CheckCircle2 className="w-4 h-4 text-[#E86F45]" />}
                      </div>
                      <div className="text-[#77736D] mt-1">{addr.street}, {addr.city}</div>
                      {addr.notes && (
                        <div className="text-[11px] text-[#293D32] mt-0.5">Note: {addr.notes}</div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-[#77736D]">
                    Enter your delivery street address and city for this order:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={customStreet}
                      onChange={(e) => setCustomStreet(e.target.value)}
                      placeholder="Street address (e.g. 14 Admiralty Way, Lekki)"
                      className="sm:col-span-2 bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                    />
                    <input
                      type="text"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder="City"
                      className="bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                    />
                  </div>
                </div>
              )}

              <div className="mt-4">
                <label className="text-xs font-semibold text-[#77736D] uppercase tracking-wider block mb-1.5">
                  Courier Delivery Notes
                </label>
                <input
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Gate code, intercom number, or special drop-off instructions"
                  className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                />
              </div>
            </div>

            {/* Delivery Scheduling */}
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#292725] flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-[#293D32]" />
                2. Delivery Scheduling
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div
                  onClick={() => setDeliveryTiming("asap")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    deliveryTiming === "asap"
                      ? "border-[#293D32] bg-[#293D32]/5 shadow-xs font-bold text-[#293D32]"
                      : "border-[#E8E0D5] text-[#77736D]"
                  }`}
                >
                  <div className="font-bold text-sm text-[#292725]">Instant Dispatch (ASAP)</div>
                  <div className="text-[#77736D] mt-1">Estimated delivery in {pricing.estimatedDeliveryMinutes} minutes</div>
                </div>
                <div
                  onClick={() => setDeliveryTiming("scheduled")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    deliveryTiming === "scheduled"
                      ? "border-[#293D32] bg-[#293D32]/5 shadow-xs font-bold text-[#293D32]"
                      : "border-[#E8E0D5] text-[#77736D]"
                  }`}
                >
                  <div className="font-bold text-sm text-[#292725]">Schedule for Later</div>
                  <div className="text-[#77736D] mt-1">{scheduledSlot}</div>
                </div>
              </div>
            </div>

            {/* Courier Tip */}
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-[#292725]">
                  3. Courier Recognition (100% directly to Courier)
                </h2>
                <span className="text-xs text-[#E86F45] font-semibold">
                  {formatCurrency(tipAmount)} tip selected
                </span>
              </div>
              <p className="text-xs text-[#77736D] mb-4">
                CHEF4 couriers receive 100% of tips, paid alongside transparent distance rates.
              </p>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {[0, 500, 1000, 2000].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setTipAmount(amount)}
                    className={`py-2.5 rounded-xl border font-semibold transition-all cursor-pointer ${
                      tipAmount === amount
                        ? "bg-[#293D32] text-white border-[#293D32]"
                        : "bg-white text-[#292725] border-[#E8E0D5] hover:bg-[#FFF9F0]"
                    }`}
                  >
                    {amount === 0 ? "No Tip" : `₦${amount.toLocaleString()}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#292725] flex items-center gap-2 mb-4">
                <CreditCard className="w-5 h-5 text-[#E86F45]" />
                4. Select Payment Method
              </h2>
              <div className="space-y-3 text-xs">
                {[
                  {
                    id: "paystack",
                    title: "Paystack (Cards, Bank Transfer, USSD)",
                    desc: "Official local payment provider for Nigerian Naira transactions",
                  },
                  {
                    id: "stripe",
                    title: "Stripe (International Cards)",
                    desc: "Visa, Mastercard, Amex, Apple Pay",
                  },
                ].map((gateway) => (
                  <div
                    key={gateway.id}
                    onClick={() => setPaymentMethod(gateway.id as "paystack" | "stripe")}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === gateway.id
                        ? "border-[#E86F45] bg-[#FFF9F0] shadow-xs"
                        : "border-[#E8E0D5] hover:bg-[#F1E9DF]/40"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-sm text-[#292725]">
                      <span>{gateway.title}</span>
                      {paymentMethod === gateway.id && <CheckCircle2 className="w-4 h-4 text-[#E86F45]" />}
                    </div>
                    <div className="text-[#77736D] mt-0.5">{gateway.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D5]">
                <h3 className="font-bold text-base text-[#292725]">
                  Order from {firstMerchant?.merchantName}
                </h3>
              </div>

              {cartGroups.length > 1 && (
                <div className="mt-3 p-3 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5] text-xs space-y-2">
                  <p className="font-semibold text-[#293D32]">
                    Multi-kitchen cart: each kitchen is fulfilled separately.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cartGroups.map((g) => (
                      <button
                        key={g.merchantId}
                        type="button"
                        onClick={() => setSelectedMerchantId(g.merchantId)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                          firstMerchant?.merchantId === g.merchantId
                            ? "bg-[#E86F45] text-white border-[#E86F45]"
                            : "bg-white text-[#292725] border-[#E8E0D5] hover:border-[#E86F45]"
                        }`}
                      >
                        {g.merchantName} ({g.items.reduce((s, i) => s + i.quantity, 0)})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="py-4 space-y-3 border-b border-[#E8E0D5] text-xs">
                {firstMerchant?.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <div>
                      <span className="font-semibold text-[#292725]">
                        {item.quantity}x {item.name}
                      </span>
                      {item.modifiers.length > 0 && (
                        <div className="text-[10px] text-[#77736D]">
                          {item.modifiers.join(", ")}
                        </div>
                      )}
                    </div>
                    <span className="font-bold text-[#292725]">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="py-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-[#77736D]">
                  <span>Items Subtotal</span>
                  <span className="font-medium text-[#292725]">{formatCurrency(pricing.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#77736D]">
                  <span className="flex items-center gap-1">
                    Standard Distance Delivery
                    <Info className="w-3 h-3 text-[#77736D]" />
                  </span>
                  {pricing.deliveryFee === 0 ? (
                    <span className="text-emerald-700 font-bold">₦0 (CHEF4 Plus)</span>
                  ) : (
                    <span className="font-medium text-[#292725]">{formatCurrency(pricing.deliveryFee)}</span>
                  )}
                </div>
                <div className="flex justify-between text-[#77736D]">
                  <span>Platform Service Fee</span>
                  <span className="font-medium text-[#292725]">{formatCurrency(pricing.serviceFee)}</span>
                </div>
                <div className="flex justify-between text-[#77736D]">
                  <span>VAT (7.5%)</span>
                  <span className="font-medium text-[#292725]">{formatCurrency(pricing.tax)}</span>
                </div>
                <div className="flex justify-between text-[#77736D]">
                  <span>Courier Tip</span>
                  <span className="font-medium text-[#292725]">{formatCurrency(tipAmount)}</span>
                </div>
                <div className="pt-3 border-t border-[#E8E0D5] flex justify-between text-base font-bold text-[#292725]">
                  <span>Total Payable</span>
                  <span className="text-[#E86F45] text-lg">{formatCurrency(totalPayable)}</span>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {!user && (
                  <p className="text-xs text-[#E86F45] font-semibold text-center">
                    <Link href="/auth" className="underline">
                      Sign in
                    </Link>{" "}
                    to complete your order.
                  </p>
                )}
                <Button
                  variant="coral"
                  size="lg"
                  disabled={isPlacingOrder || !selectedAddress || !user}
                  onClick={handlePlaceOrder}
                  className="w-full rounded-xl font-bold shadow-md"
                >
                  {isPlacingOrder ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Authorizing with {paymentMethod}…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-1.5">
                      Pay &amp; Place Order · {formatCurrency(totalPayable)}
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </span>
                  )}
                </Button>
              </div>

              <div className="mt-4 text-[11px] text-[#77736D] text-center flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#293D32]" />
                <span>Protected by CHEF4 Order Accuracy Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}

function ShoppingBagIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v16" />
    </svg>
  );
}