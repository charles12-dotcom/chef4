"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Clock, 
  Star, 
  ArrowRight, 
  Crown, 
  Heart, 
  Store, 
  CheckCircle2, 
  Flame,
  ChefHat
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/CHEF4-store";
import { addCartItem } from "@/lib/cart-store";

interface SlideItem {
  id: string;
  type: "customer_dish" | "chef_onboarding";
  badge: string;
  badgeIcon: "crown" | "sparkles" | "chef";
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  prepTime?: string;
  rating?: number;
  price?: number;
  merchantName?: string;
  merchantSlug?: string;
  ctaText: string;
  ctaHref: string;
  isQuickAdd?: boolean;
}

const slides: SlideItem[] = [
  {
    id: "slide-1",
    type: "customer_dish",
    badge: "Chef's Signature Selection",
    badgeIcon: "crown",
    title: "Signature Mixed Grill Platter",
    subtitle: "Ember Wood-Fired Kitchen",
    description: "Tender grilled lamb kofta, prime beef kebabs, and citrus-herb chicken skewers served with warm garlic flatbread and artisan dips.",
    imageUrl: "/images/drops/suya.jpg",
    prepTime: "25 min prep",
    rating: 4.9,
    price: 18500,
    merchantName: "Ember Grill",
    merchantSlug: "terra-lagos",
    ctaText: "Order Now",
    ctaHref: "/merchant/terra-lagos",
    isQuickAdd: true,
  },
  {
    id: "slide-2",
    type: "customer_dish",
    badge: "Artisan Gourmet Drop",
    badgeIcon: "sparkles",
    title: "Slow-Smoked Brisket & Suya Glaze",
    subtitle: "Chef Adesuwa • Fire & Craft",
    description: "14-hour smoked Angus beef brisket infused with northern spice rub, charred scallions, and pickled plantain relish.",
    imageUrl: "/images/drops/african-cuisine.jpg",
    prepTime: "30 min prep",
    rating: 5.0,
    price: 24000,
    merchantName: "Adesuwa Fire & Spice",
    merchantSlug: "adesuwa-fire",
    ctaText: "Taste Chef Special",
    ctaHref: "/merchant/adesuwa-fire",
    isQuickAdd: true,
  },
  {
    id: "slide-3",
    type: "chef_onboarding",
    badge: "For Chefs & Artisan Kitchens",
    badgeIcon: "chef",
    title: "Cook What You Love. We Deliver the Rest.",
    subtitle: "Join CHEF4 Chef & Merchant Network",
    description: "Showcase your menu to thousands of food lovers. Transparent 14% commission, instant courier dispatch with 6-digit PIN verification, and automated payouts.",
    imageUrl: "/images/chefs/chef-2.jpg",
    ctaText: "Launch Your Kitchen on CHEF4",
    ctaHref: "/merchant/onboarding",
    isQuickAdd: false,
  },
];

