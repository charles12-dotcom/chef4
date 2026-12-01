"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import { CHEF4Store, formatCurrency } from "@/lib/CHEF4-store";
import { addCartItem } from "@/lib/cart-store";
import {
  ChevronRight,
  ShoppingBag,
  RotateCcw,
} from "lucide-react";

interface ApiOrderItem {
  productId: string;
  name: string;
  unitPriceMinor: number;
  quantity: number;
  modifiers: string[];
}

interface ApiOrder {
  id: string;
  reference: string;
  merchantId?: string;
  merchantName?: string;
  status: string;
  amountMinor: number;
  currency: string;
  items: ApiOrderItem[];
  createdAt: string;
}

export default function CustomerOrdersHistoryPage() {
  const router = useRouter();
  const [apiOrders, setApiOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await fetch("/api/orders");
        if (res.status === 401) {
          setIsSignedIn(false);
          setApiOrders([]);
          return;
        }
        const data = await res.json();
        if (res.ok && data.ok && Array.isArray(data.orders)) {
          setApiOrders(data.orders);
        }
      } catch {
        // fallback handled below
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  const handleReorder = (order: ApiOrder) => {
    const merchant = order.merchantId ? CHEF4Store.getMerchantById(order.merchantId) : undefined;
    for (const item of order.items) {
      const catalogItem = merchant?.menuItems.find((m) => m.id === item.productId);
      addCartItem(
        {
          merchantId: order.merchantId ?? "unknown-merchant",
          merchantName: order.merchantName ?? "CHEF4 Kitchen",
          merchantSlug: merchant?.slug ?? order.merchantId ?? "",
          merchantAddress: merchant?.address ?? "",
          productId: item.productId,
          name: item.name,
          unitPrice: catalogItem?.price ?? Math.round(item.unitPriceMinor / 100),
          imageUrl: catalogItem?.imageUrl ?? "",
          modifiers: item.modifiers ?? [],
        },
        item.quantity,
      );
    }
    router.push("/cart");
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans pb-20 md:pb-0">
      <Nav cartCount={0} />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight">
              Your Orders &amp; Receipts
            </h1>
            <p className="text-xs sm:text-sm text-[#77736D] mt-0.5">
              Live order progress, handoff PINs, and verified receipts
            </p>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" className="rounded-xl text-xs">
              Order Food &amp; Goods
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-[#E8E0D5] p-12 text-center text-xs text-[#77736D]">
            Loading your orders...
          </div>
        ) : !isSignedIn ? (
          <div className="bg-white rounded-3xl border border-[#E8E0D5] p-12 text-center max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF9F0] text-[#E86F45] flex items-center justify-center mx-auto mb-4 border border-[#E8E0D5]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[#292725]">Sign in to view your orders</h2>
            <p className="text-xs text-[#77736D] mt-1 mb-6">
              Track live deliveries, view handoff PINs, and reorder past meals.
            </p>
            <Link href="/auth">
              <Button variant="coral" size="default" className="rounded-xl">
                Sign In
              </Button>
            </Link>
          </div>
        ) : apiOrders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8E0D5] p-12 text-center max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF9F0] text-[#E86F45] flex items-center justify-center mx-auto mb-4 border border-[#E8E0D5]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[#292725]">No orders yet</h2>
            <p className="text-xs text-[#77736D] mt-1 mb-6">
              Explore verified kitchens and local markets to place your first order.
            </p>
            <Link href="/search">
              <Button variant="coral" size="default" className="rounded-xl">
                Explore Kitchens
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {apiOrders.map((order) => {
              const isLive = !["delivered", "refunded", "expired"].includes(order.status);
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs hover:border-[#E86F45]/40 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8E0D5]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-[#F1E9DF] text-[#292725] px-2 py-0.5 rounded">
                          {order.reference}
                        </span>
                        <span className="text-xs text-[#77736D]">
                          {new Date(order.createdAt).toLocaleDateString([], {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#292725] mt-1">
                        {order.merchantName ?? "CHEF4 Kitchen"}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                          isLive
                            ? "bg-[#E86F45]/15 text-[#E86F45]"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  <div className="py-4 space-y-1.5 text-xs text-[#77736D]">
                    {order.items.map((item, idx) => (
                      <div key={`${item.productId}-${idx}`} className="flex justify-between">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="font-mono text-[#292725]">
                          {formatCurrency(Math.round((item.unitPriceMinor * item.quantity) / 100))}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#E8E0D5] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-[#77736D]">Total Paid: </span>
                      <strong className="text-sm font-bold text-[#292725]">
                        {formatCurrency(Math.round(order.amountMinor / 100))}
                      </strong>
                    </div>

                    <div className="flex items-center gap-2">
                      {order.items.length > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReorder(order)}
                          className="text-xs rounded-xl"
                        >
                          <RotateCcw className="w-3.5 h-3.5 mr-1" />
                          Reorder
                        </Button>
                      )}
                      <Link href={`/dispute/${order.reference}`}>
                        <Button variant="ghost" size="sm" className="text-xs text-[#77736D]">
                          Report Issue
                        </Button>
                      </Link>
                      <Link href={`/track/${order.reference}`}>
                        <Button variant="coral" size="sm" className="text-xs rounded-xl font-semibold">
                          {isLive ? "Track Live Delivery" : "View Receipt"}
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
