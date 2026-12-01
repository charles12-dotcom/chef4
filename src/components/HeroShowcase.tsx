"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Clock,
  ShieldCheck,
  ArrowRight,
  Store,
  Flame,
  Bike,
  ChefHat,
} from "lucide-react";

type VisualState = "idle" | "restaurants" | "chefs";

interface Scene {
  id: string;
  src: string;
  alt: string;
  glassTitle?: string;
  glassSubtitle?: string;
}

const AMBIENT_SCENES: Scene[] = [
  {
    id: "ambient-1",
    src: "/images/hero/hero-meal.jpg",
    alt: "Flame-grilled signature platter",
  },
  {
    id: "ambient-2",
    src: "/images/hero/hero-chef.jpg",
    alt: "Smoked culinary skewers",
  },
  {
    id: "ambient-3",
    src: "/images/chefs/chef-1.jpg",
    alt: "Curated chef table spread",
  },
];

const FEATURED_SCENES: Record<"restaurants" | "chefs", Scene> = {
  restaurants: {
    id: "restaurants",
    src: "/images/drops/jollof-rice.jpg",
    alt: "Inviting restaurant dining table with gourmet plated dishes",
    glassTitle: "45+ Verified Kitchens",
    glassSubtitle: "Avg 28 min delivery",
  },
  chefs: {
    id: "chefs",
    src: "/images/chefs/chef-2.jpg",
    alt: "Chef wearing an apron chopping fresh ingredients on a prep slab",
    glassTitle: "Independent Chefs & Kitchens",
    glassSubtitle: "Instant menu & live availability control",
  },
};

