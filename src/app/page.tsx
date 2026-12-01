"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/nav";
import HeroShowcase from "@/components/HeroShowcase";
import Footer from "@/components/footer";
import FoodShowcaseSlider from "@/components/FoodShowcaseSlider";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import {
  CHEF4Store,
  MerchantCategory,
  Merchant,
  formatCurrency,
  ProductItem,
} from "@/lib/CHEF4-store";
import {
  Sparkles,
  Star,
  Clock,
  ChevronRight,
  ShieldCheck,
  ArrowRight,
  Flame,
  Plus,
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  Grid,
  Utensils,
  User,
  Wheat,
  ShoppingCart,
  Gift,
  MapPin,
  TrendingUp,
  Heart,
  Crown
} from "lucide-react";
import { addCartItem } from "@/lib/cart-store";

const categoryFilters: { id: string; label: string; icon: React.ReactNode }[] = [
  { id: "all", label: "All Items", icon: <Grid className="w-4 h-4" /> },
  { id: "restaurant", label: "Grills & Dining", icon: <Utensils className="w-4 h-4" /> },
  { id: "chef", label: "Independent Chefs", icon: <User className="w-4 h-4" /> },
  { id: "bakery", label: "Artisan Bakeries", icon: <Wheat className="w-4 h-4" /> },
  { id: "grocery", label: "Fresh Groceries", icon: <ShoppingCart className="w-4 h-4" /> },
  { id: "gifts", label: "Specialty & Gifts", icon: <Gift className="w-4 h-4" /> },
];

