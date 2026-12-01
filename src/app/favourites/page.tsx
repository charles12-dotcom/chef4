"use client";

import React from "react";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Heart, Sparkles, ArrowRight, Utensils, Star, Clock } from "lucide-react";
import { CHEF4Store, formatCurrency } from "@/lib/CHEF4-store";

export default function FavouritesPage() {
  const merchants = CHEF4Store.getMerchants().slice(0, 3);
  const dishes = merchants.flatMap(m => m.menuItems.slice(0, 2).map(item => ({ ...item, merchantName: m.name, merchantSlug: m.slug })));

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans pb-20 md:pb-0">
      <Nav cartCount={0} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#E86F45]/10 flex items-center justify-center text-[#E86F45]">
            <Heart className="w-5 h-5 fill-[#E86F45]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#292725]">Your Saved Favourites</h1>
            <p className="text-xs text-[#77736D]">Your handpicked dishes, independent chefs, and go-to local restaurants</p>
          </div>
        </div>

        <section className="mb-10">
          <h2 className="text-lg font-bold text-[#292725] mb-4">Saved Dishes &amp; Chef Specials</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {dishes.map((dish) => (
              <div 
                key={dish.id}
                className="bg-white rounded-2xl border border-[#E8E0D5] overflow-hidden shadow-xs hover:shadow-md transition-shadow group flex flex-col"
              >
                <div className="relative h-44 w-full bg-[#F1E9DF]">
                  <img 
                    src={dish.imageUrl} 
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs p-2 rounded-full text-[#E86F45] shadow-xs">
                    <Heart className="w-4 h-4 fill-[#E86F45]" />
                  </div>
                  <div className="absolute bottom-3 left-3 bg-[#293D32] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#E86F45]" />
                    <span>{dish.prepTimeMinutes} mins</span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium text-[#77736D] uppercase tracking-wider">{dish.merchantName}</span>
                    <h3 className="font-bold text-base text-[#292725] mt-0.5 leading-snug">{dish.name}</h3>
                    <p className="text-xs text-[#77736D] line-clamp-2 mt-1">{dish.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E8E0D5] flex items-center justify-between">
                    <span className="font-bold text-base text-[#292725]">{formatCurrency(dish.price)}</span>
                    <Link href={`/merchant/${dish.merchantSlug}`}>
                      <Button variant="coral" size="sm" className="rounded-xl text-xs font-semibold">
                        Order Dish
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#292725] mb-4">Saved Kitchens &amp; Artisans</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {merchants.map((merchant) => (
              <Link 
                key={merchant.id} 
                href={`/merchant/${merchant.slug}`}
                className="bg-white rounded-2xl border border-[#E8E0D5] p-5 shadow-xs hover:border-[#E86F45] transition-all group flex items-center gap-4"
              >
                <img 
                  src={merchant.avatarImage} 
                  alt={merchant.name} 
                  className="w-14 h-14 rounded-xl object-cover border border-[#E8E0D5]"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm text-[#292725] truncate group-hover:text-[#E86F45] transition-colors">{merchant.name}</h3>
                  <p className="text-xs text-[#77736D] capitalize">{merchant.cuisineOrType}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-[#292725]">
                    <span className="flex items-center gap-1 font-semibold text-[#293D32]">
                      <Star className="w-3.5 h-3.5 fill-[#E86F45] text-[#E86F45]" />
                      {merchant.rating}
                    </span>
                    <span>&middot;</span>
                    <span className="text-[#77736D]">{merchant.averagePrepMinutes} min delivery</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
