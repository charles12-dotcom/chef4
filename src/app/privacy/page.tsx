import { Metadata } from "next";
import Link from "next/link";
import { Shield, Mail, Database, Eye, Cookie, ArrowLeft, Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | CHEF4",
  description: "Privacy Policy for CHEF4 — How we collect, use, and protect your personal data",
};

export default function PrivacyPage() {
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
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#292725] tracking-tight">Privacy Policy</h1>
          <p className="mt-3 text-[#77736D]">Last updated: {lastUpdated}</p>
        </header>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              1. Introduction & Scope
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              CHEF4 ("we", "us", "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your personal information when you use our platform, mobile applications, and related services (collectively, the "Services").
            </p>
            <p className="text-[#77736D] leading-relaxed mt-4">
              By using the Services, you agree to the collection and use of information in accordance with this Policy. If you do not agree, please do not use the Services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-[#E86F45]" />
              2. Information We Collect
            </h2>
            <h3 className="font-semibold text-[#292725] mb-2">2.1 Information You Provide Directly</h3>
            <ul className="space-y-2 text-[#77736D] list-disc list-inside mb-4">
              <li><strong>Account Data:</strong> Name, email address, phone number, password (hashed), date of birth.</li>
              <li><strong>Profile Data:</strong> Profile photo, bio, dietary preferences, saved addresses.</li>
              <li><strong>Chef/Merchant Data:</strong> Business registration details, food hygiene certificates, bank account information, tax identification.</li>
              <li><strong>Courier Data:</strong> Driver's license, vehicle registration, insurance documents, background check results.</li>
              <li><strong>Order Data:</strong> Order history, delivery instructions, ratings, reviews, photos.</li>
              <li><strong>Communications:</strong> Messages with support, Chefs, Couriers, and other users.</li>
            </ul>
            <h3 className="font-semibold text-[#292725] mb-2">2.2 Information Collected Automatically</h3>
            <ul className="space-y-2 text-[#77736D] list-disc list-inside mb-4">
              <li><strong>Device & Browser Data:</strong> IP address, device type, OS, browser version, device identifiers.</li>
              <li><strong>Usage Data:</strong> Pages visited, features used, time spent, click streams, search queries.</li>
              <li><strong>Location Data:</strong> Precise GPS (with consent) for delivery tracking; approximate location from IP for fraud prevention.</li>
              <li><strong>Log Data:</strong> Access times, error logs, API requests, referrer URLs.</li>
            </ul>
            <h3 className="font-semibold text-[#292725] mb-2">2.3 Information from Third Parties</h3>
            <ul className="space-y-2 text-[#77736D] list-disc list-inside mb-4">
              <li>Payment processors (Paystack, Stripe): Transaction status, payment method token (never full card details).</li>
              <li>Identity verification providers: Verification results (not raw documents).</li>
              <li>Social login providers (Google, X/Twitter): Name, email, profile photo (only when you choose to connect).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#E86F45]" />
              3. How We Use Your Information
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li><strong>Service Delivery:</strong> Process orders, match with Chefs/Couriers, enable delivery tracking, PIN handoff verification.</li>
              <li><strong>Account Management:</strong> Authenticate users, manage profiles, send service notifications (order updates, delivery status).</li>
              <li><strong>Payments & Financial:</strong> Process payments, calculate commissions, issue payouts, generate receipts, tax compliance.</li>
              <li><strong>Safety & Security:</strong> Fraud detection, abuse prevention, dispute resolution, identity verification.</li>
              <li><strong>Communications:</strong> Transactional emails/SMS (order confirmations, delivery alerts), marketing (opt-in only), support responses.</li>
              <li><strong>Analytics & Improvement:</strong> Aggregate usage analysis, A/B testing, feature development, performance monitoring.</li>
              <li><strong>Legal Compliance:</strong> Respond to lawful requests, enforce Terms, protect rights and safety.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#E86F45]" />
              4. Information Sharing & Disclosure
            </h2>
            <p className="text-[#77736D] leading-relaxed mb-4">
              We do not sell your personal information. We share data only as described below:
            </p>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li><strong>With Chefs/Couriers (order fulfillment):</strong> Name, phone, delivery address, order details, PIN. Shared only for the specific order.</li>
              <li><strong>With Payment Processors:</strong> Transaction amount, currency, reference ID. No full card details stored on our servers.</li>
              <li><strong>With Service Providers:</strong> Cloud hosting (Vercel, Supabase), analytics, email/SMS delivery, monitoring. Bound by data processing agreements.</li>
              <li><strong>For Legal Reasons:</strong> Law enforcement, regulatory bodies, courts when required by law or to protect rights/safety.</li>
              <li><strong>Business Transfers:</strong> In a merger, acquisition, or asset sale, your data may transfer with appropriate notice.</li>
              <li><strong>Aggregated/Anonymized Data:</strong> We may share anonymized insights that cannot identify you.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Cookie className="w-5 h-5 text-[#E86F45]" />
              5. Cookies & Tracking Technologies
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li><strong>Essential Cookies:</strong> Session authentication, CSRF protection, load balancing. Cannot be disabled.</li>
              <li><strong>Preferences Cookies:</strong> Language, currency, theme, notification settings.</li>
              <li><strong>Analytics Cookies:</strong> Usage statistics (via privacy-respecting analytics). Opt-out available.</li>
              <li><strong>Marketing Cookies:</strong> Only with explicit consent for personalized offers.</li>
              <li>You can manage cookie preferences in your browser settings. Disabling essential cookies may break core functionality.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-[#E86F45]" />
              6. Data Retention
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li><strong>Account Data:</strong> Retained while your account is active. Deleted within 30 days of account closure request.</li>
              <li><strong>Order & Transaction Data:</strong> Retained for 7 years for tax, accounting, and legal compliance (per Nigerian law).</li>
              <li><strong>Communication Logs:</strong> Retained for 2 years for dispute resolution and quality assurance.</li>
              <li><strong>Analytics Data:</strong> Aggregated data retained indefinitely; raw event data purged after 13 months.</li>
              <li><strong>Location/Tracking Data:</strong> Precise GPS retained for 30 days post-delivery; approximate IP location retained for 90 days.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              7. Your Rights
            </h2>
            <p className="text-[#77736D] leading-relaxed mb-4">
              Depending on your jurisdiction, you may have the following rights:
            </p>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li><strong>Access:</strong> Request a copy of your personal data.</li>
              <li><strong>Rectification:</strong> Correct inaccurate or incomplete data.</li>
              <li><strong>Erasure:</strong> Request deletion (subject to legal retention obligations).</li>
              <li><strong>Restriction:</strong> Limit processing in certain circumstances.</li>
              <li><strong>Portability:</strong> Receive your data in a structured, machine-readable format.</li>
              <li><strong>Objection:</strong> Object to processing for direct marketing or legitimate interests.</li>
              <li><strong>Withdraw Consent:</strong> For consent-based processing (e.g., marketing emails), withdraw at any time.</li>
            </ul>
            <p className="text-[#77736D] leading-relaxed mt-4">
              To exercise these rights, contact us at <strong>privacy@chef4.app</strong>. We will respond within 30 days (or as required by law).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#E86F45]" />
              8. Security Measures
            </h2>
            <ul className="space-y-3 text-[#77736D] list-disc list-inside">
              <li>Encryption in transit (TLS 1.2+) and at rest (AES-256 for databases, encrypted backups).</li>
              <li>Passwords hashed with bcrypt (cost factor 12).</li>
              <li>JWT tokens in httpOnly, Secure, SameSite=Lax cookies; short expiry with refresh rotation.</li>
              <li>Role-based access control (RBAC) and Row-Level Security (RLS) on database.</li>
              <li>Regular security testing, dependency scanning, and incident response procedures.</li>
              <li>Payment data never stored on our servers; tokenized via PCI-DSS compliant processors.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#E86F45]" />
              9. International Data Transfers
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              Our primary infrastructure is hosted in regions that provide adequate data protection. If we transfer data to countries without adequacy decisions, we implement appropriate safeguards (Standard Contractual Clauses, binding corporate rules, or your explicit consent).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-[#E86F45]" />
              10. Children's Privacy
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              The Services are not directed to children under 18. We do not knowingly collect personal information from minors. If you believe a child has provided us with personal data, contact us at privacy@chef4.app and we will delete it.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E86F45]" />
              11. Changes to This Policy
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              We may update this Policy periodically. Material changes will be notified via email or in-app banner at least 30 days before taking effect. The "Last updated" date at the top reflects the most recent revision.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#292725] mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#E86F45]" />
              12. Contact Us
            </h2>
            <p className="text-[#77736D] leading-relaxed">
              Questions, concerns, or requests regarding this Privacy Policy or your data:
            </p>
            <ul className="space-y-2 text-[#77736D] list-disc list-inside mt-4">
              <li>Email: <strong>privacy@chef4.app</strong></li>
              <li>Data Protection Officer: <strong>dpo@chef4.app</strong> (when appointed)</li>
              <li>Address: CHEF4 Operations, Lagos, Nigeria</li>
            </ul>
          </section>

          <div className="pt-8 border-t border-[#E8E0D5]">
            <p className="text-xs text-[#E8E0D5] text-center">
              <strong>IMPORTANT NOTICE:</strong> This document is a <strong>draft placeholder</strong> for development purposes only. It does not constitute legal advice and has not been reviewed by qualified legal counsel. Before launching publicly, you must engage local legal counsel in your jurisdiction (Nigeria and any other operating regions) to review, customize, and finalize this Privacy Policy to ensure compliance with applicable data protection laws (including NDPR for Nigeria, GDPR if serving EU residents, etc.).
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