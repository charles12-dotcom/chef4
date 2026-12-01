"use client";

import React, { useState } from "react";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { CHEF4Store, VerificationDocument } from "@/lib/CHEF4-store";
import { 
  Store, 
  ShieldCheck, 
  UploadCloud, 
  FileCheck, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Lock,
  Building
} from "lucide-react";

export default function MerchantOnboardingPage() {
  const [businessName, setBusinessName] = useState("Golden Crust Neapolitan Pizza");
  const [legalName, setLegalName] = useState("Golden Crust Food Ventures Ltd");
  const [category, setCategory] = useState("restaurant");
  const [address, setAddress] = useState("4B Fola Osibo, Lekki Phase 1, Lagos");
  const [bankName, setBankName] = useState("Fidelity Bank");
  const [accountNumber, setAccountNumber] = useState("0998877665");
  const [accountName, setAccountName] = useState("Golden Crust Food Ventures Ltd");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={0} />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 bg-[#F1E9DF] text-[#293D32] px-3 py-1 rounded-full text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E86F45]" />
            <span>CHEF4 Commercial Merchant Verification Standards</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight">
            Merchant Registration &amp; Licencing Compliance
          </h1>
          <p className="text-xs sm:text-sm text-[#77736D] mt-1">
            To protect customer trust and food safety, CHEF4 requires verified business documentation before any store or kitchen is publicly activated.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E8E0D5] shadow-xl text-center max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-[#292725]">
              Verification Dossier Under Operational Review
            </h2>
            <p className="text-xs sm:text-sm text-[#77736D] mt-2 leading-relaxed">
              Your business credentials for <strong>{businessName}</strong> have been submitted to the CHEF4 Verification Officer queue. In compliance with platform standards, your menu will remain unlisted until official approval.
            </p>

            <div className="my-6 p-4 rounded-xl bg-[#FFF9F0] border border-[#E8E0D5] text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#77736D]">Status:</span>
                <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold uppercase text-[10px]">
                  Pending Officer Review
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77736D]">Target Decision:</span>
                <strong className="text-[#292725]">Within 4 Business Hours</strong>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <Link href="/admin">
                <Button variant="coral" size="sm">
                  Inspect in Admin Verification Queue
                </Button>
              </Link>
              <Link href="/merchant">
                <Button variant="outline" size="sm">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitVerification} className="space-y-6">
            {/* Step 1: Business Identity */}
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <h2 className="text-sm font-bold text-[#292725] uppercase tracking-wider mb-4 flex items-center gap-2">
                <Building className="w-4 h-4 text-[#E86F45]" />
                1. Legal Business Registration
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-[#77736D] block mb-1">Trading Store Name</label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#77736D] block mb-1">Registered Legal Entity</label>
                  <input
                    type="text"
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#77736D] block mb-1">Business Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  >
                    <option value="restaurant">Restaurant &amp; Grill</option>
                    <option value="bakery">Artisan Bakery &amp; Cafe</option>
                    <option value="chef">Independent Chef Studio</option>
                    <option value="grocery">Organic Grocers &amp; Market</option>
                    <option value="gifts">Luxury Floral &amp; Gifts</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#77736D] block mb-1">Physical Kitchen / Store Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Regulatory Documents */}
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <h2 className="text-sm font-bold text-[#292725] uppercase tracking-wider mb-4 flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-[#293D32]" />
                2. Required Verification Documents
              </h2>

              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-xl border border-[#E8E0D5] bg-[#FFF9F0] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileCheck className="w-5 h-5 text-[#293D32]" />
                    <div>
                      <div className="font-bold text-[#292725]">Corporate Affairs Commission (CAC) Certificate</div>
                      <div className="text-[11px] text-[#77736D]">RC-Number certificate verifying legal incorporation</div>
                    </div>
                  </div>
                  <span className="text-xs text-emerald-700 font-semibold">Attached (PDF)</span>
                </div>

                <div className="p-4 rounded-xl border border-[#E8E0D5] bg-[#FFF9F0] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileCheck className="w-5 h-5 text-[#293D32]" />
                    <div>
                      <div className="font-bold text-[#292725]">Ministry of Health Commercial Kitchen Hygiene Certificate</div>
                      <div className="text-[11px] text-[#77736D]">Grade A or B inspection certification within past 12 months</div>
                    </div>
                  </div>
                  <span className="text-xs text-emerald-700 font-semibold">Attached (PDF)</span>
                </div>
              </div>
            </div>

            {/* Step 3: Bank Settlement Details */}
            <div className="bg-white rounded-2xl border border-[#E8E0D5] p-6 shadow-xs">
              <h2 className="text-sm font-bold text-[#292725] uppercase tracking-wider mb-4 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#E86F45]" />
                3. Net Payout Bank Account
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-[#77736D] block mb-1">Financial Institution</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#77736D] block mb-1">NUBAN Account Number</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#77736D] block mb-1">Account Beneficiary Name</label>
                  <input
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    required
                    className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none"
                  />
                </div>
              </div>
            </div>

            <Button variant="coral" size="lg" className="w-full rounded-xl font-bold shadow-md">
              Submit Dossier for Official Verification
            </Button>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
