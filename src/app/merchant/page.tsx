"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { 
  CHEF4Store, 
  formatCurrency, 
  Order, 
  OrderItem, 
  ProductItem 
} from "@/lib/CHEF4-store";
import { 
  Store, 
  Bell, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  DollarSign, 
  Plus, 
  Check, 
  X, 
  ShieldCheck, 
  PackageCheck, 
  TrendingUp, 
  Layers, 
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ArrowRight,
  Flame,
  Star
} from "lucide-react";

export default function MerchantDashboardPage() {
  const merchant = CHEF4Store.getMerchantBySlug("terra-lagos")!;
  const [activeTab, setActiveTab] = useState<"orders" | "menu" | "financials">("orders");
  const [orders, setOrders] = useState<Order[]>(CHEF4Store.getOrders({ merchantId: merchant.id }));
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [receiptSummary, setReceiptSummary] = useState({ grossMinor: 0, commissionMinor: 0, deliveryFeeMinor: 0, courierPayoutMinor: 0, netMinor: 0 });
  const [receiptRows, setReceiptRows] = useState<Array<{ reference: string; grossAmountMinor: number; commissionMinor: number; netAmountMinor: number; paidAt: string }>>([]);

  // Substitution modal state
  const [substitutionModal, setSubstitutionModal] = useState<{
    orderId: string;
    originalItem: OrderItem;
  } | null>(null);
  const [proposedName, setProposedName] = useState("");
  const [proposedPrice, setProposedPrice] = useState(24000);
  const [subReason, setSubReason] = useState("");

  // Financial summary
  const financials = CHEF4Store.getMerchantFinancials(merchant.id);

  // Available Now & Featured State
  const [itemsAvailability, setItemsAvailability] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    merchant.menuItems.forEach((item) => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(`CHEF4_item_avail_${merchant.id}_${item.id}`);
        map[item.id] = stored !== null ? stored === "true" : (item.isAvailableNow ?? item.inStock);
      } else {
        map[item.id] = item.isAvailableNow ?? item.inStock;
      }
    });
    return map;
  });

  const [itemsFeatured, setItemsFeatured] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    merchant.menuItems.forEach((item) => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(`CHEF4_item_feat_${merchant.id}_${item.id}`);
        map[item.id] = stored !== null ? stored === "true" : (item.isFeatured ?? false);
      } else {
        map[item.id] = item.isFeatured ?? false;
      }
    });
    return map;
  });

  const handleToggleAvailableNow = (productId: string) => {
    const current = !!itemsAvailability[productId];
    const next = !current;
    setItemsAvailability((prev) => ({ ...prev, [productId]: next }));
    CHEF4Store.toggleProductAvailability(merchant.id, productId, next);
    if (typeof window !== "undefined") {
      localStorage.setItem(`CHEF4_item_avail_${merchant.id}_${productId}`, String(next));
      window.dispatchEvent(new CustomEvent("chef4-menu-updated", { detail: { merchantId: merchant.id, productId, isAvailable: next } }));
    }
    const item = merchant.menuItems.find((p) => p.id === productId);
    setActionNotice(`${item?.name || "Dish"} marked as ${next ? "LIVE & Available Now" : "Unavailable for instant dispatch"}`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const handleToggleFeatured = (productId: string) => {
    const current = !!itemsFeatured[productId];
    const next = !current;
    setItemsFeatured((prev) => ({ ...prev, [productId]: next }));
    CHEF4Store.toggleProductFeatured(merchant.id, productId, next);
    if (typeof window !== "undefined") {
      localStorage.setItem(`CHEF4_item_feat_${merchant.id}_${productId}`, String(next));
      window.dispatchEvent(new CustomEvent("chef4-menu-updated", { detail: { merchantId: merchant.id, productId, isFeatured: next } }));
    }
    const item = merchant.menuItems.find((p) => p.id === productId);
    setActionNotice(`${item?.name || "Dish"} ${next ? "pinned to Spotlight Carousel" : "unpinned from Spotlight"}`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const handleToggleAllAvailable = (makeAvailable: boolean) => {
    const newMap: Record<string, boolean> = {};
    merchant.menuItems.forEach((item) => {
      newMap[item.id] = makeAvailable;
      CHEF4Store.toggleProductAvailability(merchant.id, item.id, makeAvailable);
      if (typeof window !== "undefined") {
        localStorage.setItem(`CHEF4_item_avail_${merchant.id}_${item.id}`, String(makeAvailable));
      }
    });
    setItemsAvailability(newMap);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("chef4-menu-updated", { detail: { merchantId: merchant.id, allAvailable: makeAvailable } }));
    }
    setActionNotice(makeAvailable ? "All dishes marked Available Now on customer carousel!" : "All dishes taken offline from Available Now.");
    setTimeout(() => setActionNotice(null), 2500);
  };

  useEffect(() => {
    fetch("/api/merchant/receipts")
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!data) return;
        setReceiptSummary(data.summary);
        setReceiptRows(data.receipts ?? []);
      })
      .catch(() => undefined);
  }, []);

  // Check off an individual item for accuracy
  const handleItemCheck = (orderId: string, itemId: string, current: boolean) => {
    const updated = CHEF4Store.verifyOrderItem(orderId, itemId, !current);
    if (updated) {
      setOrders(CHEF4Store.getOrders({ merchantId: merchant.id }));
      setActionNotice("Item verified on kitchen packing checklist.");
      setTimeout(() => setActionNotice(null), 2500);
    }
  };

  // Update order status (e.g. Accept, Mark Ready)
  const handleStatusChange = (orderId: string, newStatus: Order["status"], note: string) => {
    CHEF4Store.updateOrderStatus(orderId, newStatus, note);
    setOrders(CHEF4Store.getOrders({ merchantId: merchant.id }));
    setActionNotice(`Order status updated to: ${newStatus.replace(/_/g, " ")}`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  // Submit substitution request
  const handleProposeSubstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!substitutionModal || !proposedName.trim()) return;

    const priceDiff = proposedPrice - substitutionModal.originalItem.unitPrice;
    CHEF4Store.proposeSubstitution(substitutionModal.orderId, {
      originalProductId: substitutionModal.originalItem.productId,
      originalProductName: substitutionModal.originalItem.name,
      proposedProductId: "sub-" + Date.now(),
      proposedProductName: proposedName,
      proposedProductPrice: proposedPrice,
      priceDifference: priceDiff,
      reason: subReason || "Ingredient inventory depleted; recommended fresh chef alternate.",
    });

    setOrders(CHEF4Store.getOrders({ merchantId: merchant.id }));
    setSubstitutionModal(null);
    setProposedName("");
    setSubReason("");
    setActionNotice("Substitution request dispatched to customer for live approval.");
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Toggle item in/out of stock
  const handleToggleStock = (productId: string, currentStock: boolean) => {
    CHEF4Store.toggleProductStock(merchant.id, productId, !currentStock);
    setActionNotice(`Inventory updated for product.`);
    setTimeout(() => setActionNotice(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={0} />

      {actionNotice && (
        <div className="fixed top-24 right-6 z-50 bg-[#293D32] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#E86F45]/30 animate-in fade-in duration-200">
          <Sparkles className="w-4 h-4 text-[#E86F45]" />
          <span className="text-sm font-medium">{actionNotice}</span>
        </div>
      )}

      {/* Merchant Portal Banner */}
      <div className="bg-[#293D32] text-white py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-[#E86F45]">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white">{merchant.name}</h1>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Merchant
                </span>
              </div>
              <p className="text-xs text-white/70">
                14B Admiralty Way, Lekki Phase 1 &middot; 14% Commission Tier &middot; Settlement: GTBank (...4511)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/merchant/onboarding">
              <Button variant="outline" size="sm" className="bg-white/10 text-white border-white/20 hover:bg-white/20 text-xs">
                View Verification Documents
              </Button>
            </Link>
            <Link href={`/merchant/${merchant.slug}`}>
              <Button variant="coral" size="sm" className="text-xs">
                View Public Menu
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Navigation Tabs & Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Active Orders</span>
            <div className="text-2xl font-bold text-[#E86F45] mt-1">
              {orders.filter((o) => o.status !== "delivered").length} orders
            </div>
            <span className="text-[11px] text-[#293D32] font-medium">Live Kitchen KDS</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Today&apos;s Gross Sales</span>
            <div className="text-2xl font-bold text-[#292725] mt-1">
              {receiptSummary.grossMinor ? formatCurrency(receiptSummary.grossMinor / 100) : formatCurrency(financials.grossSales)}
            </div>
            <span className="text-[11px] text-emerald-700 font-medium">Transparent breakdown</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Net Merchant Payout</span>
            <div className="text-2xl font-bold text-[#293D32] mt-1">
              {formatCurrency(financials.netEarnings)}
            </div>
            <span className="text-[11px] text-[#77736D]">After 14% platform rate</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Customer Rating</span>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              ★ {merchant.rating}
            </div>
            <span className="text-[11px] text-[#77736D]">{merchant.reviewCount} verified reviews</span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-3 border-b border-[#E8E0D5] pb-4 mb-8">
          {[
            { id: "orders", label: "Live Orders & Accuracy KDS" },
            { id: "menu", label: "Menu & Inventory Stock" },
            { id: "financials", label: "Transparent Financial Settlements" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#293D32] text-white shadow-xs"
                  : "bg-white text-[#77736D] border border-[#E8E0D5] hover:bg-[#F1E9DF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: LIVE ORDERS & ACCURACY KDS */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#292725]">Kitchen Display System (KDS)</h2>
                <p className="text-xs text-[#77736D]">
                  Mandatory Order Accuracy: You must check off each item before marking the order ready.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {orders.map((order) => {
                const allVerified = order.items.every((i) => i.verifiedByMerchant);
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-[#E8E0D5] p-6 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      {/* Order Header */}
                      <div className="flex items-center justify-between pb-4 border-b border-[#E8E0D5]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold bg-[#F1E9DF] text-[#292725] px-2 py-0.5 rounded">
                              {order.orderNumber}
                            </span>
                            <span className="text-xs text-[#77736D]">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-[#292725] mt-1">
                            Customer: {order.customerName}
                          </div>
                          <div className="text-xs text-[#77736D]">{order.customerPhone}</div>
                        </div>

                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                            order.status === "in_transit"
                              ? "bg-blue-100 text-blue-800"
                              : order.status === "ready_for_pickup"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-[#E86F45]/15 text-[#E86F45]"
                          }`}
                        >
                          {order.status.replace(/_/g, " ")}
                        </span>
                      </div>

                      {/* Items Verification Checklist */}
                      <div className="py-4 space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-[#292725] uppercase tracking-wider">
                          <span>Packaging Checklist ({order.items.filter((i) => i.verifiedByMerchant).length}/{order.items.length})</span>
                          <span className="text-[11px] text-[#77736D]">Click to verify</span>
                        </div>

                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                              item.verifiedByMerchant
                                ? "bg-emerald-50/60 border-emerald-300 text-emerald-900"
                                : "bg-[#FFF9F0] border-[#E8E0D5] text-[#292725]"
                            }`}
                          >
                            <div
                              onClick={() => handleItemCheck(order.id, item.id, item.verifiedByMerchant)}
                              className="flex items-center gap-2.5 cursor-pointer flex-1"
                            >
                              <div
                                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                  item.verifiedByMerchant
                                    ? "bg-emerald-600 border-emerald-600 text-white"
                                    : "border-[#77736D] bg-white"
                                }`}
                              >
                                {item.verifiedByMerchant && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <div>
                                <span className="font-semibold">{item.quantity}x {item.name}</span>
                                {item.selectedModifiers.length > 0 && (
                                  <div className="text-[11px] text-[#77736D]">
                                    {item.selectedModifiers.map((m) => m.optionName).join(", ")}
                                  </div>
                                )}
                                {item.specialInstructions && (
                                  <div className="text-[10px] text-[#E86F45] italic">
                                    &ldquo;{item.specialInstructions}&rdquo;
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[#77736D]">{formatCurrency(item.itemTotal)}</span>
                              <button
                                onClick={() => setSubstitutionModal({ orderId: order.id, originalItem: item })}
                                className="text-[10px] text-[#E86F45] hover:underline font-semibold bg-white border border-[#E86F45]/30 px-2 py-1 rounded cursor-pointer"
                                title="If item is sold out, propose replacement"
                              >
                                Swap Item
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Substitution status if any */}
                      {order.substitutionRequests.length > 0 && (
                        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                          {order.substitutionRequests.map((sub) => (
                            <div key={sub.id} className="flex items-center justify-between">
                              <span>
                                Proposed substitution: <strong>{sub.proposedProductName}</strong>
                              </span>
                              <span className="font-bold text-amber-800 uppercase text-[10px]">
                                {sub.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-[#E8E0D5] flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-[#77736D]">Gross: </span>
                        <strong className="text-sm text-[#292725]">{formatCurrency(order.pricing.subtotal)}</strong>
                      </div>

                      <div className="flex items-center gap-2">
                        {order.status === "placed" && (
                          <Button
                            variant="forest"
                            size="sm"
                            className="rounded-xl text-xs font-bold"
                            onClick={() => handleStatusChange(order.id, "confirmed_by_merchant", "Terra Lagos accepted order; 25m prep target")}
                          >
                            Accept Order
                          </Button>
                        )}

                        {order.status === "confirmed_by_merchant" && (
                          <Button
                            variant="coral"
                            size="sm"
                            disabled={!allVerified}
                            className="rounded-xl text-xs font-bold"
                            onClick={() => handleStatusChange(order.id, "ready_for_pickup", "Order sealed in thermal container and marked ready")}
                          >
                            {allVerified ? "Mark Ready for Pickup" : "Complete Checklist First"}
                          </Button>
                        )}

                        {order.status === "ready_for_pickup" && (
                          <span className="text-xs text-[#293D32] font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Awaiting Courier Collection
                          </span>
                        )}

                        {order.status === "in_transit" && (
                          <span className="text-xs text-blue-700 font-semibold flex items-center gap-1">
                            <Clock className="w-4 h-4 text-blue-600" />
                            Courier En Route to Customer
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: MENU & INVENTORY STOCK & AVAILABLE NOW */}
        {activeTab === "menu" && (
          <div className="space-y-6">
            {/* Header & Quick Action Banner */}
            <div className="bg-[#FFF1EB] rounded-3xl border border-[#E86F45]/30 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
                  </span>
                  <span className="text-xs font-bold text-[#E86F45] uppercase tracking-wider">
                    Live Dispatch Controller
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#292725] tracking-tight mt-1">
                  &ldquo;Available Now&rdquo; &amp; Menu Spotlight
                </h2>
                <p className="text-xs text-[#77736D] mt-0.5">
                  Items marked &ldquo;Available Now&rdquo; dynamically appear in the customer carousel on your public page for rapid ordering and express courier dispatch.
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Button
                  variant="coral"
                  size="sm"
                  onClick={() => handleToggleAllAvailable(true)}
                  className="rounded-xl text-xs font-bold shadow-xs"
                >
                  <Flame className="w-3.5 h-3.5 mr-1" />
                  Make All Available Now
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleAllAvailable(false)}
                  className="rounded-xl text-xs font-bold bg-white text-[#292725]"
                >
                  Pause All
                </Button>
              </div>
            </div>

            {/* Menu Items Table */}
            <div className="bg-white rounded-3xl border border-[#E8E0D5] overflow-hidden shadow-xs">
              <div className="p-4 bg-[#FFF9F0] border-b border-[#E8E0D5] flex items-center justify-between text-xs font-bold text-[#77736D] uppercase tracking-wider">
                <span>Dish &amp; Details</span>
                <span>Live Carousel Controls &amp; Stock</span>
              </div>

              <div className="divide-y divide-[#E8E0D5]">
                {merchant.menuItems.map((dish) => {
                  const isAvailable = !!itemsAvailability[dish.id];
                  const isFeatured = !!itemsFeatured[dish.id];

                  return (
                    <div key={dish.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FFF9F0]/40 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[#F1E9DF] shrink-0 border border-[#E8E0D5]">
                          <Image src={dish.imageUrl} alt={dish.name} fill className="object-cover" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-[#E86F45] uppercase">{dish.category}</span>
                            {isFeatured && (
                              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.2 rounded-full flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-amber-600 text-amber-600" />
                                Spotlight
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-base text-[#292725]">{dish.name}</h4>
                          <div className="flex items-center gap-2 text-xs text-[#77736D] mt-0.5">
                            <span className="font-extrabold text-[#292725]">{formatCurrency(dish.price)}</span>
                            <span>&middot;</span>
                            <span>{dish.prepTimeMinutes} min prep</span>
                          </div>
                        </div>
                      </div>

                      {/* Controls: Live Toggle, Spotlight Star, Stock Switch */}
                      <div className="flex flex-wrap items-center gap-3">
                        {/* Quick-Featured Selector */}
                        <button
                          onClick={() => handleToggleFeatured(dish.id)}
                          className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isFeatured
                              ? "bg-amber-50 border-amber-300 text-amber-800 shadow-2xs"
                              : "bg-white border-[#E8E0D5] text-[#77736D] hover:bg-[#FFF9F0]"
                          }`}
                          title={isFeatured ? "Remove from Spotlight" : "Feature in Spotlight"}
                        >
                          <Star className={`w-4 h-4 ${isFeatured ? "fill-amber-500 text-amber-500" : "text-[#77736D]"}`} />
                          <span className="hidden lg:inline">{isFeatured ? "Featured" : "Feature"}</span>
                        </button>

                        {/* Live / Available Now Toggle */}
                        <button
                          onClick={() => handleToggleAvailableNow(dish.id)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs ${
                            isAvailable
                              ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                              : "bg-white text-[#77736D] border-[#E8E0D5] hover:bg-[#FFF9F0]"
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${isAvailable ? "bg-white animate-pulse" : "bg-[#77736D]"}`} />
                          <span>{isAvailable ? "Available Now: ON" : "Available Now: OFF"}</span>
                        </button>

                        {/* In Stock / Sold Out Toggle */}
                        <button
                          onClick={() => handleToggleStock(dish.id, dish.inStock)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            dish.inStock
                              ? "bg-[#FFF9F0] text-[#293D32] border-[#E8E0D5] hover:border-[#E86F45]"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {dish.inStock ? "In Stock" : "Sold Out"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TRANSPARENT FINANCIAL SETTLEMENTS */}
        {activeTab === "financials" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#292725]">Financial Settlement Ledger</h2>
                <p className="text-xs text-[#77736D]">
                  Complete transparency: gross sales, transparent 14% platform commission, zero hidden deductions
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-[#E8E0D5]">
                <span className="text-xs font-semibold text-[#77736D] uppercase">Gross Merchant Volume</span>
                <div className="text-2xl font-bold text-[#292725] mt-1">{formatCurrency(financials.grossSales)}</div>
                <div className="text-xs text-[#77736D] mt-1">{financials.deliveredOrdersCount} delivered transactions</div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-[#E8E0D5]">
                <span className="text-xs font-semibold text-[#77736D] uppercase">Platform Commission (14%)</span>
                <div className="text-2xl font-bold text-[#E86F45] mt-1">-{formatCurrency(receiptSummary.commissionMinor ? receiptSummary.commissionMinor / 100 : financials.totalCommission)}</div>
                <div className="text-xs text-[#77736D] mt-1">Contractual fixed commission</div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-[#E8E0D5]">
                <span className="text-xs font-semibold text-[#77736D] uppercase">Net Settled Earnings</span>
                <div className="text-2xl font-bold text-[#293D32] mt-1">{formatCurrency(financials.netEarnings)}</div>
                <div className="text-xs text-emerald-700 font-semibold mt-1">Settles daily to GTBank (...4511)</div>
              </div>
            </div>

            {/* Receipt Table */}
            <div className="bg-white rounded-3xl border border-[#E8E0D5] overflow-hidden shadow-xs">
              <div className="divide-y divide-[#E8E0D5]">
                {/* Receipt Summary */}
                <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="text-xs font-semibold text-[#77736D] uppercase">Receipt Summary</div>
                    <div className="text-2xl font-bold text-[#292725] mt-1">
                      {formatCurrency(receiptSummary.grossMinor)} <span className="text-xs text-[#77736D] font-medium">gross sales</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href="/merchant/financials" className="text-xs font-semibold text-[#E86F45] hover:underline">
                      View Detailed Ledger
                    </Link>
                  </div>
                </div>

                {/* Receipt Rows */}
                <div className="max-h-60 overflow-y-auto">
                  {receiptRows.length === 0 ? (
                    <div className="p-5 text-center text-xs text-[#77736D]">
                      No receipt data available yet.
                    </div>
                  ) : (
                    receiptRows.map((row) => (
                      <div key={row.reference} className="flex items-center justify-between p-4 text-xs">
                        <div className="flex-1">
                          <div className="font-semibold text-[#292725]">{row.reference}</div>
                          <div className="text-[#77736D]">
                            {new Date(row.paidAt).toLocaleDateString()}{" "}
                            {new Date(row.paidAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="text-xs font-bold text-[#292725]">
                            {formatCurrency(row.grossAmountMinor)}
                          </div>
                          <div className="text-xs text-[#77736D]">
                            - {formatCurrency(row.commissionMinor)} commission
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Propose Substitution Modal */}
        {substitutionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#E8E0D5]">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E0D5]">
                <h3 className="font-bold text-base text-[#292725]">
                  Propose Approved Item Substitution
                </h3>
                <button
                  onClick={() => setSubstitutionModal(null)}
                  className="text-[#77736D] hover:text-[#292725]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleProposeSubstitution} className="mt-4 space-y-4 text-xs">
                <div>
                  <span className="text-[#77736D]">Unavailable Item:</span>
                  <div className="font-bold text-sm text-[#292725] mt-0.5">
                    {substitutionModal.originalItem.name} ({formatCurrency(substitutionModal.originalItem.unitPrice)})
                  </div>
                </div>

                <div>
                  <label className="font-bold text-[#292725] uppercase tracking-wider block mb-1">
                    Proposed Alternative Dish / Item
                  </label>
                  <input
                    type="text"
                    value={proposedName}
                    onChange={(e) => setProposedName(e.target.value)}
                    placeholder="e.g. Charred Lamb Rib with Uziza Jus"
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#292725] uppercase tracking-wider block mb-1">
                    Alternative Dish Price (₦)
                  </label>
                  <input
                    type="number"
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(Number(e.target.value))}
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                  <div className="text-[11px] text-[#77736D] mt-1">
                    Price Difference:{" "}
                    <strong>
                      {proposedPrice - substitutionModal.originalItem.unitPrice >= 0 ? "+" : ""}
                      {formatCurrency(proposedPrice - substitutionModal.originalItem.unitPrice)}
                    </strong>{" "}
                    (customer will be asked to approve difference)
                  </div>
                </div>

                <div>
                  <label className="font-bold text-[#292725] uppercase tracking-wider block mb-1">
                    Reason for Substitution
                  </label>
                  <textarea
                    rows={2}
                    value={subReason}
                    onChange={(e) => setSubReason(e.target.value)}
                    placeholder="e.g. Cut of short rib sold out during lunch rush; freshly grilled lamb rib is hot and ready."
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                </div>

                <div className="pt-4 border-t border-[#E8E0D5] flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSubstitutionModal(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="coral" size="sm">
                    Send to Customer for Approval
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
