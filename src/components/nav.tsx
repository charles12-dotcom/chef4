"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  Search, 
  ShoppingBag, 
  Store, 
  Bike, 
  ShieldCheck, 
  Sparkles,
  ChevronDown,
  User,
  Clock,
  CheckCircle2
} from "lucide-react";
import { activeServiceZones, formatCurrency } from "@/lib/CHEF4-store";
import { cartCount as readCartCount, readCart } from "@/lib/cart-store";

interface NavProps {
  cartCount?: number;
}

export function Nav({ cartCount = 0 }: NavProps) {
  const pathname = usePathname();
  const [selectedZone, setSelectedZone] = useState(activeServiceZones[0]);
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [showPortalMenu, setShowPortalMenu] = useState(false);
  const [liveCartCount, setLiveCartCount] = useState(cartCount);

  useEffect(() => {
    setLiveCartCount(readCartCount(readCart()));
  }, []);

  useEffect(() => {
    const refreshCart = () => setLiveCartCount(readCartCount(readCart()));
    refreshCart();
    window.addEventListener("chef4-cart-updated", refreshCart);
    window.addEventListener("storage", refreshCart);
    return () => {
      window.removeEventListener("chef4-cart-updated", refreshCart);
      window.removeEventListener("storage", refreshCart);
    };
  }, []);

  const displayedCartCount = liveCartCount;

  return (
    <>
      {/* Top Banner - Global Announcement & Portal Switcher */}
      <div className="bg-[#293D32] text-[#FFF9F0] text-xs py-1.5 px-3 sm:px-4 font-normal border-b border-[#293D32]/20">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 bg-[#FFF9F0]/15 px-2 py-0.5 rounded-full text-[11px] font-semibold text-[#FFF9F0]">
              <Sparkles className="w-3 h-3 text-[#E86F45]" />
              CHEF4 Plus
            </span>
            <span className="hidden sm:inline text-[#FFF9F0]/90 text-[12px]">
              Zero delivery fees on orders over ₦10,000 &middot; 100% Verified Kitchens
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs font-medium">
            <div className="relative">
              <button 
                onClick={() => setShowPortalMenu(!showPortalMenu)}
                className="flex items-center gap-1 text-[#FFF9F0]/90 hover:text-[#E86F45] transition-colors py-0.5 cursor-pointer"
              >
                <span>Switch Portal</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {showPortalMenu && (
                <div 
                  className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E8E0D5] py-2 z-50 text-[#292725] animate-in fade-in duration-150"
                  onMouseLeave={() => setShowPortalMenu(false)}
                >
                  <div className="px-3.5 py-1.5 text-[10px] font-bold text-[#77736D] uppercase tracking-wider">
                    CHEF4 Portals
                  </div>
                  <Link 
                    href="/" 
                    className="flex items-center gap-3 px-3.5 py-2.5 text-sm hover:bg-[#FFF9F0] transition-colors"
                    onClick={() => setShowPortalMenu(false)}
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#E86F45]/15 text-[#E86F45] flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-[#292725]">Customer Marketplace</div>
                      <div className="text-[11px] text-[#77736D]">Discover food &amp; commerce</div>
                    </div>
                  </Link>
                  <Link 
                    href="/merchant" 
                    className="flex items-center gap-3 px-3.5 py-2.5 text-sm hover:bg-[#FFF9F0] transition-colors"
                    onClick={() => setShowPortalMenu(false)}
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#293D32]/15 text-[#293D32] flex items-center justify-center shrink-0">
                      <Store className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-[#292725]">Chef &amp; Merchant Portal</div>
                      <div className="text-[11px] text-[#77736D]">Available now &amp; orders</div>
                    </div>
                  </Link>
                  <Link 
                    href="/courier" 
                    className="flex items-center gap-3 px-3.5 py-2.5 text-sm hover:bg-[#FFF9F0] transition-colors"
                    onClick={() => setShowPortalMenu(false)}
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#E86F45]/15 text-[#E86F45] flex items-center justify-center shrink-0">
                      <Bike className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-[#292725]">Courier Dispatch</div>
                      <div className="text-[11px] text-[#77736D]">Live deliveries &amp; PIN handoff</div>
                    </div>
                  </Link>
                  <Link 
                    href="/admin" 
                    className="flex items-center gap-3 px-3.5 py-2.5 text-sm hover:bg-[#FFF9F0] transition-colors border-t border-[#E8E0D5]/60 mt-1"
                    onClick={() => setShowPortalMenu(false)}
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#293D32]/15 text-[#293D32] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-[#292725]">Operations &amp; Admin</div>
                      <div className="text-[11px] text-[#77736D]">Verification &amp; ledger</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link href="/orders" className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#E86F45] transition-colors text-white/90">
              <Clock className="w-3.5 h-3.5 text-[#E86F45]" />
              <span>Track Orders</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E8E0D5]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & City Location Selector */}
          <div className="flex items-center gap-3 sm:gap-6 shrink-0">
            <Link href="/" className="hover:opacity-95 transition-opacity flex items-center">
              <Logo size={36} />
            </Link>

            {/* Location Pill */}
            <button
              onClick={() => setIsZoneModalOpen(true)}
              className="hidden lg:flex items-center gap-2 bg-[#FFF9F0] hover:bg-[#F1E9DF] border border-[#E8E0D5] px-3 py-1.5 rounded-xl text-left transition-colors cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-lg bg-[#E86F45]/10 flex items-center justify-center text-[#E86F45]">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <div className="text-[10px] font-medium text-[#77736D] flex items-center gap-1">
                  Deliver to
                  <ChevronDown className="w-2.5 h-2.5 group-hover:translate-y-0.5 transition-transform" />
                </div>
                <div className="text-xs font-bold text-[#292725]">
                  {selectedZone.name}
                </div>
              </div>
            </button>
          </div>

          {/* Search Bar - Natural Language Capable */}
          <div className="flex-1 max-w-xl mx-2 hidden sm:block">
            <Link href="/search" className="block w-full">
              <div className="relative flex items-center w-full bg-[#FFF9F0] border border-[#E8E0D5] hover:border-[#E86F45]/60 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[#77736D] transition-all shadow-xs group">
                <Search className="w-4 h-4 text-[#77736D] group-hover:text-[#E86F45] transition-colors mr-2.5 shrink-0" />
                <span className="truncate">
                  Search signature grills, artisan chefs, bakeries, or cravings...
                </span>
                <span className="ml-auto hidden xl:inline-block text-[10px] font-mono bg-white border border-[#E8E0D5] px-1.5 py-0.5 rounded text-[#77736D]">
                  ⌘K
                </span>
              </div>
            </Link>
          </div>

          {/* Action Navigation */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link 
              href="/search" 
              className="sm:hidden p-2 text-[#292725] hover:text-[#E86F45] hover:bg-[#FFF9F0] rounded-lg transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </Link>

            <Link href="/orders" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm" className="text-[#292725] hover:text-[#E86F45] font-medium text-xs sm:text-sm">
                Orders
              </Button>
            </Link>

            {/* Cart Trigger */}
            <Link href="/cart">
              <button 
                className="relative flex items-center gap-2 bg-[#E86F45] hover:bg-[#D75F36] text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                aria-label={`Cart with ${displayedCartCount} items`}
              >
                <ShoppingBag className="w-4 h-4 text-white" />
                <span className="hidden sm:inline">Cart</span>
                {displayedCartCount > 0 && (
                  <span className="bg-white text-[#E86F45] text-xs font-bold px-2 py-0.2 rounded-full shadow-xs">
                    {displayedCartCount}
                  </span>
                )}
              </button>
            </Link>

            {/* User Profile / Status */}
            <Link href="/profile" className="flex items-center pl-1" aria-label="Profile">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F1E9DF] border-2 border-[#E8E0D5] hover:border-[#E86F45] flex items-center justify-center text-[#292725] font-bold text-xs sm:text-sm transition-colors">
                TB
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Global Location Switcher Modal */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E8E0D5] animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8E0D5]">
              <div>
                <h3 className="font-bold text-lg text-[#293D32]">Choose Delivery Zone</h3>
                <p className="text-xs text-[#77736D]">
                  CHEF4 serves verified regional service hubs internationally
                </p>
              </div>
              <button 
                onClick={() => setIsZoneModalOpen(false)}
                className="text-[#77736D] hover:text-[#292725] text-2xl font-bold p-1 cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {activeServiceZones.map((zone) => (
                <div
                  key={zone.id}
                  onClick={() => {
                    setSelectedZone(zone);
                    setIsZoneModalOpen(false);
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    selectedZone.id === zone.id
                      ? "border-[#E86F45] bg-[#FFF9F0] shadow-xs"
                      : "border-[#E8E0D5] hover:border-[#293D32]/40 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-sm text-[#292725]">
                      {zone.name}
                    </div>
                    {selectedZone.id === zone.id && (
                      <CheckCircle2 className="w-4 h-4 text-[#E86F45]" />
                    )}
                  </div>
                  <div className="text-xs text-[#77736D] mt-1 flex items-center gap-3">
                    <span>{zone.city}, {zone.country}</span>
                    <span>&middot;</span>
                    <span>Currency: {zone.currency} ({zone.currencySymbol})</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#E8E0D5] flex justify-end">
              <Button variant="coral" onClick={() => setIsZoneModalOpen(false)}>
                Confirm Location
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Nav;
