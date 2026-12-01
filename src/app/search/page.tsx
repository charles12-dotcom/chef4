"use client";

import React, { useState, useMemo, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import { CHEF4Store, formatCurrency, ProductItem, Merchant } from "@/lib/CHEF4-store";
import { addCartItem } from "@/lib/cart-store";
import { 
  Search, 
  Filter, 
  Star, 
  Clock, 
  ShieldCheck, 
  Sparkles, 
  SlidersHorizontal, 
  Plus, 
  Check, 
  ChevronRight,
  ArrowRight,
  X
} from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(35000);
  const [minRating, setMinRating] = useState<number>(0);
  const [aiParsedHint, setAiParsedHint] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const handleNaturalLanguageSearch = useCallback((text: string) => {
    setQuery(text);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      try {
        fetch("/api/ai/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: text }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data?.hints?.length) {
              setAiParsedHint(data.hints.join(" · "));
            } else {
              setAiParsedHint(null);
            }
          })
          .catch(() => {
            setAiParsedHint(null);
          });
      } catch {
        setAiParsedHint(null);
      }
    }, 300);
  }, []);

  const clearSearch = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setQuery("");
    setAiParsedHint(null);
  }, []);

  const toggleDietary = (tag: string) => {
    setSelectedDietary((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const merchants = CHEF4Store.getMerchants();

  // Filter items and merchants
  const filteredMerchants = useMemo(() => {
    return merchants.filter((m) => {
      if (selectedCategory !== "all" && m.category !== selectedCategory) return false;
      if (minRating > 0 && m.rating < minRating) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const matchesName = m.name.toLowerCase().includes(q);
        const matchesCuisine = m.cuisineOrType.toLowerCase().includes(q);
        const matchesDishes = m.menuItems.some((d) => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
        if (!matchesName && !matchesCuisine && !matchesDishes) return false;
      }
      return true;
    });
  }, [merchants, selectedCategory, minRating, query]);

  const allDishes = useMemo(() => {
    return merchants.flatMap((m) =>
      m.menuItems.map((item) => ({
        ...item,
        merchantName: m.name,
        merchantSlug: m.slug,
        merchantCategory: m.category,
      }))
    );
  }, [merchants]);

  const filteredDishes = useMemo(() => {
    return allDishes.filter((dish) => {
      if (selectedCategory !== "all" && dish.merchantCategory !== selectedCategory) return false;
      if (dish.price > maxPrice) return false;
      if (selectedDietary.length > 0) {
        const hasMatchingTag = selectedDietary.some((tag) => dish.dietaryTags.includes(tag));
        if (!hasMatchingTag) return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        const matchesName = dish.name.toLowerCase().includes(q);
        const matchesDesc = dish.description.toLowerCase().includes(q);
        const matchesMerchant = dish.merchantName.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesMerchant) return false;
      }
      return true;
    });
  }, [allDishes, selectedCategory, maxPrice, selectedDietary, query]);

  const handleAddDish = (dish: ProductItem & { merchantName: string; merchantSlug: string }) => {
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
    setNotification(`${dish.name} added to cart`);
    setTimeout(() => setNotification(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={0} />

      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#293D32] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#E86F45]/30 animate-in fade-in duration-200">
          <Sparkles className="w-4 h-4 text-[#E86F45]" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Search & Natural Language Input Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D5] shadow-xs mb-8">
          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#292725] tracking-tight mb-2">
              Intelligent Search &amp; Discovery
            </h1>
            <p className="text-xs sm:text-sm text-[#77736D] mb-5">
              Ask naturally (e.g. &ldquo;Find healthy dinner for two under ₦20,000&rdquo; or &ldquo;Fresh organic bakery near Victoria Island&rdquo;)
            </p>

            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-[#77736D]" />
              <input
                type="text"
                value={query}
                onChange={(e) => handleNaturalLanguageSearch(e.target.value)}
                placeholder="Search restaurants, cuisines, bakery items, organic groceries..."
                className="w-full bg-[#FFF9F0] border border-[#E8E0D5] focus:border-[#E86F45] focus:ring-2 focus:ring-[#E86F45]/20 rounded-2xl pl-12 pr-12 py-3.5 text-sm sm:text-base text-[#292725] outline-none transition-all placeholder:text-[#77736D]/70"
              />
              {query && (
                <button
                  onClick={clearSearch}
                  className="absolute right-4 text-[#77736D] hover:text-[#292725]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* AI parsed intent badge */}
            {aiParsedHint && (
              <div className="mt-3 inline-flex items-center gap-2 bg-[#FDF1EC] border border-[#E86F45]/30 px-3.5 py-1.5 rounded-full text-xs text-[#E86F45] font-medium animate-in fade-in">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiParsedHint}</span>
              </div>
            )}

            {/* Quick Suggestion Chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#77736D] font-medium mr-1">Quick tries:</span>
              {[
                "Healthy organic dinner",
                "Fresh sourdough croissants",
                "Pepper soup & Suya",
                "Gluten-free meals",
                "Under ₦10,000",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleNaturalLanguageSearch(suggestion)}
                  className="bg-[#F1E9DF]/70 hover:bg-[#F1E9DF] text-[#292725] px-3 py-1 rounded-full border border-[#E8E0D5] transition-colors cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Layout: Sidebar Filters + Results */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Faceted Filters */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D5]">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E0D5]">
                <h3 className="font-bold text-sm text-[#292725] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#E86F45]" />
                  Filters
                </h3>
                <button
                  onClick={() => {
                    setSelectedCategory("all");
                    setSelectedDietary([]);
                    setMaxPrice(35000);
                    setMinRating(0);
                    setQuery("");
                    setAiParsedHint(null);
                  }}
                  className="text-xs text-[#E86F45] hover:underline font-medium cursor-pointer"
                >
                  Reset all
                </button>
              </div>

              {/* Category selector */}
              <div className="mt-5">
                <label className="text-xs font-semibold text-[#77736D] uppercase tracking-wider block mb-2.5">
                  Store Category
                </label>
                <div className="space-y-1.5">
                  {[
                    { id: "all", label: "All Categories" },
                    { id: "restaurant", label: "Restaurants & Grills" },
                    { id: "chef", label: "Independent Chefs" },
                    { id: "bakery", label: "Artisan Bakeries" },
                    { id: "grocery", label: "Organic Groceries" },
                    { id: "gifts", label: "Floral & Gifts" },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                        selectedCategory === cat.id
                          ? "bg-[#293D32] text-white"
                          : "hover:bg-[#FFF9F0] text-[#292725]"
                      }`}
                    >
                      <span>{cat.label}</span>
                      {selectedCategory === cat.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Ceiling Slider */}
              <div className="mt-6 pt-5 border-t border-[#E8E0D5]">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#77736D] uppercase tracking-wider">
                    Max Dish Price
                  </label>
                  <span className="text-xs font-bold text-[#E86F45]">
                    {formatCurrency(maxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min="3000"
                  max="35000"
                  step="1000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#E86F45] cursor-pointer"
                />
              </div>

              {/* Dietary Preferences */}
              <div className="mt-6 pt-5 border-t border-[#E8E0D5]">
                <label className="text-xs font-semibold text-[#77736D] uppercase tracking-wider block mb-2.5">
                  Dietary &amp; Sourcing
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {["Gluten-Free", "Vegan", "Organic", "Seafood", "Keto", "Vegetarian", "Pasture-Raised"].map(
                    (tag) => {
                      const isSelected = selectedDietary.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => toggleDietary(tag)}
                          className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#E86F45] text-white border-[#E86F45]"
                              : "bg-[#FFF9F0] text-[#77736D] border-[#E8E0D5] hover:border-[#E86F45]"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Minimum Rating */}
              <div className="mt-6 pt-5 border-t border-[#E8E0D5]">
                <label className="text-xs font-semibold text-[#77736D] uppercase tracking-wider block mb-2.5">
                  Minimum Rating
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[0, 4.8, 4.9].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setMinRating(rating)}
                      className={`py-2 rounded-xl border text-center font-medium transition-colors cursor-pointer ${
                        minRating === rating
                          ? "bg-[#293D32] text-white border-[#293D32]"
                          : "bg-white text-[#292725] border-[#E8E0D5] hover:bg-[#FFF9F0]"
                      }`}
                    >
                      {rating === 0 ? "Any" : `${rating}+ ★`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Search Results */}
          <div className="lg:col-span-3 space-y-10">
            {/* Matching Verified Merchants */}
            {filteredMerchants.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#292725]">
                    Matching Verified Merchants ({filteredMerchants.length})
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredMerchants.map((merchant) => (
                    <Link
                      key={merchant.id}
                      href={`/merchant/${merchant.slug}`}
                      className="bg-white p-4 rounded-2xl border border-[#E8E0D5] hover:border-[#E86F45]/50 hover:shadow-md transition-all flex gap-4 group"
                    >
                      <div className="relative w-28 h-28 rounded-xl overflow-hidden shrink-0 bg-[#F1E9DF]">
                        <Image
                          src={merchant.coverImage}
                          alt={merchant.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs text-[#293D32] font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#293D32]" />
                            <span>{merchant.cuisineOrType}</span>
                          </div>
                          <h4 className="font-bold text-sm text-[#292725] group-hover:text-[#E86F45] transition-colors mt-0.5">
                            {merchant.name}
                          </h4>
                          <p className="text-xs text-[#77736D] mt-1 line-clamp-1">
                            {merchant.address}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#77736D] pt-2 border-t border-[#E8E0D5]/50">
                          <span className="flex items-center gap-1 font-semibold text-[#292725]">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                            {merchant.rating}
                          </span>
                          <span>{merchant.averagePrepMinutes}m prep</span>
                          <span className="text-[#E86F45] font-semibold flex items-center">
                            Menu <ChevronRight className="w-3 h-3 ml-0.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Matching Dishes / Products */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#292725]">
                  Matching Items &amp; Dishes ({filteredDishes.length})
                </h2>
              </div>

              {filteredDishes.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-[#E8E0D5]">
                  <p className="text-sm font-semibold text-[#292725]">No dishes match your specific filters</p>
                  <p className="text-xs text-[#77736D] mt-1">Try adjusting the price ceiling or clearing dietary tags</p>
                  <Button
                    variant="coral"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      setSelectedDietary([]);
                      setMaxPrice(35000);
                      setQuery("");
                    }}
                  >
                    Reset Search Parameters
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {filteredDishes.map((dish) => (
                    <div
                      key={dish.id}
                      className="bg-white rounded-2xl border border-[#E8E0D5] overflow-hidden hover:border-[#E86F45]/50 hover:shadow-md transition-all flex flex-col justify-between group"
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-[#F1E9DF]">
                        <Image
                          src={dish.imageUrl}
                          alt={dish.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {dish.dietaryTags.length > 0 && (
                          <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-xs text-[#293D32] text-[10px] font-semibold px-2 py-0.5 rounded">
                            {dish.dietaryTags[0]}
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <Link
                            href={`/merchant/${dish.merchantSlug}`}
                            className="text-[11px] font-semibold text-[#77736D] hover:text-[#E86F45]"
                          >
                            {dish.merchantName}
                          </Link>
                          <h4 className="font-bold text-sm text-[#292725] mt-0.5 line-clamp-1">
                            {dish.name}
                          </h4>
                          <p className="text-xs text-[#77736D] mt-1 line-clamp-2">
                            {dish.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#E8E0D5]/60 flex items-center justify-between">
                          <span className="font-bold text-[#292725] text-sm">
                            {formatCurrency(dish.price)}
                          </span>
                          <Button
                            variant="coral"
                            size="sm"
                            className="h-8 px-3 rounded-lg text-xs"
                            onClick={() => handleAddDish(dish)}
                          >
                            <Plus className="w-3.5 h-3.5 mr-1" />
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
