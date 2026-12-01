"use client";

import React, { useState } from "react";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import { CHEF4Store, formatCurrency } from "@/lib/CHEF4-store";
import { 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Clock, 
  HeartHandshake, 
  ArrowRight,
  Flame,
  Check
} from "lucide-react";

export default function CHEF4PlusPage() {
  const [isMember, setIsMember] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const toggleMembership = () => {
    setIsMember(!isMember);
    setStatusMessage(
      !isMember
        ? "Congratulations! You have joined CHEF4 Plus. Unlimited ₦0 delivery fees activated!"
        : "Membership paused."
    );
    setTimeout(() => setStatusMessage(null), 3500);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={0} />

      {statusMessage && (
        <div className="fixed top-24 right-6 z-50 bg-[#293D32] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#E86F45]/30 animate-in fade-in duration-200">
          <Sparkles className="w-4 h-4 text-[#E86F45]" />
          <span className="text-sm font-medium">{statusMessage}</span>
        </div>
      )}

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full">
        {/* Hero Section */}
        <div className="bg-[#293D32] text-white rounded-3xl p-8 sm:p-14 relative overflow-hidden mb-12 shadow-xl">
          <div className="max-w-xl relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-[#FFF9F0]/15 text-[#FFF9F0] text-xs font-bold px-3 py-1 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#E86F45]" />
              CHEF4 Plus Subscription
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#FFF9F0] leading-tight">
              Dine better every day with zero delivery fees.
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[#FFF9F0]/80 leading-relaxed">
              Experience the pinnacle of international restaurant dining, artisan bakeries, and organic groceries without delivery markups.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                variant="coral"
                size="lg"
                onClick={toggleMembership}
                className="font-bold rounded-xl shadow-md"
              >
                {isMember ? "Manage Membership (Active)" : "Start 30-Day Free Trial"}
              </Button>
              <span className="text-xs text-[#FFF9F0]/70">
                ₦3,500/month after trial &middot; Cancel anytime in one click
              </span>
            </div>
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-[#E86F45]/10 text-[#E86F45] flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-[#292725]">Unlimited ₦0 Delivery</h3>
            <p className="text-xs text-[#77736D] mt-1.5 leading-relaxed">
              Waived delivery fees on all restaurant and grocery orders over ₦10,000 from verified partners.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-[#293D32]/10 text-[#293D32] flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-[#292725]">Fast-Track Instant Refunds</h3>
            <p className="text-xs text-[#77736D] mt-1.5 leading-relaxed">
              Under our automated customer protection, claims under ₦5,000 with photo evidence are credited instantly back to your card.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-[#E86F45]/10 text-[#E86F45] flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-[#292725]">Priority Courier Dispatch</h3>
            <p className="text-xs text-[#77736D] mt-1.5 leading-relaxed">
              During peak dinner hours and heavy rain, CHEF4 Plus orders jump to the front of courier dispatch queues.
            </p>
          </div>
        </div>

        {/* Monthly Savings Calculator */}
        <div className="bg-white rounded-3xl border border-[#E8E0D5] p-8 sm:p-10 shadow-xs">
          <h2 className="text-xl font-bold text-[#292725] mb-2">
            Calculate Your Monthly Savings
          </h2>
          <p className="text-xs text-[#77736D] mb-6">
            Based on average order delivery fees in Victoria Island &amp; Lekki (₦1,850/delivery)
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="p-5 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5]">
              <div className="text-xs font-semibold text-[#77736D]">4 orders / month</div>
              <div className="text-2xl font-bold text-[#292725] mt-1">₦7,400 saved</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">Net Gain: +₦3,900</div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFF9F0] border-2 border-[#E86F45]">
              <div className="text-xs font-semibold text-[#E86F45] uppercase tracking-wider">Most Common</div>
              <div className="text-xs font-semibold text-[#77736D] mt-0.5">8 orders / month</div>
              <div className="text-2xl font-bold text-[#292725] mt-1">₦14,800 saved</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">Net Gain: +₦11,300</div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5]">
              <div className="text-xs font-semibold text-[#77736D]">16 orders / month</div>
              <div className="text-2xl font-bold text-[#292725] mt-1">₦29,600 saved</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">Net Gain: +₦26,100</div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
