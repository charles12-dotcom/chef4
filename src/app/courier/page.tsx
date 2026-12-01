"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { csrfHeaders } from "@/lib/csrf";
import { 
  CHEF4Store, 
  formatCurrency, 
  CourierProfile, 
  Order 
} from "@/lib/CHEF4-store";
import { 
  Bike, 
  MapPin, 
  Navigation, 
  Phone, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Lock, 
  Sparkles, 
  DollarSign, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Check,
  ShieldCheck,
  Power
} from "lucide-react";

export default function CourierAppPage() {
  const courier = CHEF4Store.couriers[0]; // Emmanuel Kalu
  const [isOnline, setIsOnline] = useState(courier.status === "online");
  const [activeTab, setActiveTab] = useState<"dispatch" | "earnings" | "safety">("dispatch");
  const [activeOrder, setActiveOrder] = useState<Order>(CHEF4Store.orders[0]); // ord-live-101

  // PIN validation state
  const [enteredPin, setEnteredPin] = useState("");
  const [pinValidationResult, setPinValidationResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Delivery mission steps: 1 = En route to merchant, 2 = At merchant, 3 = In transit to customer, 4 = At customer (enter PIN)
  const [deliveryStep, setDeliveryStep] = useState<number>(3);
  const [profileStatus, setProfileStatus] = useState<"loading" | "registered" | "missing" | "error">("loading");
  const [registrationError, setRegistrationError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/courier/status")
      .then(async (response) => {
        if (response.status === 404) { setProfileStatus("missing"); return; }
        if (!response.ok) throw new Error("Could not load courier profile");
        setProfileStatus("registered");
      })
      .catch(() => setProfileStatus("error"));
  }, []);

  const registerCourier = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegistrationError(null);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/courier/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...csrfHeaders() },
      body: JSON.stringify({
        fullName: String(form.get("fullName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        vehicleType: String(form.get("vehicleType") ?? "motorbike"),
        licensePlate: String(form.get("licensePlate") ?? "") || undefined,
        city: String(form.get("city") ?? ""),
        country: String(form.get("country") ?? "NG"),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setRegistrationError(data.error?.message ?? data.message ?? "Registration failed");
      return;
    }
    setProfileStatus("registered");
  };

  const updateAvailability = async (online: boolean) => {
    setIsOnline(online);
    let location: { lat: number; lng: number } | undefined;
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000 })
      );
      location = { lat: position.coords.latitude, lng: position.coords.longitude };
    } catch {
      location = undefined;
    }
    await fetch("/api/courier/status", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...csrfHeaders() },
      body: JSON.stringify({ status: online ? "online" : "offline", location }),
    });
  };

  const handleVerifyHandoff = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);

    setTimeout(() => {
      const result = CHEF4Store.verifyDeliveryPin(activeOrder.id, enteredPin);
      setIsVerifying(false);
      setPinValidationResult(result);
      if (result.success && result.order) {
        setActiveOrder({ ...result.order });
        setDeliveryStep(4);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={0} />

      {/* Courier Android App Header Bar */}
      <div className="bg-[#293D32] text-white py-4 px-4 sm:px-6 sticky top-20 z-30 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E86F45] text-white flex items-center justify-center font-bold text-sm">
              EK
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base text-white">{courier.name}</h1>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full">
                  ★ {courier.rating}
                </span>
              </div>
              <div className="text-[11px] text-white/70">
                {courier.vehicleType.toUpperCase()} &middot; {courier.licensePlate}
              </div>
            </div>
          </div>

          {/* Online / Offline Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateAvailability(!isOnline)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                isOnline
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-white/20 text-white/70 hover:bg-white/30"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{isOnline ? "Online (Radar Active)" : "Offline"}</span>
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-6 w-full">
        {profileStatus === "missing" && (
          <form onSubmit={registerCourier} className="mb-6 rounded-2xl border border-[#E8E0D5] bg-white p-5 space-y-3">
            <h2 className="font-bold text-[#292725]">Courier registration</h2>
            <p className="text-xs text-[#77736D]">Complete registration before receiving or accepting dispatch offers.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input name="fullName" required minLength={2} placeholder="Full name" className="rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm" />
              <input name="phone" required minLength={7} placeholder="Phone number" className="rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm" />
              <select name="vehicleType" className="rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm"><option value="motorbike">Motorbike</option><option value="bicycle">Bicycle</option><option value="car">Car</option><option value="van">Van</option></select>
              <input name="licensePlate" placeholder="License plate (if applicable)" className="rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm" />
              <input name="city" required placeholder="City" className="rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm" />
              <input name="country" required defaultValue="NG" maxLength={2} placeholder="Country code" className="rounded-xl border border-[#E8E0D5] px-3 py-2.5 text-sm uppercase" />
            </div>
            {registrationError && <p className="text-xs font-semibold text-rose-700">{registrationError}</p>}
            <Button variant="coral" size="sm" type="submit">Submit for verification</Button>
          </form>
        )}

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-2 bg-white p-1 rounded-2xl border border-[#E8E0D5] mb-6 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("dispatch")}
            className={`py-2.5 rounded-xl transition-all cursor-pointer ${
              activeTab === "dispatch"
                ? "bg-[#293D32] text-white shadow-xs"
                : "text-[#77736D] hover:bg-[#FFF9F0]"
            }`}
          >
            Live Mission &amp; PIN
          </button>
          <button
            onClick={() => setActiveTab("earnings")}
            className={`py-2.5 rounded-xl transition-all cursor-pointer ${
              activeTab === "earnings"
                ? "bg-[#293D32] text-white shadow-xs"
                : "text-[#77736D] hover:bg-[#FFF9F0]"
            }`}
          >
            Today&apos;s Earnings
          </button>
          <button
            onClick={() => setActiveTab("safety")}
            className={`py-2.5 rounded-xl transition-all cursor-pointer ${
              activeTab === "safety"
                ? "bg-[#293D32] text-white shadow-xs"
                : "text-[#77736D] hover:bg-[#FFF9F0]"
            }`}
          >
            Safety &amp; Charter
          </button>
        </div>

        {/* TAB 1: LIVE DISPATCH & SECURE PIN HANDOFF */}
        {activeTab === "dispatch" && (
          <div className="space-y-6">
            {activeOrder.status === "delivered" ? (
              <div className="bg-white rounded-3xl p-8 border border-[#E8E0D5] text-center shadow-xs">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-bold text-[#292725]">
                  Order {activeOrder.orderNumber} Completed!
                </h2>
                <p className="text-xs text-[#77736D] mt-1 max-w-sm mx-auto">
                  Customer handoff validated with 6-digit PIN. ₦3,850 earnings (including ₦2,000 tip) credited to your payout balance.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <Button
                    variant="coral"
                    size="sm"
                    onClick={() => {
                      setPinValidationResult(null);
                      setEnteredPin("");
                    }}
                  >
                    Look for Next Mission
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Transparent Earnings Offer Card - Pre-Acceptance Transparency */}
                <div className="bg-white rounded-2xl border border-[#E8E0D5] p-5 shadow-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D5]">
                    <div className="text-xs text-[#77736D] font-medium">
                      Guaranteed Compensation Breakdown:
                    </div>
                    <div className="text-base font-extrabold text-[#E86F45]">
                      ₦3,850 Total Payout
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-3 text-center text-xs">
                    <div className="p-2 rounded-xl bg-[#FFF9F0]">
                      <span className="text-[#77736D] block text-[10px]">Base Fare</span>
                      <strong className="text-[#292725]">₦1,500</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-[#FFF9F0]">
                      <span className="text-[#77736D] block text-[10px]">Distance (4.2km)</span>
                      <strong className="text-[#292725]">₦800</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-[#FFF9F0]">
                      <span className="text-[#77736D] block text-[10px]">Customer Tip</span>
                      <strong className="text-emerald-700">₦2,000</strong>
                    </div>
                  </div>
                </div>

                {/* Turn-by-Turn Mission Route */}
                <div className="bg-white rounded-3xl border border-[#E8E0D5] p-6 shadow-xs space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-mono font-bold bg-[#F1E9DF] text-[#292725] px-2 py-0.5 rounded">
                        Active Mission: {activeOrder.orderNumber}
                      </span>
                      <h2 className="text-lg font-bold text-[#292725] mt-1">
                        Delivery to {activeOrder.customerName}
                      </h2>
                    </div>
                    <a href={`tel:${activeOrder.customerPhone}`}>
                      <Button variant="outline" size="sm" className="text-xs rounded-xl">
                        <Phone className="w-3.5 h-3.5 mr-1" />
                        Call Customer
                      </Button>
                    </a>
                  </div>

                  {/* Route points */}
                  <div className="space-y-4 text-xs">
                    {/* Pickup */}
                    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5]">
                      <div className="w-7 h-7 rounded-lg bg-[#293D32] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                        A
                      </div>
                      <div className="flex-1">
                        <span className="text-[10px] uppercase font-bold text-[#77736D]">Pickup Location (Verified Sealed)</span>
                        <div className="font-bold text-sm text-[#292725]">{activeOrder.merchantName}</div>
                        <div className="text-[#77736D]">{activeOrder.merchantAddress}</div>
                      </div>
                    </div>

                    {/* Drop-off */}
                    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5]">
                      <div className="w-7 h-7 rounded-lg bg-[#E86F45] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                        B
                      </div>
                      <div className="flex-1">
                        <span className="text-[10px] uppercase font-bold text-[#77736D]">Delivery Drop-Off Destination</span>
                        <div className="font-bold text-sm text-[#292725]">{activeOrder.deliveryAddress.street}</div>
                        {activeOrder.deliveryAddress.instructions && (
                          <div className="text-[11px] text-[#293D32] mt-1 bg-white p-2 rounded-lg border border-[#E8E0D5]">
                            <strong>Customer Gate Note:</strong> &ldquo;{activeOrder.deliveryAddress.instructions}&rdquo;
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 6-DIGIT PIN HANDOFF VERIFICATION BOX */}
                  <div className="bg-[#293D32]/5 border-2 border-[#293D32] rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Lock className="w-5 h-5 text-[#E86F45]" />
                      <h3 className="font-bold text-sm text-[#293D32]">
                        Mandatory Secure PIN Delivery Verification
                      </h3>
                    </div>
                    <p className="text-xs text-[#77736D] mb-4">
                      To prevent unauthorized deliveries and protect both courier and customer, ask the customer for their 6-digit PIN displayed in the CHEF4 app (e.g. <code>{activeOrder.deliveryPin}</code>):
                    </p>

                    <form onSubmit={handleVerifyHandoff} className="space-y-4">
                      <div className="flex gap-3">
                        <input
                          type="text"
                          maxLength={6}
                          value={enteredPin}
                          onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ""))}
                          placeholder="Enter 6-Digit PIN"
                          className="flex-1 bg-white border border-[#E8E0D5] rounded-xl px-4 py-3 text-center text-lg sm:text-2xl font-mono font-extrabold tracking-widest text-[#292725] outline-none focus:border-[#E86F45]"
                        />
                        <Button
                          type="submit"
                          variant="coral"
                          size="lg"
                          disabled={enteredPin.length !== 6 || isVerifying}
                          className="font-bold rounded-xl px-6"
                        >
                          {isVerifying ? "Checking..." : "Verify & Complete"}
                        </Button>
                      </div>

                      {pinValidationResult && (
                        <div
                          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                            pinValidationResult.success
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {pinValidationResult.success ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                          )}
                          <span>{pinValidationResult.message}</span>
                        </div>
                      )}
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COURIER EARNINGS */}
        {activeTab === "earnings" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-[#E8E0D5] p-6 sm:p-8 shadow-xs">
              <span className="text-xs font-semibold text-[#77736D] uppercase">Today&apos;s Total Earnings</span>
              <div className="text-3xl sm:text-4xl font-extrabold text-[#293D32] mt-1">
                {formatCurrency(courier.todayEarnings.total)}
              </div>
              <p className="text-xs text-[#77736D] mt-1">
                {courier.todayEarnings.deliveriesCount} deliveries completed &middot; 100% transparent rates
              </p>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5]">
                  <span className="text-[#77736D] block">Base Pay</span>
                  <strong className="text-sm font-bold text-[#292725]">
                    {formatCurrency(courier.todayEarnings.basePay)}
                  </strong>
                </div>

                <div className="p-4 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5]">
                  <span className="text-[#77736D] block">Distance Pay</span>
                  <strong className="text-sm font-bold text-[#292725]">
                    {formatCurrency(courier.todayEarnings.distancePay)}
                  </strong>
                </div>

                <div className="p-4 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5]">
                  <span className="text-[#77736D] block">Customer Tips</span>
                  <strong className="text-sm font-bold text-emerald-700">
                    {formatCurrency(courier.todayEarnings.tips)}
                  </strong>
                </div>

                <div className="p-4 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5]">
                  <span className="text-[#77736D] block">Peak Incentives</span>
                  <strong className="text-sm font-bold text-[#E86F45]">
                    {formatCurrency(courier.todayEarnings.incentives)}
                  </strong>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E8E0D5] flex items-center justify-between text-xs text-[#77736D]">
                <div>
                  Settles automatically to: <strong className="text-[#292725]">{courier.bankDetails.bankName} ({courier.bankDetails.accountNumber})</strong>
                </div>
                <span className="text-emerald-700 font-semibold">Weekly Direct Deposit</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SAFETY & WELFARE */}
        {activeTab === "safety" && (
          <div className="space-y-6">
            <div className="bg-rose-50 border-2 border-rose-300 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-2">
                <ShieldAlert className="w-6 h-6 text-rose-600" />
                <h2 className="text-lg font-bold text-rose-900">
                  Emergency Support &amp; Incident Assistance
                </h2>
              </div>
              <p className="text-xs text-rose-800 leading-relaxed mb-6">
                Your safety is CHEF4&apos;s highest priority. We do NOT penalize couriers for avoiding hazardous conditions, heavy downpours, or prioritizing road safety.
              </p>

              <div className="flex flex-wrap gap-4">
                <button className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-3 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-md">
                  <Phone className="w-4 h-4" />
                  Trigger 24/7 Safety SOS
                </button>
                <button className="bg-white border border-rose-300 hover:bg-rose-50 text-rose-900 font-bold px-5 py-3 rounded-xl text-xs cursor-pointer">
                  Report Accident / Vehicle Breakdown
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs space-y-4 text-xs">
              <h3 className="font-bold text-sm text-[#292725]">
                CHEF4 Fair Dispatch &amp; Courier Protection Charter
              </h3>
              <p className="text-[#77736D] leading-relaxed">
                1. <strong>Full Fare Visibility:</strong> You will always see the exact distance and total compensation (including customer tip) before accepting any delivery.
              </p>
              <p className="text-[#77736D] leading-relaxed">
                2. <strong>No Unfair Algorithmic Penalties:</strong> Declining an offer due to distance, weather, or safety does not lower your account tier.
              </p>
              <p className="text-[#77736D] leading-relaxed">
                3. <strong>Appeals &amp; Human Review:</strong> If a customer submits a dispute, you will be consulted with transparent case logging before any deduction.
              </p>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