export default function HeroShowcase() {
  const [hoverState, setHoverState] = useState<VisualState>("idle");
  const [ambientIndex, setAmbientIndex] = useState(0);
  const [mobileMode, setMobileMode] = useState<"restaurants" | "chefs">("restaurants");
  const ambientTimerRef = useRef<number | null>(null);

  // Desktop ambient auto-advancing slideshow when idle
  useEffect(() => {
    if (hoverState !== "idle") {
      if (ambientTimerRef.current) {
        window.clearInterval(ambientTimerRef.current);
        ambientTimerRef.current = null;
      }
      return;
    }
    ambientTimerRef.current = window.setInterval(() => {
      setAmbientIndex((prev) => (prev + 1) % AMBIENT_SCENES.length);
    }, 4500);

    return () => {
      if (ambientTimerRef.current) {
        window.clearInterval(ambientTimerRef.current);
      }
    };
  }, [hoverState]);

  // Mobile/tablet auto-cycle between Customer/Restaurant and Chef/Prep views
  useEffect(() => {
    const mobileTimer = window.setInterval(() => {
      setMobileMode((prev) => (prev === "restaurants" ? "chefs" : "restaurants"));
    }, 4500);
    return () => window.clearInterval(mobileTimer);
  }, []);

  const handleMouseEnter = useCallback((next: VisualState) => {
    setHoverState(next);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoverState("idle");
  }, []);

  const isIdle = hoverState === "idle";
  const isRestaurants = hoverState === "restaurants";
  const isChefs = hoverState === "chefs";

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[#E8E0D5] bg-[#F1E9DF] shadow-xs"
      onMouseLeave={handleMouseLeave}
    >
      {/* Desktop full-bleed right-side background visual layer */}
      <div
        className="hidden lg:block absolute inset-y-0 right-0 w-[62%] overflow-hidden select-none pointer-events-none"
        aria-hidden="true"
      >
        {/* Ambient idle slideshow layers */}
        {AMBIENT_SCENES.map((scene, idx) => (
          <img
            key={scene.id}
            src={scene.src}
            alt={scene.alt}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
              isIdle && ambientIndex === idx
                ? "opacity-100 scale-100"
                : "opacity-0 scale-105"
            }`}
          />
        ))}

        {/* Hover: Explore Restaurants */}
        <img
          src={FEATURED_SCENES.restaurants.src}
          alt={FEATURED_SCENES.restaurants.alt}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
            isRestaurants ? "opacity-100 scale-[1.04]" : "opacity-0 scale-100"
          }`}
        />

        {/* Hover: Join as Chef / Kitchen */}
        <img
          src={FEATURED_SCENES.chefs.src}
          alt={FEATURED_SCENES.chefs.alt}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
            isChefs ? "opacity-100 scale-[1.04]" : "opacity-0 scale-100"
          }`}
        />

        {/* Horizontal gradient fade from warm-cream card surface (#F1E9DF) to full image clarity */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(90deg, #F1E9DF 0%, rgba(241,233,223,0.92) 18%, rgba(241,233,223,0.45) 42%, rgba(241,233,223,0) 70%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-28 z-10 bg-gradient-to-t from-black/30 to-transparent" />

        {/* Floating glass card: Explore Restaurants */}
        <div
          className={`absolute bottom-6 right-6 z-20 w-72 rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md p-4 shadow-lg transition-all duration-500 ease-out ${
            isRestaurants
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-3 pointer-events-none"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center bg-[#E86F45]/15 text-[#E86F45] border border-[#E86F45]/25">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#1A1A1A] leading-tight">
                {FEATURED_SCENES.restaurants.glassTitle}
              </div>
              <div className="text-xs text-[#57534E] mt-0.5 leading-snug">
                {FEATURED_SCENES.restaurants.glassSubtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Floating glass card: Join as Chef / Kitchen */}
        <div
          className={`absolute bottom-6 right-6 z-20 w-80 rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md p-4 shadow-lg transition-all duration-500 ease-out ${
            isChefs
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-3 pointer-events-none"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center bg-[#293D32]/15 text-[#293D32] border border-[#293D32]/25">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#1A1A1A] leading-tight">
                {FEATURED_SCENES.chefs.glassTitle}
              </div>
              <div className="text-xs text-[#57534E] mt-0.5 leading-snug">
                {FEATURED_SCENES.chefs.glassSubtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Idle state: understated slide indicator dots in bottom-right */}
        <div
          className={`absolute bottom-5 right-6 z-20 flex items-center gap-1.5 transition-opacity duration-300 ${
            isIdle ? "opacity-100" : "opacity-0"
          }`}
        >
          {AMBIENT_SCENES.map((scene, idx) => (
            <span
              key={scene.id}
              className={`block rounded-full transition-all duration-300 ${
                idx === ambientIndex
                  ? "w-5 h-1.5 bg-white shadow-xs"
                  : "w-1.5 h-1.5 bg-white/55"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Left column: anchored typography & CTAs (~50% on desktop) */}
      <div className="relative z-20 lg:w-[52%] p-6 sm:p-10 flex flex-col justify-center lg:min-h-[460px]">
        <div className="inline-flex items-center gap-2 bg-white border border-[#E8E0D5] px-3.5 py-1.5 rounded-full text-xs font-bold text-[#293D32] mb-4 shadow-2xs w-fit">
          <Sparkles className="w-3.5 h-3.5 text-[#E86F45]" />
          <span>Premium Chef &amp; Local Food Commerce</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#292725] leading-tight">
          Find your flame.{" "}
          <span className="text-[#E86F45] italic">Delivered fresh.</span>
        </h1>

        <p className="mt-3 text-sm sm:text-base text-[#77736D] leading-relaxed max-w-lg">
          Discover verified flame-grilled kitchens, master independent chefs, artisan bakeries, and organic provisions with transparent pricing and guaranteed accuracy.
        </p>

        {/* High-Contrast Hover-Reactive CTA Buttons */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/search"
            onMouseEnter={() => handleMouseEnter("restaurants")}
          >
            <Button
              variant="coral"
              size="lg"
              className="rounded-2xl font-bold text-white shadow-md hover:shadow-lg hover:scale-[1.01] transition-all"
            >
              Explore Restaurants
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link
            href="/merchant/onboarding"
            onMouseEnter={() => handleMouseEnter("chefs")}
          >
            <Button
              variant="outline"
              size="lg"
              className="rounded-2xl font-bold border-2 border-[#E8E0D5] bg-white text-[#292725] hover:border-[#E86F45] hover:bg-[#FFF9F0] transition-all"
            >
              <Store className="w-4 h-4 text-[#E86F45] mr-1.5" />
              Join as Chef / Kitchen
            </Button>
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="mt-8 pt-5 border-t border-[#E8E0D5] flex flex-wrap items-center gap-5 text-xs text-[#77736D] font-medium">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#293D32]" />
            <span>100% Verified Kitchens</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#E86F45]" />
            <span>28 min avg delivery</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bike className="w-4 h-4 text-[#293D32]" />
            <span>Fair Courier Handoff PIN</span>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet: stacked gradient-faded visual auto-cycling Customer & Chef views */}
      <div
        className="lg:hidden relative w-full h-56 sm:h-64 overflow-hidden select-none"
        aria-hidden="true"
      >
        <img
          src={FEATURED_SCENES.restaurants.src}
          alt={FEATURED_SCENES.restaurants.alt}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
            mobileMode === "restaurants"
              ? "opacity-100 scale-[1.02]"
              : "opacity-0 scale-100"
          }`}
        />
        <img
          src={FEATURED_SCENES.chefs.src}
          alt={FEATURED_SCENES.chefs.alt}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
            mobileMode === "chefs"
              ? "opacity-100 scale-[1.02]"
              : "opacity-0 scale-100"
          }`}
        />

        {/* Top-to-bottom gradient fade from hero surface (#F1E9DF) */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(180deg, #F1E9DF 0%, rgba(241,233,223,0.45) 35%, rgba(0,0,0,0.35) 100%)",
          }}
        />

        {/* Mobile/Tablet Floating Glass Card */}
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:w-72 z-20 rounded-xl border border-white/40 bg-white/85 backdrop-blur-md p-3.5 shadow-md">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                mobileMode === "restaurants"
                  ? "bg-[#E86F45]/15 text-[#E86F45]"
                  : "bg-[#293D32]/15 text-[#293D32]"
              }`}
            >
              {mobileMode === "restaurants" ? (
                <Flame className="w-4 h-4" />
              ) : (
                <ChefHat className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-[#1A1A1A] leading-tight">
                {FEATURED_SCENES[mobileMode].glassTitle}
              </div>
              <div className="text-[11px] sm:text-xs text-[#57534E] leading-snug">
                {FEATURED_SCENES[mobileMode].glassSubtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet cycle indicator dots */}
        <div className="absolute top-3 right-4 z-20 flex items-center gap-1.5">
          {(["restaurants", "chefs"] as const).map((mode) => (
            <span
              key={mode}
              className={`block rounded-full transition-all duration-300 ${
                mobileMode === mode
                  ? "w-4 h-1.5 bg-[#E86F45]"
                  : "w-1.5 h-1.5 bg-[#292725]/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}