export default function CustomerHomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [addedItemNotification, setAddedItemNotification] = useState<string | null>(null);

  const merchants = CHEF4Store.getMerchants(selectedCategory === "all" ? undefined : selectedCategory);
  // Only show demo active-order banner outside production until backed by user's live API orders
  const activeOrder =
    process.env.NODE_ENV !== "production" ? CHEF4Store.getOrderById("ord-live-101") : undefined;

  const allDishes = CHEF4Store.getMerchants().flatMap((m) =>
    m.menuItems.map((item) => ({ ...item, merchantName: m.name, merchantSlug: m.slug, merchantRating: m.rating }))
  );

  const handleQuickAdd = (dish: ProductItem & { merchantName: string; merchantSlug: string }) => {
    const merchant = CHEF4Store.getMerchantBySlug(dish.merchantSlug);
    addCartItem({
      merchantId: merchant?.id ?? "unknown-merchant",
      merchantName: dish.merchantName,
      merchantSlug: dish.merchantSlug,
      merchantAddress: merchant?.address ?? "Address pending",
      productId: dish.id,
      name: dish.name,
      unitPrice: dish.price,
      imageUrl: dish.imageUrl,
      modifiers: [],
    });
    setAddedItemNotification(`${dish.name} added to cart`);
    setTimeout(() => setAddedItemNotification(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans pb-24 md:pb-0">
      <Nav cartCount={0} />

      {/* Cart Toast Notification */}
      {addedItemNotification && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-[#293D32] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#E86F45]/40 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-[#E86F45]" />
          <span className="text-sm font-semibold">{addedItemNotification}</span>
          <Link href="/cart">
            <span className="text-xs font-bold text-[#E86F45] underline ml-2 hover:text-white transition-colors">
              View Cart &rarr;
            </span>
          </Link>
        </div>
      )}

      {/* Active Order Banner - High Contrast Legible & Interactive */}
      {activeOrder && activeOrder.status !== "delivered" && (
        <div className="bg-[#FFF1EB] border-b border-[#E86F45]/30 py-3 px-4 shadow-2xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E86F45] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E86F45]"></span>
              </span>
              <span className="font-bold text-[#292725]">Active Live Delivery:</span>
              <span className="text-[#77736D]">
                Order {activeOrder.orderNumber} from <strong className="text-[#292725]">{activeOrder.merchantName}</strong> is{" "}
                <span className="inline-block bg-[#E86F45]/15 text-[#E86F45] font-bold px-2 py-0.5 rounded capitalize">
                  {activeOrder.status.replace(/_/g, " ")}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-white border-2 border-[#E8E0D5] px-3 py-1 rounded-xl text-xs font-bold text-[#292725] shadow-2xs">
                <span className="text-[#77736D] font-medium">Handoff PIN:</span>
                <span className="font-mono text-sm tracking-wider text-[#293D32]">{activeOrder.deliveryPin}</span>
              </div>
              <Link href={`/track/${activeOrder.orderNumber}`}>
                <Button 
                  variant="coral" 
                  size="sm" 
                  className="rounded-xl px-4 py-1.5 text-xs font-bold shadow-xs hover:shadow-md"
                >
                  Track Live
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Hero Showcase: Hover-Reactive Visual with Left-Aligned Typography */}
        <section className="px-4 sm:px-6 max-w-7xl mx-auto pt-6 pb-6">
          <HeroShowcase />
        </section>

        {/* Feature 3: First-Visit Food Showcase Slideshow (Customers & Chefs) */}
        <section className="px-4 sm:px-6 max-w-7xl mx-auto mb-10">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#E86F45] uppercase tracking-wider">
                <Crown className="w-3.5 h-3.5" />
                Featured Spotlight
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#292725] tracking-tight">
                Signature Dishes &amp; Chef Network
              </h2>
            </div>
            <Link href="/search" className="text-xs font-bold text-[#E86F45] hover:underline flex items-center gap-1">
              Explore All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <FoodShowcaseSlider />
        </section>

        {/* Category Navigation Pills */}
        <section className="px-4 sm:px-6 max-w-7xl mx-auto mb-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-[#292725] tracking-tight">Browse Categories</h2>
            <Link href="/search" className="text-xs font-bold text-[#E86F45] hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
            {categoryFilters.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer shadow-2xs ${
                    active
                      ? "bg-[#E86F45] text-white shadow-sm scale-[1.02]"
                      : "bg-white text-[#292725] border border-[#E8E0D5] hover:bg-[#F1E9DF]"
                  }`}
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured Kitchens & Restaurants */}
        <section className="px-4 sm:px-6 max-w-7xl mx-auto mb-12">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#292725] tracking-tight">Featured Kitchens &amp; Artisans</h2>
              <p className="text-xs text-[#77736D] mt-0.5">Verified culinary masters, grillhouses and bakeries in Lagos</p>
            </div>
            <Link href="/search" className="hidden sm:flex text-xs font-bold text-[#E86F45] hover:underline items-center gap-1">
              View all ({merchants.length}) <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {merchants.map((merchant) => (
              <Link
                key={merchant.id}
                href={`/merchant/${merchant.slug}`}
                className="bg-white rounded-3xl overflow-hidden border border-[#E8E0D5] hover:border-[#E86F45] hover:shadow-md transition-all group"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[#F1E9DF]">
                  <Image
                    src={merchant.coverImage}
                    alt={merchant.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="bg-white/95 text-[#293D32] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#293D32]" />
                      CHEF4 Verified
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-semibold">
                    <span className="flex items-center gap-1 bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3 text-[#E86F45]" />
                      {merchant.averagePrepMinutes} min prep
                    </span>
                    <span className="flex items-center gap-1 bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-full">
                      <Star className="w-3.5 h-3.5 text-[#E86F45] fill-[#E86F45]" />
                      {merchant.rating} ({merchant.reviewCount})
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-lg text-[#292725] group-hover:text-[#E86F45] transition-colors">
                        {merchant.name}
                      </h3>
                      <p className="text-xs text-[#77736D] mt-1 line-clamp-2 leading-relaxed">{merchant.description}</p>
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-[#293D32] mt-3 flex items-center gap-1.5">
                    <span>{merchant.cuisineOrType}</span>
                    <span className="text-[#E8E0D5]">&bull;</span>
                    <span>{merchant.address.split(",")[1]?.trim() || merchant.city}</span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E8E0D5] flex items-center justify-between">
                    <span className="text-xs text-[#77736D] font-medium">{merchant.menuItems.length} curated dishes</span>
                    <span className="text-xs font-bold text-[#E86F45] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      View Menu <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular Trending Dishes Grid */}
        <section className="bg-white border-y border-[#E8E0D5] py-12 px-4 sm:px-6 mb-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#E86F45] uppercase tracking-wider mb-1">
                  <Flame className="w-4 h-4 fill-[#E86F45]" />
                  Trending Signature Dishes
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#292725] tracking-tight">Most Ordered This Week</h2>
              </div>
              <Link href="/search" className="text-xs font-bold text-[#E86F45] hover:underline flex items-center gap-1">
                Explore All Dishes <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {allDishes.slice(0, 4).map((dish) => (
                <div
                  key={dish.id}
                  className="bg-[#FFF9F0] rounded-2xl overflow-hidden border border-[#E8E0D5] hover:border-[#E86F45] flex flex-col shadow-2xs hover:shadow-sm transition-all group"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-[#F1E9DF]">
                    <Image
                      src={dish.imageUrl}
                      alt={dish.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {dish.dietaryTags.length > 0 && (
                      <span className="absolute top-2.5 left-2.5 bg-[#293D32] text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                        {dish.dietaryTags[0]}
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <Link href={`/merchant/${dish.merchantSlug}`} className="text-[11px] font-bold text-[#77736D] hover:text-[#E86F45] uppercase tracking-wider">
                        {dish.merchantName}
                      </Link>
                      <h4 className="font-bold text-sm text-[#292725] mt-1 line-clamp-1">{dish.name}</h4>
                      <p className="text-xs text-[#77736D] mt-1 line-clamp-2 leading-relaxed">{dish.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E8E0D5] flex items-center justify-between">
                      <span className="font-extrabold text-[#292725] text-base">{formatCurrency(dish.price)}</span>
                      <Button
                        variant="coral"
                        size="sm"
                        onClick={() => handleQuickAdd(dish)}
                        className="rounded-xl px-3 py-1.5 text-xs font-bold shadow-xs active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Quick Add
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CHEF4 Plus Banner */}
        <section className="px-4 sm:px-6 max-w-7xl mx-auto mb-14">
          <div className="bg-[#293D32] text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-md">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-[#FFF9F0] text-xs font-bold px-3.5 py-1 rounded-full mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#E86F45]" />
                CHEF4 Plus VIP
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                Zero delivery fees on all verified orders
              </h2>
              <p className="mt-2 text-sm text-white/80 leading-relaxed">
                Save on every artisan meal. Enjoy priority kitchen queueing, guaranteed dispatch, and member-only chef drops.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/plus">
                  <Button variant="coral" size="lg" className="rounded-2xl font-bold shadow-md">
                    Start 30-Day Free Trial
                  </Button>
                </Link>
                <span className="text-xs text-white/70">Cancel anytime &middot; ₦3,500/month thereafter</span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl w-full max-w-sm">
              <h4 className="font-bold text-sm text-white mb-3">Plus Membership Perks</h4>
              <ul className="space-y-2.5 text-xs text-white/90">
                {[
                  "Free delivery over ₦10,000",
                  "15% off signature chef menus",
                  "Fast-track courier dispatch",
                  "Instant refund protection guarantee"
                ].map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#E86F45] shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
