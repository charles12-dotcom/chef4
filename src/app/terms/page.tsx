import { Metadata } from "next";
import Link from "next/link";
import { FileText, Shield, Mail, Clock, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | CHEF4",
  description: "Terms of Service for CHEF4 — Premium Global Restaurant, Commerce & On-Demand Delivery Platform",
};

export default function TermsPage() {
  const lastUpdated = "2026-11-30";

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col">
      <nav className="border-b border-[#E8E0D5] bg-white sticky top-0 z-40" aria-label="Main navigation">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-[#E86F45] hover:underline">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to CHEF4</span>
          </Link>
        </div>
      </nav>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
        <header className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#E86F45]/10 text-[#E86F45] mb-6">
            <FileText className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#292725] tracking-tight">Terms of Service</h1>
          <p className="mt-3 text-[#77736D]">Last updated: {lastUpdated}</p>
        </header>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              1. Introduction & Acceptance
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              Welcome to CHEF4 ("Platform", "we", "us", "our"). By accessing or using our platform, mobile applications, and related services (collectively, the "Services"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not use the Services.
            </p>
            <p className="text-[#77736D] leading-relaxed mt-4">
              These Terms constitute a legally binding agreement between you ("User", "Customer", "Chef", "Courier", or "you") and CHEF4. Please read them carefully.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#E86F45]" />
              2. Definitions
            </h2>
            <dl className="space-y-3 text-[#77736D]">
              <div>
                <dt className="font-semibold text-[#292725]">"Customer"</dt>
                <dd className="ml-4 mt-1">A user who browses, orders, and receives food or grocery deliveries through the Platform.</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#292725]">"Chef" / "Merchant"</dt>
                <dd className="ml-4 mt-1">A verified culinary professional or business that prepares and sells food through the Platform.</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#292725]">"Courier"</dt>
                <dd className="ml-4 mt-1">An independent delivery partner who transports orders from Chefs to Customers.</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#292725]">"Drop"</dt>
                <dd className="ml-4 mt-1">A limited-run menu release by a Chef with capped capacity and scheduled delivery windows.</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#292725]">"CHEF4 Plus"</dt>
                <dd className="ml-4 mt-1">Optional subscription membership providing benefits such as reduced delivery fees and early access to Drops.</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              3. Account Registration & Eligibility
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>You must be at least 18 years old (or the age of majority in your jurisdiction) to create an account.</li>
              <li>You must provide accurate, current, and complete information during registration and keep it updated.</li>
              <li>You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.</li>
              <li>You may not create multiple accounts to circumvent restrictions or manipulate ratings/reviews.</li>
              <li>We reserve the right to suspend or terminate accounts that violate these Terms or applicable law.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#E86F45]" />
              4. Orders, Payments & Fees
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>Placing an order constitutes an offer to purchase; the contract is formed when the Chef accepts the order.</li>
              <li>All prices are displayed in the local currency (NGN for Nigeria) and include applicable taxes unless otherwise stated.</li>
              <li>Delivery fees, service fees, and platform fees are disclosed at checkout. CHEF4 Plus members may receive fee reductions per their subscription terms.</li>
              <li>Payments are processed through our payment partners (Paystack, Stripe) in test/demo mode during development. Live payments require separate configuration and authorization.</li>
              <li>Refunds for cancelled orders, missing items, or quality issues are handled per our Refund Policy (see Section 7).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#E86F45]" />
              5. Drops & Limited Availability
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>Drops are limited-run menu releases with fixed capacity and scheduled delivery windows.</li>
              <li>Portions are allocated on a first-come, first-served basis. Early access may be granted to CHEF4 Plus subscribers or Chef channel subscribers.</li>
              <li>Once a Drop sells out, no additional portions will be released for that window.</li>
              <li>Chefs set their own Drop schedules, pricing, and capacity. CHEF4 does not guarantee availability.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              6. Delivery & Handoff
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>Delivery is performed by independent Courier partners within the Chef's declared delivery radius.</li>
              <li>Each order requires a 6-digit PIN handoff verification between the Customer and Courier to confirm delivery.</li>
              <li>Estimated delivery times are provided as a courtesy and are not guaranteed.</li>
              <li>Customers must be available to receive orders at the provided address. Failed delivery attempts may result in order cancellation and applicable fees.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#E86F45]" />
              7. Refunds, Disputes & Resolution
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>Customers may raise disputes for: missing items, wrong items, damaged items, late delivery, unauthorized substitutions, or quality issues.</li>
              <li>Disputes must be raised within 48 hours of delivery (or scheduled delivery time for late delivery claims).</li>
              <li>Each dispute receives a unique case reference number and is reviewed with available evidence (photos, GPS data, Courier/Chef statements).</li>
              <li>Refunds are issued to the original payment method. Processing times depend on the payment provider (typically 5–10 business days).</li>
              <li>CHEF4's liability is limited to the order value. We are not liable for indirect, consequential, or punitive damages.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#E86F45]" />
              8. Chef & Merchant Terms
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>Chefs must complete verification (business registration, food hygiene certificate) before going live on the Platform.</li>
              <li>Chefs set their own menus, prices, and schedules. CHEF4 takes a platform commission (default 14% for marketplace, 5% for Drops, 10% for subscriptions) on net sales.</li>
              <li>Chefs are responsible for food safety, accurate labeling (allergens, dietary tags), and compliance with local health regulations.</li>
              <li>Payouts are processed daily to the Chef's verified bank account, net of platform commission and any applicable fees.</li>
              <li>Chefs must maintain accurate inventory; overselling may result in penalties or account suspension.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              9. Courier Terms
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>Couriers are independent contractors, not employees of CHEF4.</li>
              <li>Couriers must complete verification (ID, driver's license, vehicle docs) and maintain valid insurance.</li>
              <li>Couriers see full fare transparency (base fare, distance pay, customer tip) before accepting any delivery.</li>
              <li>Declining deliveries due to distance, weather, or safety concerns does not affect account standing.</li>
              <li>Earnings are paid weekly to the Courier's verified bank account.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#E86F45]" />
              10. Intellectual Property
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              The CHEF4 platform, brand, logos, software, and all content (excluding User-generated content) are owned by CHEF4 and protected by intellectual property laws. Users grant CHEF4 a non-exclusive, royalty-free license to use, display, and distribute their content (reviews, photos, ratings) in connection with the Services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              11. Disclaimer of Warranties
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT. CHEF4 DOES NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF HARMFUL COMPONENTS.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#E86F45]" />
              12. Limitation of Liability
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, CHEF4 SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, DATA, OR GOODWILL, ARISING OUT OF OR RELATED TO YOUR USE OF THE SERVICES. CHEF4'S TOTAL LIABILITY FOR ANY CLAIM ARISING FROM THESE TERMS SHALL NOT EXCEED THE TOTAL AMOUNT PAID BY YOU TO CHEF4 IN THE 12 MONTHS PRECEDING THE CLAIM.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#E86F45]" />
              13. Governing Law & Dispute Resolution
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              These Terms are governed by the laws of the Federal Republic of Nigeria. Any dispute arising from these Terms shall be resolved through good-faith negotiation. If unresolved, the dispute shall be submitted to binding arbitration in Lagos, Nigeria, in the English language.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              14. Changes to Terms
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              We may update these Terms from time to time. Material changes will be communicated via email or in-app notification at least 30 days before taking effect. Continued use of the Services after the effective date constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#E86F45]" />
              15. Contact
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              Questions about these Terms? Contact us at:
            </p>
            <ul className="space-y-2 text-[#77736D] list-disc list-inside mt-4">
              <li>Email: legal@chef4.app</li>
              <li>Address: CHEF4 Operations, Lagos, Nigeria</li>
            </ul>
          </section>

          <div className="pt-8 border-t border-[#E8E0D5]">
            <p className="text-xs text-[#E8E0D5] text-center">
              <strong>IMPORTANT NOTICE:</strong> This document is a <strong>draft placeholder</strong> for development purposes only. It does not constitute legal advice and has not been reviewed by qualified legal counsel. Before launching publicly, you must engage local legal counsel in your jurisdiction (Nigeria and any other operating regions) to review, customize, and finalize these Terms to ensure compliance with applicable laws and regulations.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E8E0D5] bg-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-xs text-[#77736D]">
          <p>CHEF4 — Premium Global Restaurant, Commerce & On-Demand Delivery</p>
          <p className="mt-1">&copy; 2026 CHEF4. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}