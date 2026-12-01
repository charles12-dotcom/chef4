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
  AdminRole, 
  Merchant, 
  CourierProfile, 
  DisputeCase, 
  FinancialLedgerEntry, 
  ServiceZone 
} from "@/lib/CHEF4-store";
import { 
  ShieldCheck, 
  Users, 
  Store, 
  Bike, 
  DollarSign, 
  AlertCircle, 
  FileCheck, 
  Check, 
  X, 
  Globe2, 
  Activity, 
  CheckCircle2,
  History, 
  Lock, 
  Sparkles,
  ChevronRight,
  TrendingUp,
  Sliders
} from "lucide-react";

export default function AdminDashboardPage() {
  const [currentAdminRole, setCurrentAdminRole] = useState<AdminRole>("super_admin");
  const [activeTab, setActiveTab] = useState<"verification" | "disputes" | "ledger" | "zones" | "audits">("verification");

  const [merchants, setMerchants] = useState<Merchant[]>(CHEF4Store.getAllMerchantsIncludingPending());
  const [couriers, setCouriers] = useState<CourierProfile[]>(CHEF4Store.getCouriers());
  const [disputes, setDisputes] = useState<DisputeCase[]>([...CHEF4Store.disputes]);
  const [ledger, setLedger] = useState<FinancialLedgerEntry[]>([...CHEF4Store.getLedger()]);
  const [zones, setZones] = useState<ServiceZone[]>([...CHEF4Store.zones]);

  const [auditLogs, setAuditLogs] = useState<{ id: string; action: string; operator: string; timestamp: string }[]>([
    {
      id: "aud-1",
      action: "Approved merchant verification for Terra Lagos Contemporary Grill (CAC-09281)",
      operator: "Elena Rostova (Super Admin)",
      timestamp: "2026-11-18 10:14:02",
    },
    {
      id: "aud-2",
      action: "Fast-track refund issued for case REF-2026-9021 (₦8,500 via Paystack refund gateway)",
      operator: "Automated Evidence Engine",
      timestamp: "2026-11-17 19:42:00",
    },
  ]);

  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Verification actions
  const handleApproveMerchant = (merchantId: string) => {
    CHEF4Store.updateMerchantVerification(merchantId, "verified");
    setMerchants(CHEF4Store.getAllMerchantsIncludingPending());
    const m = CHEF4Store.getMerchantById(merchantId);
    
    setAuditLogs((prev) => [
      {
        id: "aud-" + Date.now(),
        action: `Verified & publicly activated merchant: ${m?.name} after CAC & Hygiene audit`,
        operator: `Operator (${currentAdminRole.replace(/_/g, " ")})`,
        timestamp: new Date().toLocaleString(),
      },
      ...prev,
    ]);

    setActionNotice(`Merchant ${m?.name} verified and activated in public marketplace!`);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleApproveCourier = (courierId: string) => {
    CHEF4Store.verifyCourier(courierId, "verified");
    setCouriers([...CHEF4Store.getCouriers()]);
    const c = CHEF4Store.getCourierById(courierId);

    setAuditLogs((prev) => [
      {
        id: "aud-" + Date.now(),
        action: `Approved courier partner credentials: ${c?.name} (${c?.vehicleType})`,
        operator: `Operator (${currentAdminRole.replace(/_/g, " ")})`,
        timestamp: new Date().toLocaleString(),
      },
      ...prev,
    ]);

    setActionNotice(`Courier ${c?.name} verified for live dispatch!`);
    setTimeout(() => setActionNotice(null), 3000);
  };

  // Dispute resolution action
  const handleResolveDispute = (caseId: string, action: "approve" | "reject") => {
    const updated = CHEF4Store.resolveDispute(
      caseId,
      action,
      action === "approve" ? 3600 : 0,
      "merchant",
      action === "approve"
        ? "Merchant packaging footage reviewed; item missing confirmed. Refund authorized."
        : "Evidence inconclusive. Claim denied."
    );

    if (updated) {
      setDisputes([...CHEF4Store.disputes]);
      setLedger([...CHEF4Store.getLedger()]);

      setAuditLogs((prev) => [
        {
          id: "aud-" + Date.now(),
          action: `Dispute ${updated.caseNumber} ${action === "approve" ? "Refund Approved (₦3,600)" : "Rejected"}`,
          operator: `Operator (${currentAdminRole.replace(/_/g, " ")})`,
          timestamp: new Date().toLocaleString(),
        },
        ...prev,
      ]);

      setActionNotice(`Dispute case ${updated.caseNumber} ${action === "approve" ? "resolved with refund" : "rejected"}.`);
      setTimeout(() => setActionNotice(null), 3000);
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

      {/* Admin Top Banner & RBAC Persona Switcher */}
      <div className="bg-[#293D32] text-white py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-[#E86F45]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white">
                  CHEF4 Global Operations &amp; Administration
                </h1>
                <span className="bg-[#E86F45] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Central Control
                </span>
              </div>
              <p className="text-xs text-white/70">
                Operating Identity: Elena Rostova &middot; Security Level: High (Audit-Logged)
              </p>
            </div>
          </div>

          {/* RBAC Role Selector */}
          <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md p-1.5 rounded-2xl border border-white/15 text-xs">
            <span className="text-white/70 pl-2">RBAC Role:</span>
            <select
              value={currentAdminRole}
              onChange={(e) => setCurrentAdminRole(e.target.value as AdminRole)}
              className="bg-[#293D32] text-white font-semibold rounded-xl px-3 py-1.5 outline-none border border-white/20 cursor-pointer"
            >
              <option value="super_admin">Super Administrator</option>
              <option value="verification_officer">Verification Officer</option>
              <option value="city_manager">City Manager (Lagos)</option>
              <option value="finance_admin">Finance &amp; Ledger Admin</option>
              <option value="support_agent">Support &amp; Dispute Agent</option>
            </select>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Operations Overview Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Pending Merchant Reviews</span>
            <div className="text-2xl font-bold text-[#E86F45] mt-1">
              {merchants.filter((m) => m.verificationStatus === "pending").length} Dossiers
            </div>
            <span className="text-[11px] text-[#77736D]">Unverified stores held from public</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Active Dispute Cases</span>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {disputes.filter((d) => d.status === "opened" || d.status === "under_review").length} Cases
            </div>
            <span className="text-[11px] text-[#293D32] font-medium">Traceable Case Numbers</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Total Platform Ledger Vol</span>
            <div className="text-2xl font-bold text-[#293D32] mt-1">
              {formatCurrency(ledger.reduce((sum, l) => sum + l.grossAmount, 0))}
            </div>
            <span className="text-[11px] text-emerald-700 font-medium">Reconciled Escrow</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D5]">
            <span className="text-xs font-semibold text-[#77736D] uppercase">Active Service Cities</span>
            <div className="text-2xl font-bold text-[#292725] mt-1">
              {zones.filter((z) => z.active).length} Hubs
            </div>
            <span className="text-[11px] text-[#77736D]">Lagos, London, New York</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#E8E0D5] pb-4 mb-8 no-scrollbar text-xs sm:text-sm font-semibold">
          {[
            { id: "verification", label: `Verification Queue (${merchants.filter((m) => m.verificationStatus === "pending").length})` },
            { id: "disputes", label: `Dispute & Refund Center (${disputes.length})` },
            { id: "ledger", label: "Financial Ledger & Escrow" },
            { id: "zones", label: "Global Cities & Pricing" },
            { id: "audits", label: "Security & Audit Trail" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-[#293D32] text-white shadow-xs"
                  : "bg-white text-[#77736D] border border-[#E8E0D5] hover:bg-[#F1E9DF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: VERIFICATION QUEUE (MERCHANTS & COURIERS) */}
        {activeTab === "verification" && (
          <div className="space-y-8">
            {/* Merchant Submissions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#292725]">
                    Merchant Legal &amp; Food Hygiene Queue
                  </h2>
                  <p className="text-xs text-[#77736D]">
                    In compliance with CHEF4 rule #5.6: Unverified merchants cannot become publicly active until verified.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {merchants.map((merchant) => (
                  <div
                    key={merchant.id}
                    className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-base text-[#292725]">{merchant.name}</span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                            merchant.verificationStatus === "verified"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {merchant.verificationStatus}
                        </span>
                      </div>
                      <div className="text-xs text-[#77736D] mb-3">
                        Legal Entity: <strong>{merchant.legalBusinessName}</strong> &middot; Category: {merchant.category} &middot; {merchant.address}
                      </div>

                      {/* Documents Inspection preview */}
                      <div className="flex flex-wrap gap-2 text-xs">
                        {merchant.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="bg-[#FFF9F0] border border-[#E8E0D5] px-3 py-1.5 rounded-xl flex items-center gap-2 text-[#292725]"
                          >
                            <FileCheck className="w-3.5 h-3.5 text-[#293D32]" />
                            <span className="font-medium">{doc.title}</span>
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
                              Audited
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {merchant.verificationStatus === "pending" ? (
                        <Button
                          variant="coral"
                          size="sm"
                          className="rounded-xl font-bold text-xs"
                          onClick={() => handleApproveMerchant(merchant.id)}
                        >
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Approve Official Verification
                        </Button>
                      ) : (
                        <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Active on Marketplace
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Courier Verification Submissions */}
            <div className="pt-8 border-t border-[#E8E0D5]">
              <h2 className="text-lg font-bold text-[#292725] mb-4">
                Courier Driver &amp; Vehicle Verification
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {couriers.map((c) => (
                  <div key={c.id} className="bg-white rounded-2xl border border-[#E8E0D5] p-5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm text-[#292725]">{c.name}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            c.isVerified
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {c.verificationStatus}
                        </span>
                      </div>
                      <div className="text-xs text-[#77736D]">
                        {c.vehicleType.toUpperCase()} &middot; {c.phone}
                      </div>
                      {c.documents.length > 0 && (
                        <div className="mt-3 text-[11px] text-[#293D32] bg-[#FFF9F0] p-2 rounded-lg border border-[#E8E0D5]">
                          Doc: {c.documents[0].title}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E8E0D5]">
                      {c.verificationStatus === "pending" ? (
                        <Button
                          variant="forest"
                          size="sm"
                          className="w-full text-xs"
                          onClick={() => handleApproveCourier(c.id)}
                        >
                          Approve Courier Driver
                        </Button>
                      ) : (
                        <span className="text-xs text-[#77736D] block text-center">Verified Driver</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DISPUTE & REFUND CENTER */}
        {activeTab === "disputes" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#292725]">
                Customer Complaint &amp; Refund Resolution
              </h2>
              <p className="text-xs text-[#77736D]">
                Every claim has an immutable case reference, photo evidence, and gateway settlement record.
              </p>
            </div>

            <div className="space-y-4">
              {disputes.map((caseItem) => (
                <div
                  key={caseItem.id}
                  className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold bg-[#F1E9DF] text-[#292725] px-2 py-0.5 rounded">
                        {caseItem.caseNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          caseItem.status === "settled" || caseItem.status === "refund_approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {caseItem.status.replace(/_/g, " ")}
                      </span>
                      <span className="text-[#77736D]">
                        Order: <strong>{caseItem.orderNumber}</strong> ({caseItem.merchantName})
                      </span>
                    </div>

                    <p className="text-[#292725] text-sm font-semibold">
                      Reason: <span className="capitalize">{caseItem.reason.replace(/_/g, " ")}</span>
                    </p>
                    <p className="text-[#77736D] leading-relaxed">
                      &ldquo;{caseItem.description}&rdquo;
                    </p>

                    {caseItem.resolutionNotes && (
                      <div className="bg-[#FFF9F0] p-2.5 rounded-xl border border-[#E8E0D5] text-[11px] text-[#293D32]">
                        <strong>Resolution Note:</strong> {caseItem.resolutionNotes}
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-[#77736D]">
                      <span>Claimed: <strong className="text-[#E86F45]">{formatCurrency(caseItem.claimAmount)}</strong></span>
                      {caseItem.approvedRefundAmount > 0 && (
                        <span>Settled Refund: <strong className="text-emerald-700">{formatCurrency(caseItem.approvedRefundAmount)}</strong></span>
                      )}
                      <span>Fault: <strong className="capitalize">{caseItem.faultAttribution}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {caseItem.status === "under_review" || caseItem.status === "opened" ? (
                      <>
                        <Button
                          variant="danger"
                          size="sm"
                          className="text-xs"
                          onClick={() => handleResolveDispute(caseItem.id, "reject")}
                        >
                          Reject Claim
                        </Button>
                        <Button
                          variant="coral"
                          size="sm"
                          className="text-xs font-bold"
                          onClick={() => handleResolveDispute(caseItem.id, "approve")}
                        >
                          Approve Refund ({formatCurrency(caseItem.claimAmount)})
                        </Button>
                      </>
                    ) : (
                      <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Settlement Verified
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: FINANCIAL LEDGER & ESCROW */}
        {activeTab === "ledger" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#292725]">Immutable Financial Ledger</h2>
              <p className="text-xs text-[#77736D]">
                Platform transaction journal: authorizations, commission deductions, driver disbursements, and refund adjustments.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#E8E0D5] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF9F0] text-[#77736D] uppercase text-[10px] font-bold tracking-wider border-b border-[#E8E0D5]">
                    <tr>
                      <th className="py-3 px-4">Transaction Ref</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Gross</th>
                      <th className="py-3 px-4">Platform Fee</th>
                      <th className="py-3 px-4">Net</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E0D5]">
                    {ledger.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#FFF9F0]/50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#292725]">{entry.id}</td>
                        <td className="py-3 px-4 capitalize">
                          <span className="bg-[#F1E9DF] text-[#292725] px-2 py-0.5 rounded font-medium">
                            {entry.entryType.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#77736D] max-w-xs truncate">{entry.description}</td>
                        <td className="py-3 px-4 font-semibold text-[#292725]">{formatCurrency(entry.grossAmount)}</td>
                        <td className="py-3 px-4 text-[#E86F45]">
                          {entry.feeDeduction > 0 ? `-${formatCurrency(entry.feeDeduction)}` : "—"}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#293D32]">{formatCurrency(entry.netAmount)}</td>
                        <td className="py-3 px-4">
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            {entry.payoutStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#77736D] font-mono text-[11px]">
                          {new Date(entry.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GLOBAL EXPANSION & CITY ZONES */}
        {activeTab === "zones" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#292725]">Global Delivery Zones &amp; Tax Policy</h2>
              <p className="text-xs text-[#77736D]">
                Configure regional delivery fees, local currency multipliers, and statutory tax parameters.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {zones.map((zone) => (
                <div key={zone.id} className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D5]">
                    <div>
                      <h3 className="font-bold text-sm text-[#292725]">{zone.name}</h3>
                      <div className="text-xs text-[#77736D]">{zone.city}, {zone.country} ({zone.countryCode})</div>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Local Currency:</span>
                      <strong className="text-[#292725]">{zone.currency} ({zone.currencySymbol})</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Base Dispatch Fee:</span>
                      <strong className="text-[#292725]">{zone.currencySymbol}{zone.baseDeliveryFee}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Per-Kilometer Distance Rate:</span>
                      <strong className="text-[#292725]">{zone.currencySymbol}{zone.perKmDeliveryFee}/km</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Statutory VAT Rate:</span>
                      <strong className="text-[#292725]">{(zone.taxRate * 100).toFixed(1)}%</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SECURITY AUDIT TRAIL */}
        {activeTab === "audits" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#292725]">Administrative Audit Trail</h2>
              <p className="text-xs text-[#77736D]">
                All administrative actions (merchant verifications, refund disbursements, and commission adjustments) are permanently journaled.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#E8E0D5] p-6 shadow-xs divide-y divide-[#E8E0D5]">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-4 flex items-start justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-sm text-[#292725]">{log.action}</div>
                    <div className="text-xs text-[#77736D] mt-0.5">Authorized by: <strong className="text-[#293D32]">{log.operator}</strong></div>
                  </div>
                  <span className="font-mono text-[#77736D] shrink-0 text-[11px]">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
