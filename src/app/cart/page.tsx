"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import {
  CHEF4Store,
  formatCurrency,
  activeServiceZones,
  calculateTransparentPricing,
} from "@/lib/CHEF4-store";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Store,
  ArrowRight,
  Info,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { readCart, removeCartItem, updateCartItemQuantity } from "@/lib/cart-store";

interface CartGroup {
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  merchantAddress: string;
  items: {
    id: string;
    productId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    imageUrl: string;
    modifiers: string[];
    specialInstructions?: string;
  }[];
}

export default function CartPage() {
  const [cartGroups, setCartGroups] = useState<CartGroup[]>([]);

  useEffect(() => {
    const refreshCart = () => setCartGroups(readCart());
    refreshCart();
    window.addEventListener("chef4-cart-updated", refreshCart);
    window.addEventListener("storage", refreshCart);
    return () => {
      window.removeEventListener("chef4-cart-updated", refreshCart);
      window.removeEventListener("storage", refreshCart);
    };
  }, []);

  const zone = activeServiceZones[0];

  const updateQuantity = (merchantId: string, itemId: string, delta: number) => {
    const current = cartGroups.find((group) => group.merchantId === merchantId)?.items.find((item) => item.id === itemId);
    if (!current) return;
    updateCartItemQuantity(merchantId, itemId, current.quantity + delta);
  };

  const removeItem = (merchantId: string, itemId: string) => {
    removeCartItem(merchantId, itemId);
  };

  const totalItemsCount = cartGroups.reduce(
    (sum, g) => sum + g.items.reduce((s, i) => s + i.quantity, 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={totalItemsCount} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight">
              Your Shopping Cart
            </h1>
            <p className="text-xs sm:text-sm text-[#77736D] mt-0.5">
              Review your items and transparent merchant dispatch packaging
            </p>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" className="rounded-xl text-xs">
              Continue Shopping
            </Button>
          </Link>
        </div>

        {cartGroups.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-[#E8E0D5] max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#FFF9F0] text-[#E86F45] flex items-center justify-center mx-auto mb-4 border border-[#E8E0D5]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-[#292725]">
              Your cart is empty
            </h3>
            <p className="text-xs text-[#77736D] mt-1 mb-6">
              Explore authentic culinary menus, bakeries, and fresh grocery stores
              nearby.
            </p>
            <Link href="/">
              <Button variant="coral" size="default">
                Discover Restaurants
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Cart items grouped by merchant */}
            <div className="lg:col-span-2 space-y-6">
              {cartGroups.length > 1 && (
                <div className="bg-[#FFF9F0] border border-[#E86F45]/30 rounded-2xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-[#E86F45] shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed text-[#77736D]">
                    <strong className="text-[#292725] block mb-0.5">
                      Multi-Merchant Fulfilment Notice:
                    </strong>
                    You have items from{" "}
                    <strong>{cartGroups.length} different merchants</strong>. In
                    accordance with CHEF4 order accuracy standards, each merchant
                    prepares and packages their items separately with dedicated
                    dispatch.
                  </div>
                </div>
              )}

              {cartGroups.map((group, idx) => {
                const groupSubtotal = group.items.reduce(
                  (s, i) => s + i.unitPrice * i.quantity,
                  0
                );
                const groupItemCount = group.items.reduce((s, i) => s + i.quantity, 0);

                // Estimate distance from customer to merchant for dynamic pricing
                const distanceKm = 4.5;
                const pricing = calculateTransparentPricing(
                  group.items.map((i) => ({ price: i.unitPrice, quantity: i.quantity })),
                  zone,
                  distanceKm,
                  0,
                  false, // isCHEF4Plus - will be resolved from auth session
                );

                return (
                  <div
                    key={group.merchantId}
                    className="bg-white rounded-2xl border border-[#E8E0D5] overflow-hidden p-6 shadow-xs"
                  >
                    {/* Merchant Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-[#E8E0D5]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#293D32]/10 text-[#293D32] flex items-center justify-center">
                          <Store className="w-4 h-4" />
                        </div>
                        <div>
                          <Link
                            href={`/merchant/${group.merchantSlug}`}
                            className="font-bold text-sm text-[#292725] hover:text-[#E86F45] transition-colors"
                          >
                            {group.merchantName}
                          </Link>
                          <div className="text-[11px] text-[#77736D]">
                            {group.merchantAddress}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs bg-[#F1E9DF] text-[#292725] font-semibold px-2.5 py-1 rounded-lg">
                        Order #{idx + 1}
                      </span>
                    </div>

                    {/* Item list */}
                    <div className="divide-y divide-[#E8E0D5]/60">
                      {group.items.map((item) => (
                        <div key={item.id} className="py-4 flex gap-4 items-center">
                          <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#F1E9DF]">
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div className="flex-1">
                            <h4 className="font-bold text-xs sm:text-sm text-[#292725]">
                              {item.name}
                            </h4>
                            {item.modifiers.length > 0 && (
                              <p className="text-[11px] text-[#77736D] mt-0.5">
                                {item.modifiers.join(", ")}
                              </p>
                            )}
                            {item.specialInstructions && (
                              <p className="text-[10px] text-[#E86F45] italic mt-0.5">
                                Note: &ldquo;{item.specialInstructions}&rdquo;
                              </p>
                            )}
                            <div className="text-xs font-bold text-[#292725] mt-1">
                              {formatCurrency(item.unitPrice)}
                            </div>
                          </div>

                          {/* Quantity control */}
                          <div className="flex items-center gap-2 bg-[#F1E9DF] rounded-xl p-1 border border-[#E8E0D5]">
                            <button
                              onClick={() => updateQuantity(group.merchantId, item.id, -1)}
                              className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#292725] hover:bg-[#FFF9F0]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold text-[#292725] w-5 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(group.merchantId, item.id, 1)}
                              className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#292725] hover:bg-[#FFF9F0]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(group.merchantId, item.id)}
                            className="text-[#77736D] hover:text-rose-600 p-2"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Single Merchant Sub-Checkout */}
                    <div className="mt-4 pt-4 border-t border-[#E8E0D5] flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[#77736D]">Subtotal for this merchant: </span>
                        <strong className="text-[#292725]">
                          {formatCurrency(groupSubtotal)}
                        </strong>
                      </div>
                      <Link href={`/checkout?merchant=${group.merchantId}`}>
                        <Button
                          variant="coral"
                          size="sm"
                          className="rounded-lg text-xs font-semibold"
                        >
                          Checkout this order ({formatCurrency(pricing.totalPayable)})
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Transparent Order Summary & Protection Guarantee */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
                <h3 className="font-bold text-base text-[#292725] mb-4 pb-3 border-b border-[#E8E0D5]">
                  Transparent Pricing Summary
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between text-[#77736D]">
                    <span>Items Subtotal ({totalItemsCount} items)</span>
                    <span className="font-medium text-[#292725]">
                      {formatCurrency(
                        cartGroups.reduce(
                          (sum, g) =>
                            sum + g.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
                          0
                        )
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#77736D]">
                    <span className="flex items-center gap-1">
                      Standard Delivery (Est. 28m)
                      <Info className="w-3 h-3 text-[#77736D]" />
                    </span>
                    <span className="text-emerald-700 font-semibold">
                      ₦0 (CHEF4 Plus Benefit)
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#77736D]">
                    <span>Platform Service Fee</span>
                    <span className="font-medium text-[#292725]">
                      {formatCurrency(
                        cartGroups.reduce((sum, g) => {
                          const sub = g.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
                          return sum + Math.round(sub * 0.03);
                        }, 0)
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#77736D]">
                    <span>Local Value Added Tax (7.5%)</span>
                    <span className="font-medium text-[#292725]">
                      {formatCurrency(
                        cartGroups.reduce((sum, g) => {
                          const sub = g.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
                          return sum + Math.round(sub * 0.075);
                        }, 0)
                      )}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#E8E0D5] flex items-center justify-between text-sm font-bold text-[#292725]">
                    <span>Total Estimated</span>
                    <span className="text-[#E86F45] text-base">
                      {formatCurrency(
                        cartGroups.reduce((sum, g) => {
                          const sub = g.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
                          const serviceFee = Math.round(sub * 0.03);
                          const tax = Math.round(sub * 0.075);
                          return sum + sub + serviceFee + tax;
                        }, 0)
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <Link href="/checkout">
                    <Button
                      variant="coral"
                      size="lg"
                      className="w-full rounded-xl font-bold shadow-md"
                    >
                      Proceed to Transparent Checkout
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* CHEF4 Guarantee Box */}
              <div className="bg-[#293D32]/5 border border-[#293D32]/15 rounded-2xl p-5 text-xs text-[#293D32] space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4 text-[#293D32]" />
                  <span>CHEF4 Accuracy &amp; Refund Guarantee</span>
                </div>
                <p className="text-[11px] text-[#77736D] leading-relaxed">
                  Every merchant verifies dishes before sealing. If an item is
                  missing or damaged, our integrated resolution system automatically
                  handles refunds or credit with verified case numbers.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
