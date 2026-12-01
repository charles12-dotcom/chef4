"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { 
  CHEF4Store, 
  formatCurrency, 
  DisputeCase 
} from "@/lib/CHEF4-store";
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle, 
  UploadCloud, 
  FileText, 
  ArrowRight,
  ChevronRight,
  Sparkles,
  Lock
} from "lucide-react";

export default function DisputeClient({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const order = CHEF4Store.orders.find((o) => o.orderNumber === orderNumber) || CHEF4Store.orders[0];

  const [reason, setReason] = useState<DisputeCase["reason"]>("missing_items");
  const [description, setDescription] = useState("");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [claimAmount, setClaimAmount] = useState<number>(order.items[0]?.itemTotal || 5000);
  const [uploadedEvidence, setUploadedEvidence] = useState<string[]>([
    "/images/placeholders/dish.svg",
  ]);
  const [submittedCase, setSubmittedCase] = useState<DisputeCase | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const newCase = CHEF4Store.fileDispute({
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerId: order.customerId,
      customerName: order.customerName,
      merchantId: order.merchantId,
      merchantName: order.merchantName,
      reason,
      description: description || `Customer reported ${reason.replace(/_/g, " ")} on order ${order.orderNumber}.`,
      evidenceUrls: uploadedEvidence,
      claimAmount,
      faultAttribution: reason === "damaged" || reason === "late_delivery" ? "courier" : "merchant",
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedCase(newCase);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={0} />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full">
        {submittedCase ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E8E0D5] shadow-xl text-center max-w-2xl mx-auto animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-[#293D32]/10 text-[#293D32] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-[#293D32]" />
            </div>

            <div className="inline-flex items-center gap-2 bg-[#F1E9DF] text-[#292725] px-3.5 py-1 rounded-full text-xs font-mono font-bold mb-3">
              Case Reference: {submittedCase.caseNumber}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight">
              {submittedCase.status === "refund_approved"
                ? "Fast-Track Refund Approved!"
                : "Complaint Case Opened & Escalated"}
            </h1>

            <p className="text-sm text-[#77736D] mt-2 max-w-md mx-auto leading-relaxed">
              {submittedCase.status === "refund_approved"
                ? `Under CHEF4 Customer Protection, your approved claim of ${formatCurrency(submittedCase.approvedRefundAmount)} is awaiting verified settlement through the original payment provider.`
                : "Your evidence and complaint have been forwarded to the CHEF4 Operations & Verification Officer. We will conclude the investigation within 2 hours."}
            </p>

            <div className="my-8 p-5 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5] text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#77736D]">Order:</span>
                <strong className="text-[#292725]">{submittedCase.orderNumber} ({submittedCase.merchantName})</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77736D]">Reason:</span>
                <span className="capitalize font-semibold text-[#292725]">{submittedCase.reason.replace(/_/g, " ")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77736D]">Claim Amount:</span>
                <strong className="text-[#E86F45]">{formatCurrency(submittedCase.claimAmount)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77736D]">Status:</span>
                <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold uppercase text-[10px]">
                  {submittedCase.status.replace(/_/g, " ")}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href={`/track/${order.orderNumber}`}>
                <Button variant="coral" size="default">
                  Return to Order Tracking
                </Button>
              </Link>
              <Link href="/admin">
                <Button variant="outline" size="default">
                  View in Admin Dispute Center
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-8">
              <Link
                href={`/track/${order.orderNumber}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#77736D] hover:text-[#E86F45] mb-2"
              >
                &larr; Back to Order {order.orderNumber}
              </Link>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight">
                Report an Issue &amp; Customer Protection
              </h1>
              <p className="text-xs sm:text-sm text-[#77736D] mt-1">
                Every complaint receives a traceable case number and evidence audit trail.
              </p>
            </div>

            <form onSubmit={handleSubmitDispute} className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E8E0D5] p-5 text-xs flex items-center justify-between">
                <div>
                  <span className="text-[#77736D]">Order Number:</span>
                  <div className="font-bold text-sm text-[#292725]">{order.orderNumber}</div>
                  <div className="text-[#77736D] mt-0.5">{order.merchantName}</div>
                </div>
                <div className="text-right">
                  <span className="text-[#77736D]">Order Total:</span>
                  <div className="font-bold text-sm text-[#E86F45]">
                    {formatCurrency(order.pricing.totalPayable)}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
                <label className="text-xs font-bold text-[#292725] uppercase tracking-wider block mb-3">
                  1. What went wrong with your delivery?
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    { id: "missing_items", label: "Missing Item(s)", desc: "Items paid for were absent from packaging" },
                    { id: "damaged", label: "Damaged / Spilled", desc: "Packaging was compromised or crushed in transit" },
                    { id: "wrong_items", label: "Wrong Item Received", desc: "Received dishes different from order" },
                    { id: "late_delivery", label: "Extensive Delay", desc: "Delivered over 45 minutes past estimate" },
                    { id: "unauthorized_substitution", label: "Unauthorized Substitution", desc: "Merchant substituted without approval" },
                    { id: "quality_issue", label: "Quality / Food Safety", desc: "Food was undercooked or contaminated" },
                  ].map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => setReason(cat.id as any)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        reason === cat.id
                          ? "border-[#E86F45] bg-[#FFF9F0] shadow-xs font-semibold text-[#292725]"
                          : "border-[#E8E0D5] hover:bg-[#F1E9DF]/40 text-[#77736D]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#292725]">{cat.label}</div>
                      <div className="text-[11px] text-[#77736D] mt-0.5">{cat.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
                <label className="text-xs font-bold text-[#292725] uppercase tracking-wider block mb-3">
                  2. Select Affected Items
                </label>

                <div className="space-y-2 text-xs">
                  {order.items.map((item) => {
                    const isChecked = selectedItems.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          if (isChecked) {
                            setSelectedItems((prev) => prev.filter((i) => i !== item.id));
                          } else {
                            setSelectedItems((prev) => [...prev, item.id]);
                            setClaimAmount(item.itemTotal);
                          }
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isChecked
                            ? "border-[#293D32] bg-[#293D32]/5 font-semibold text-[#292725]"
                            : "border-[#E8E0D5] hover:bg-[#FFF9F0] text-[#77736D]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="accent-[#293D32]"
                          />
                          <span>{item.quantity}x {item.name}</span>
                        </div>
                        <span className="font-bold text-[#292725]">{formatCurrency(item.itemTotal)}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-[#E8E0D5] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#77736D]">Requested Refund Amount:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#E86F45]">
                      {formatCurrency(claimAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
                <label className="text-xs font-bold text-[#292725] uppercase tracking-wider block mb-2">
                  3. Description &amp; Photo Evidence
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please provide details of the issue for our verification officers..."
                  className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                />

                <div className="mt-4 border-2 border-dashed border-[#E8E0D5] rounded-xl p-4 text-center bg-[#FFF9F0]/50">
                  <UploadCloud className="w-6 h-6 text-[#77736D] mx-auto mb-1" />
                  <div className="text-xs font-semibold text-[#292725]">
                    Photo evidence attached ({uploadedEvidence.length} photo)
                  </div>
                  <div className="text-[11px] text-[#77736D]">
                    Clear photographic packaging evidence enables automated instant resolution
                  </div>
                </div>
              </div>

              <Button
                variant="coral"
                size="lg"
                disabled={isSubmitting}
                className="w-full rounded-xl font-bold shadow-md"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing Evidence &amp; Filing Case...
                  </span>
                ) : (
                  <span>Submit Complaint &amp; Request Refund ({formatCurrency(claimAmount)})</span>
                )}
              </Button>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