export function FoodShowcaseSlider() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = () => {
    setCurrentIdx((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (!isPaused) {
      autoPlayRef.current = setInterval(nextSlide, 6500);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isPaused, currentIdx]);

  const current = slides[currentIdx];

  const handleQuickAdd = (slide: SlideItem) => {
    if (!slide.price || !slide.merchantName || !slide.merchantSlug) return;
    addCartItem({
      merchantId: slide.merchantSlug,
      merchantName: slide.merchantName,
      merchantSlug: slide.merchantSlug,
      merchantAddress: "Victoria Island, Lagos",
      productId: slide.id,
      name: slide.title,
      unitPrice: slide.price,
      imageUrl: slide.imageUrl,
      modifiers: [],
    });
    setToastMessage(`${slide.title} added to your cart!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div 
      className="relative w-full overflow-hidden rounded-3xl border border-[#E8E0D5] bg-white shadow-sm"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Toast Alert */}
      {toastMessage && (
        <div className="absolute top-4 right-4 z-30 bg-[#293D32] text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#E86F45]" />
          <span>{toastMessage}</span>
          <Link href="/cart" className="text-[#E86F45] underline ml-1">
            View
          </Link>
        </div>
      )}

      {/* Main Slide Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] sm:min-h-[420px]">
        {/* Left Column: Information & CTAs */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between z-10 bg-white">
          <div>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#FFF9F0] border border-[#E8E0D5] px-3.5 py-1.5 rounded-full text-xs font-bold text-[#293D32] mb-4 shadow-xs">
              {current.badgeIcon === "crown" && <Crown className="w-4 h-4 text-[#E86F45]" />}
              {current.badgeIcon === "sparkles" && <Sparkles className="w-4 h-4 text-[#E86F45]" />}
              {current.badgeIcon === "chef" && <ChefHat className="w-4 h-4 text-[#E86F45]" />}
              <span>{current.badge}</span>
            </div>

            {/* Merchant / Kitchen Subtitle */}
            <p className="text-xs sm:text-sm font-semibold text-[#E86F45] tracking-wide uppercase">
              {current.subtitle}
            </p>

            {/* Title */}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#292725] tracking-tight mt-1 leading-tight">
              {current.title}
            </h2>

            {/* Description */}
            <p className="mt-3 text-xs sm:text-sm text-[#77736D] leading-relaxed max-w-xl">
              {current.description}
            </p>

            {/* Metrics pills if dish */}
            {current.type === "customer_dish" && (
              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
                {current.prepTime && (
                  <span className="inline-flex items-center gap-1.5 bg-[#FFF9F0] text-[#292725] border border-[#E8E0D5] px-3 py-1.5 rounded-xl font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#E86F45]" />
                    {current.prepTime}
                  </span>
                )}
                {current.rating && (
                  <span className="inline-flex items-center gap-1.5 bg-[#FFF9F0] text-[#292725] border border-[#E8E0D5] px-3 py-1.5 rounded-xl font-bold">
                    <Star className="w-3.5 h-3.5 fill-[#E86F45] text-[#E86F45]" />
                    {current.rating} Rating
                  </span>
                )}
                {current.price && (
                  <span className="text-xl font-extrabold text-[#292725] ml-2">
                    {formatCurrency(current.price)}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons & Indicator Dots */}
          <div className="mt-8 pt-4 border-t border-[#E8E0D5]/70 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {current.isQuickAdd ? (
                <>
                  <Button 
                    variant="coral" 
                    size="lg" 
                    onClick={() => handleQuickAdd(current)}
                    className="rounded-2xl text-sm font-bold shadow-sm"
                  >
                    Quick Add to Cart
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>

                  <Link href={current.ctaHref}>
                    <Button variant="outline" size="lg" className="rounded-2xl text-sm font-semibold">
                      View Menu
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href={current.ctaHref}>
                    <Button variant="coral" size="lg" className="rounded-2xl text-sm font-bold shadow-sm">
                      {current.ctaText}
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>

                  <Link href="/merchant">
                    <Button variant="outline" size="lg" className="rounded-2xl text-sm font-semibold">
                      Explore Chef Portal
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Slide Navigation Dots & Arrows */}
            <div className="flex items-center gap-2">
              <button
                onClick={prevSlide}
                className="w-9 h-9 rounded-xl border border-[#E8E0D5] bg-white hover:bg-[#FFF9F0] text-[#292725] flex items-center justify-center transition-colors cursor-pointer shadow-xs active:scale-95"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 px-2">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      currentIdx === idx ? "w-6 bg-[#E86F45]" : "w-2 bg-[#E8E0D5] hover:bg-[#77736D]"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={nextSlide}
                className="w-9 h-9 rounded-xl border border-[#E8E0D5] bg-white hover:bg-[#FFF9F0] text-[#292725] flex items-center justify-center transition-colors cursor-pointer shadow-xs active:scale-95"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: High Quality Photography */}
        <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] lg:min-h-full bg-[#F1E9DF] overflow-hidden">
          <img
            src={current.imageUrl}
            alt={current.title}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent lg:hidden" />
          
          {/* Highlight pill in corner */}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-white/60 shadow-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold text-[#292725]">Live on CHEF4</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FoodShowcaseSlider;
