"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

const IMAGES = {
  ambient: [
    "/images/hero/hero-meal.jpg",
    "/images/hero/hero-chef.jpg",
    "/images/chefs/chef-1.jpg",
  ],
  explore:
    "/images/drops/jollof-rice.jpg",
  chef:
    "/images/chefs/chef-2.jpg",
};

export type HeroHoverTarget = "idle" | "explore" | "chef";

function GlassCard({
  visible,
  children,
  className = "",
}: {
  visible: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`backdrop-blur-md bg-[#1A1A1A]/55 border border-white/25 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 shadow-xl transition-all duration-500 ease-out ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-3 pointer-events-none"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function HeroVisualShowcase({
  hoverTarget,
}: {
  hoverTarget: HeroHoverTarget;
}) {
  const [ambientIdx, setAmbientIdx] = useState(0);
  const [mobileCycle, setMobileCycle] = useState<"explore" | "chef">("explore");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAmbient = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setAmbientIdx((p) => (p + 1) % IMAGES.ambient.length);
    }, 5000);
  }, []);

  useEffect(() => {
    if (hoverTarget === "idle") {
      startAmbient();
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [hoverTarget, startAmbient]);

  // Mobile/tablet auto-cycle between Customer/Restaurant and Chef/Prep views
  useEffect(() => {
    const mobileTimer = setInterval(() => {
      setMobileCycle((prev) => (prev === "explore" ? "chef" : "explore"));
    }, 4500);
    return () => clearInterval(mobileTimer);
  }, []);

  const isExplore = hoverTarget === "explore";
  const isChef = hoverTarget === "chef";
  const isIdle = hoverTarget === "idle";

  return (
    <>
      {/* Desktop: Full-bleed right-side visual with horizontal cream-to-image gradient mask */}
      <div
        className="hidden lg:block absolute inset-y-0 right-0 w-[62%] overflow-hidden select-none pointer-events-none"
        aria-hidden="true"
      >
        {/* Ambient slideshow layers */}
        {IMAGES.ambient.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
              isIdle && ambientIdx === i
                ? "opacity-100 scale-100"
                : "opacity-0 scale-105"
            }`}
          />
        ))}

        {/* Explore Restaurants hover layer */}
        <img
          src={IMAGES.explore}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
            isExplore ? "opacity-100 scale-[1.04]" : "opacity-0 scale-100"
          }`}
        />

        {/* Join as Chef / Kitchen hover layer */}
        <img
          src={IMAGES.chef}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
            isChef ? "opacity-100 scale-[1.04]" : "opacity-0 scale-100"
          }`}
        />

        {/* Smooth horizontal gradient fade from card surface (#F1E9DF) into full image clarity */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(90deg, #F1E9DF 0%, rgba(241,233,223,0.92) 18%, rgba(241,233,223,0.45) 42%, rgba(241,233,223,0) 70%)",
          }}
        />
        {/* Subtle bottom vignette for glass card / dots legibility */}
        <div className="absolute inset-x-0 bottom-0 h-28 z-10 bg-gradient-to-t from-black/35 to-transparent" />

        {/* Floating Glass Cards */}
        <div className="absolute inset-0 z-20">
          <GlassCard
            visible={isExplore}
            className="absolute bottom-6 right-6 max-w-[270px]"
          >
            <p className="text-white text-sm font-bold leading-snug">
              45+ Verified Kitchens
            </p>
            <p className="text-white/85 text-xs mt-1">
              Avg 28 min delivery &bull; PIN-verified handoff
            </p>
            <div className="flex items-center gap-2 mt-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] text-white/95 font-semibold">
                Live customer discovery
              </span>
            </div>
          </GlassCard>

          <GlassCard
            visible={isChef}
            className="absolute bottom-6 right-6 max-w-[285px]"
          >
            <p className="text-white text-sm font-bold leading-snug">
              Independent Chefs &amp; Kitchens
            </p>
            <p className="text-white/85 text-xs mt-1">
              Instant menu &amp; live availability control
            </p>
            <div className="flex items-center gap-2 mt-2.5">
              <span className="w-2 h-2 rounded-full bg-[#E86F45] animate-pulse" />
              <span className="text-[11px] text-white/95 font-semibold">
                14% transparent commission
              </span>
            </div>
          </GlassCard>
        </div>

        {/* Understated ambient slide indicator dots */}
        <div
          className={`absolute bottom-5 right-6 z-20 flex items-center gap-1.5 transition-opacity duration-300 ${
            isIdle ? "opacity-100" : "opacity-0"
          }`}
        >
          {IMAGES.ambient.map((_, i) => (
            <span
              key={i}
              className={`block rounded-full transition-all duration-300 ${
                ambientIdx === i
                  ? "w-5 h-1.5 bg-white shadow-xs"
                  : "w-1.5 h-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Mobile / Tablet: Stacked gradient-faded visual auto-cycling Customer & Chef views */}
      <div
        className="lg:hidden relative w-full h-56 sm:h-64 overflow-hidden select-none mt-2"
        aria-hidden="true"
      >
        <img
          src={IMAGES.explore}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
            mobileCycle === "explore"
              ? "opacity-100 scale-[1.02]"
              : "opacity-0 scale-100"
          }`}
        />
        <img
          src={IMAGES.chef}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
            mobileCycle === "chef"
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

        <div className="absolute inset-0 z-20">
          <GlassCard
            visible={mobileCycle === "explore"}
            className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-[260px]"
          >
            <p className="text-white text-xs sm:text-sm font-bold leading-snug">
              45+ Verified Kitchens &bull; Avg 28 min delivery
            </p>
          </GlassCard>
          <GlassCard
            visible={mobileCycle === "chef"}
            className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-[275px]"
          >
            <p className="text-white text-xs sm:text-sm font-bold leading-snug">
              Independent Chefs &amp; Kitchens &bull; Live availability control
            </p>
          </GlassCard>
        </div>

        {/* Mobile cycle dots */}
        <div className="absolute top-3 right-4 z-20 flex items-center gap-1.5">
          {(["explore", "chef"] as const).map((mode) => (
            <span
              key={mode}
              className={`block rounded-full transition-all duration-300 ${
                mobileCycle === mode
                  ? "w-4 h-1.5 bg-[#E86F45]"
                  : "w-1.5 h-1.5 bg-[#292725]/30"
              }`}
            />
          ))}
        </div>
      </div>
    </>
  );
}
