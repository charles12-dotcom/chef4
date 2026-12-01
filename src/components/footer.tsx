import Link from "next/link";
import { Logo } from "@/components/logo";
import { ShieldCheck, HeartHandshake, Leaf, Globe2, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#293D32] text-[#FFF9F0] border-t border-[#293D32]/30 mt-20">
      {/* Value pillars */}
      <div className="border-b border-[#FFF9F0]/10 py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#FFF9F0]/10 flex items-center justify-center text-[#E86F45] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-[#FFF9F0]">100% Verified Merchants</h4>
              <p className="text-xs text-[#FFF9F0]/70 mt-1">
                Every restaurant, bakery, and farm is physically vetted and licensed.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#FFF9F0]/10 flex items-center justify-center text-[#E86F45] shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-[#FFF9F0]">Transparent Economics</h4>
              <p className="text-xs text-[#FFF9F0]/70 mt-1">
                Fair merchant commissions (12-14%) and transparent compensation for couriers.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#FFF9F0]/10 flex items-center justify-center text-[#E86F45] shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-[#FFF9F0]">Order Accuracy Guarantee</h4>
              <p className="text-xs text-[#FFF9F0]/70 mt-1">
                Mandatory item verification checklists and customer substitution approval.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#FFF9F0]/10 flex items-center justify-center text-[#E86F45] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-[#FFF9F0]">Secure PIN Handoff</h4>
              <p className="text-xs text-[#FFF9F0]/70 mt-1">
                Deliveries are validated with a 6-digit cryptographic customer handoff PIN.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer navigation */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2">
            <Logo size={42} textClassName="text-[#FFF9F0]" />
            <p className="mt-4 max-w-sm text-sm text-[#FFF9F0]/75 leading-relaxed">
              CHEF4 is a premium global local-commerce and on-demand delivery ecosystem. Built for genuine customer delight, transparent merchant partnerships, and fair courier operations.
            </p>
            <div className="mt-6 flex items-center gap-3 text-xs text-[#FFF9F0]/70">
              <Globe2 className="w-4 h-4 text-[#E86F45]" />
              <span>International Hubs: Lagos &middot; London &middot; New York</span>
            </div>
          </div>

          <div>
            <h5 className="font-semibold text-xs uppercase tracking-wider text-[#E86F45] mb-4">
              Discover
            </h5>
            <ul className="space-y-2.5 text-sm text-[#FFF9F0]/75">
              <li><Link href="/" className="hover:text-white transition-colors">Restaurants & Chefs</Link></li>
              <li><Link href="/?category=bakery" className="hover:text-white transition-colors">Artisan Bakeries</Link></li>
              <li><Link href="/?category=grocery" className="hover:text-white transition-colors">Organic Groceries</Link></li>
              <li><Link href="/?category=gifts" className="hover:text-white transition-colors">Luxury Floral & Gifts</Link></li>
              <li><Link href="/plus" className="hover:text-white transition-colors">CHEF4 Plus Membership</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-semibold text-xs uppercase tracking-wider text-[#E86F45] mb-4">
              Ecosystem
            </h5>
            <ul className="space-y-2.5 text-sm text-[#FFF9F0]/75">
              <li><Link href="/merchant" className="hover:text-white transition-colors">Merchant Portal</Link></li>
              <li><Link href="/merchant/onboarding" className="hover:text-white transition-colors">Register a Business</Link></li>
              <li><Link href="/courier" className="hover:text-white transition-colors">Courier Partner App</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Operations & Administration</Link></li>
              <li><Link href="/support" className="hover:text-white transition-colors">Customer Resolution Center</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-semibold text-xs uppercase tracking-wider text-[#E86F45] mb-4">
              Trust & Legal
            </h5>
            <ul className="space-y-2.5 text-sm text-[#FFF9F0]/75">
              <li><Link href="/legal/transparency" className="hover:text-white transition-colors">Pricing Transparency</Link></li>
              <li><Link href="/legal/refunds" className="hover:text-white transition-colors">Customer Refund Policy</Link></li>
              <li><Link href="/legal/courier-charter" className="hover:text-white transition-colors">Fair Courier Charter</Link></li>
              <li><Link href="/legal/food-hygiene" className="hover:text-white transition-colors">Food Safety Verification</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-white transition-colors">Privacy & Data Security</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#FFF9F0]/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#FFF9F0]/60">
          <p>© 2026 CHEF4 Global Technologies Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>PCI-DSS Level 1 Encrypted</span>
            <span>Paystack &middot; Flutterwave &middot; Stripe Integrated</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
