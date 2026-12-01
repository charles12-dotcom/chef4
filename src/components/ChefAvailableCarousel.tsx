"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { 
  Flame, 
  Clock, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  CheckCircle2,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, ProductItem } from "@/lib/CHEF4-store";
import { addCartItem } from "@/lib/cart-store";

interface ChefAvailableCarouselProps {
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  merchantAddress: string;
  menuItems: ProductItem[];
  onOpenModal?: (item: ProductItem) => void;
}

export function ChefAvailableCarousel({
  merchantId,
  merchantName,
  merchantSlug,
  merchantAddress,
  menuItems,
  onOpenModal,
}: ChefAvailableCarouselProps) {
  const [items, setItems] = useState<ProductItem[]>([]);
  const [scrollIdx, setScrollIdx] = useState(0);
  const [addedItemNotification, setAddedItemNotification] = useState<string | null>(null);

  // Sync available items from CHEF4Store + localStorage
  const refreshAvailableItems = () => {
    const available = menuItems.filter((item) => {
      // Check localStorage first for live overrides
      if (typeof window !== "undefined") {
        const storedAvail = localStorage.getItem(`CHEF4_item_avail_${merchantId}_${item.id}`);
        if (storedAvail !== null) {
          return storedAvail === "true";
        }
      }
      // Fallback: item.isAvailableNow flag or default inStock items
      return item.isAvailableNow !== false && item.inStock !== false;
    });
    setItems(available);
  };

  useEffect(() => {
    refreshAvailableItems();

    const handleUpdate = () => refreshAvailableItems();
    window.addEventListener("chef4-menu-updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("chef4-menu-updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [merchantId, menuItems]);

  if (items.length === 0) {
    return null;
  }

  const handleQuickAdd = (dish: ProductItem, e: React.MouseEvent) => {
    e.stopPropagation();
    addCartItem({
      merchantId,
      merchantName,
      merchantSlug,
      merchantAddress,
      productId: dish.id,
      name: dish.name,
      unitPrice: dish.price,
      imageUrl: dish.imageUrl,
      modifiers: [],
    });
    setAddedItemNotification(`${dish.name} added to cart`);
    setTimeout(() => setAddedItemNotification(null), 2500);
  };

  const nextSlide = () => {
    setScrollIdx((prev) => Math.min(prev + 1, Math.max(0, items.length - 2)));
  };

  const prevSlide = () => {
    setScrollIdx((prev) => Math.max(prev - 1, 0));
  };

  return (
    <section className="relative bg-[#FFF1EB] border-y border-[#E86F45]/30 py-8 px-4 sm:px-6 my-6 overflow-hidden">
      {addedItemNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#293D32] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#E86F45]/30 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#E86F45]" />
          <span className="text-sm font-semibold">{addedItemNotification}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header with Live Indicator */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
              </span>
              <span className="text-xs font-bold text-[#E86F45] uppercase tracking-wider">
                Live Kitchen Dispatch
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#292725] tracking-tight mt-0.5">
              Available Now &mdash; Ready for Instant Prep
            </h2>
            <p className="text-xs text-[#77736D] mt-0.5">
              Items currently fired in the kitchen. Order now for prioritized cooking and rapid courier dispatch.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prevSlide}
              disabled={scrollIdx === 0}
              className="w-9 h-9 rounded-xl border border-[#E8E0D5] bg-white text-[#292725] hover:bg-[#FFF9F0] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all cursor-pointer shadow-2xs"
              aria-label="Previous dishes"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextSlide}
              disabled={scrollIdx >= Math.max(0, items.length - 2)}
              className="w-9 h-9 rounded-xl border border-[#E8E0D5] bg-white text-[#292725] hover:bg-[#FFF9F0] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all cursor-pointer shadow-2xs"
              aria-label="Next dishes"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Carousel Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.slice(scrollIdx, scrollIdx + 3).map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenModal && onOpenModal(item)}
              className="bg-white rounded-3xl border border-[#E8E0D5] hover:border-[#E86F45] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between cursor-pointer group"
            >
              <div className="relative h-44 w-full bg-[#F1E9DF] overflow-hidden">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#293D32] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
                  <Flame className="w-3.5 h-3.5 text-[#E86F45] fill-[#E86F45]" />
                  <span>Available Now</span>
                </div>
                <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#E86F45]" />
                  <span>{item.prepTimeMinutes} mins</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#E86F45] uppercase tracking-wider">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-base text-[#292725] group-hover:text-[#E86F45] transition-colors mt-0.5">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#77736D] mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E8E0D5] flex items-center justify-between">
                  <span className="font-extrabold text-[#292725] text-base">
                    {formatCurrency(item.price)}
                  </span>
                  <Button
                    variant="coral"
                    size="sm"
                    onClick={(e) => handleQuickAdd(item, e)}
                    className="rounded-xl px-3.5 py-1.5 text-xs font-bold shadow-xs active:scale-95"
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
  );
}

export default ChefAvailableCarousel;
