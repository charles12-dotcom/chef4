"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { 
  CHEF4Store, 
  formatCurrency, 
  Order, 
  OrderStatus 
} from "@/lib/CHEF4-store";
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  AlertTriangle, 
  Sparkles, 
  Bike, 
  Store, 
  Check, 
  X, 
  ChevronRight,
  ArrowRight,
  HelpCircle
} from "lucide-react";

const statusSteps: { key: OrderStatus; label: string; desc: string }[] = [
  { key: "placed", label: "Order Placed", desc: "Received and transparently authorized" },
  { key: "confirmed_by_merchant", label: "Merchant Confirmed", desc: "Kitchen accepted order" },
  { key: "items_verified", label: "Items Verified", desc: "Chef checklist confirmed" },
  { key: "preparing", label: "In Preparation", desc: "Sealing in thermal packaging" },
  { key: "picked_up", label: "Courier Picked Up", desc: "En route on delivery route" },
  { key: "in_transit", label: "In Transit", desc: "Approaching delivery location" },
  { key: "delivered", label: "Delivered", desc: "Completed with 6-digit PIN handoff" },
];

export default function TrackClient({ orderNumber }: { orderNumber: string }) {
  const foundOrder = CHEF4Store.orders.find((o) => o.orderNumber === orderNumber) || CHEF4Store.orders[0];
  const [order, setOrder] = useState<Order>(foundOrder);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const currentStepIndex = Math.max(
    0,
    statusSteps.findIndex((s) => s.key === order.status)
  );

  const handleSubstitutionResponse = (subId: string, approved: boolean) => {
    const updated = CHEF4Store.respondToSubstitution(order.id, subId, approved);
    if (updated) {
      setOrder({ ...updated });
      setActionNotice(
        approved
          ? "Substitution approved! Your order total was updated."
          : "Substitution rejected. Unavailable item removed and total refunded."
      );
      setTimeout(() => setActionNotice(null), 3500);
    }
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

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D5] shadow-xs mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E0D5]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-semibold bg-[#F1E9DF] text-[#292725] px-2.5 py-1 rounded-md">
                  {order.orderNumber}
                </span>
                <span className="text-xs text-[#77736D]">
                  Placed at {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-[#292725]">
                {order.merchantName}
              </h1>
              <p className="text-xs text-[#77736D] mt-0.5">
                Delivering to: <strong className="text-[#292725]">{order.deliveryAddress.street}</strong>
              </p>
            </div>

            <div className="bg-[#FFF9F0] border-2 border-[#E86F45] rounded-2xl p-4 text-center sm:text-right shrink-0">
              <span className="text-[11px] font-semibold text-[#77736D] uppercase tracking-wider block">
                Customer Delivery PIN
              </span>
              <div className="text-3xl font-mono font-extrabold text-[#E86F45] tracking-widest my-0.5">
                {order.deliveryPin}
              </div>
              <p className="text-[10px] text-[#77736D] max-w-[200px]">
                Read this 6-digit PIN to your courier at handoff to complete delivery
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#E86F45]/10 text-[#E86F45] flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-[#77736D]">Estimated Arrival</div>
                <div className="text-lg font-bold text-[#292725]">
                  {order.status === "delivered" ? "Delivered successfully" : `${order.pricing.estimatedDeliveryMinutes} Minutes`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link href={`/dispute/${order.orderNumber}`}>
                <Button variant="outline" size="sm" className="rounded-xl text-xs text-[#77736D]">
                  <HelpCircle className="w-3.5 h-3.5 mr-1" />
                  Report Issue / Refund
                </Button>
              </Link>
              <Link href="/support">
                <Button variant="ghost" size="sm" className="rounded-xl text-xs text-[#293D32]">
                  Chat with CHEF4 Support
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {order.substitutionRequests.some((s) => s.status === "pending") && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 mb-8 animate-in fade-in">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-800" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm text-amber-900">
                  Merchant Proposed Item Substitution
                </h3>
                {order.substitutionRequests
                  .filter((s) => s.status === "pending")
                  .map((sub) => (
                    <div key={sub.id} className="mt-2 text-xs text-amber-800 leading-relaxed">
                      <p>
                        <strong>{order.merchantName}</strong> noticed that <em>&ldquo;{sub.originalProductName}&rdquo;</em> is currently unavailable.
                      </p>
                      <p className="mt-1 bg-white/70 p-3 rounded-xl border border-amber-200">
                        <strong>Reason:</strong> &ldquo;{sub.reason}&rdquo;
                      </p>
                      <div className="mt-3 flex items-center justify-between font-semibold">
                        <span>
                          Proposed Replacement: <strong>{sub.proposedProductName}</strong> (
                          {sub.priceDifference >= 0 ? `+${formatCurrency(sub.priceDifference)}` : `-${formatCurrency(Math.abs(sub.priceDifference))}`}
                          )
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="danger"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => handleSubstitutionResponse(sub.id, false)}
                          >
                            <X className="w-3.5 h-3.5 mr-1" />
                            Reject &amp; Refund Item
                          </Button>
                          <Button
                            variant="forest"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => handleSubstitutionResponse(sub.id, true)}
                          >
                            <Check className="w-3.5 h-3.5 mr-1" />
                            Approve Substitution
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D5] shadow-xs mb-8">
          <h2 className="text-base font-bold text-[#292725] mb-6">
            Live Delivery Progress
          </h2>

          <div className="space-y-6">
            {statusSteps.map((step, idx) => {
              const isPast = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div key={step.key} className="flex items-start gap-4 relative">
                  {idx < statusSteps.length - 1 && (
                    <div
                      className={`absolute left-4 top-8 bottom-0 w-0.5 ${
                        isPast ? "bg-[#293D32]" : "bg-[#E8E0D5]"
                      }`}
                    />
                  )}

                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 font-bold text-xs transition-all ${
                      isPast
                        ? "bg-[#293D32] text-white"
                        : isCurrent
                        ? "bg-[#E86F45] text-white ring-4 ring-[#E86F45]/20 animate-pulse"
                        : "bg-[#F1E9DF] text-[#77736D]"
                    }`}
                  >
                    {isPast ? <Check className="w-4 h-4" /> : idx + 1}
                  </div>

                  <div className="flex-1 pb-6">
                    <div className="flex items-center justify-between">
                      <h4
                        className={`font-bold text-sm ${
                          isCurrent ? "text-[#E86F45]" : isPast ? "text-[#292725]" : "text-[#77736D]"
                        }`}
                      >
                        {step.label}
                      </h4>
                      {isCurrent && (
                        <span className="text-[11px] font-semibold text-[#E86F45] uppercase tracking-wider">
                          In Progress
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#77736D] mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm text-[#292725] flex items-center gap-2">
                  <Bike className="w-4 h-4 text-[#E86F45]" />
                  Assigned Courier Partner
                </h3>
                <span className="text-xs bg-[#293D32]/10 text-[#293D32] font-semibold px-2 py-0.5 rounded">
                  Verified Driver
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#F1E9DF] flex items-center justify-center font-bold text-sm text-[#292725]">
                  {order.courierName ? order.courierName.split(" ").map((n) => n[0]).join("") : "EK"}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#292725]">
                    {order.courierName || "Emmanuel Kalu"}
                  </h4>
                  <div className="text-xs text-[#77736D]">Motorbike &middot; LAG-849-XY</div>
                  <div className="text-xs text-amber-600 font-semibold mt-0.5">★ 4.96 (489 deliveries)</div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E8E0D5] flex items-center justify-between">
              <span className="text-xs text-[#77736D]">{order.courierPhone || "+234 803 491 8821"}</span>
              <a href={`tel:${order.courierPhone || "+234 803 491 8821"}`}>
                <Button variant="coral" size="sm" className="rounded-lg text-xs">
                  <Phone className="w-3.5 h-3.5 mr-1" />
                  Call Courier
                </Button>
              </a>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm text-[#292725] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#293D32]" />
                  Order Accuracy Checklist
                </h3>
                <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded">
                  Kitchen Verified
                </span>
              </div>

              <p className="text-xs text-[#77736D] mb-3">
                In compliance with CHEF4 standards, the kitchen verified every item before packaging:
              </p>

              <div className="space-y-2 text-xs">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-2 rounded-lg bg-[#FFF9F0] border border-[#E8E0D5]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#293D32]" />
                      <span className="font-medium text-[#292725]">{item.quantity}x {item.name}</span>
                    </div>
                    <span className="font-mono text-[#77736D] text-[11px]">{formatCurrency(item.itemTotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E8E0D5] text-[11px] text-[#77736D] flex items-center justify-between">
              <span>Total Paid: <strong>{formatCurrency(order.pricing.totalPayable)}</strong></span>
              <span className="text-emerald-700 font-semibold">100% Items Sealed</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
