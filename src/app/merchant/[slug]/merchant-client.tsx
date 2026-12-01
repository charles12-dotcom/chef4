"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import ChefAvailableCarousel from "@/components/ChefAvailableCarousel";
import { Button } from "@/components/ui/button";
import { CHEF4Store, formatCurrency, ProductItem, Merchant } from "@/lib/CHEF4-store";
import { addCartItem, cartCount, readCart } from "@/lib/cart-store";
import { 
  Star, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Check, 
  ChevronRight,
  Info,
  X,
  Sparkles,
  Share2,
  Heart
} from "lucide-react";

export default function MerchantClient({ slug }: { slug: string }) {
  const merchant = CHEF4Store.getMerchantBySlug(slug) || CHEF4Store.getMerchants()[0];

  const [activeModalItem, setActiveModalItem] = useState<ProductItem | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, { name: string; priceDelta: number }>>({});
  const [specialNotes, setSpecialNotes] = useState("");
  const [cartItemsCount, setCartItemsCount] = useState(() => cartCount(readCart()));
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("All");

  const menuCategories = ["All", ...Array.from(new Set(merchant.menuItems.map((item) => item.category)))];

  const filteredMenuItems = activeTab === "All"
    ? merchant.menuItems
    : merchant.menuItems.filter((item) => item.category === activeTab);

  const openItemModal = (item: ProductItem) => {
    setActiveModalItem(item);
    setModalQuantity(1);
    setSpecialNotes("");
    
    const defaults: Record<string, { name: string; priceDelta: number }> = {};
    if (item.modifierGroups) {
      item.modifierGroups.forEach((group) => {
        if (group.required && group.options.length > 0) {
          defaults[group.id] = { name: group.options[0].name, priceDelta: group.options[0].priceDelta };
        }
      });
    }
    setSelectedModifiers(defaults);
  };

  const calculateModalTotal = () => {
    if (!activeModalItem) return 0;
    const basePrice = activeModalItem.price;
    const modifierDeltas = Object.values(selectedModifiers).reduce((sum, mod) => sum + mod.priceDelta, 0);
    return (basePrice + modifierDeltas) * modalQuantity;
  };

  const handleAddToCart = () => {
    if (!activeModalItem) return;
    const newCount = addCartItem({
      merchantId: merchant.id,
      merchantName: merchant.name,
      merchantSlug: merchant.slug,
      merchantAddress: merchant.address,
      productId: activeModalItem.id,
      name: activeModalItem.name,
      unitPrice: activeModalItem.price + Object.values(selectedModifiers).reduce((sum, mod) => sum + mod.priceDelta, 0),
      imageUrl: activeModalItem.imageUrl,
      modifiers: Object.values(selectedModifiers).map((mod) => mod.name),
      specialInstructions: specialNotes.trim() || undefined,
    }, modalQuantity);
    setCartItemsCount(newCount);
    setToastMessage(`Added ${modalQuantity}x ${activeModalItem.name} to cart`);
    setActiveModalItem(null);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans">
      <Nav cartCount={cartItemsCount} />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#293D32] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#E86F45]/30 animate-in fade-in duration-200">
          <Sparkles className="w-4 h-4 text-[#E86F45]" />
          <span className="text-sm font-medium">{toastMessage}</span>
          <Link href="/cart">
            <span className="text-xs font-semibold text-[#E86F45] underline ml-2">Checkout</span>
          </Link>
        </div>
      )}

      <main className="flex-1 pb-20">
        <section className="relative h-72 sm:h-96 w-full bg-[#293D32] overflow-hidden">
          <Image
            src={merchant.coverImage}
            alt={merchant.name}
            fill
            priority
            className="object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

          <div className="absolute bottom-6 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-[#E86F45] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  CHEF4 Verified Partner
                </span>
                <span className="bg-white/20 backdrop-blur-xs text-white text-xs font-medium px-2.5 py-1 rounded-full capitalize">
                  {merchant.category}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                {merchant.name}
              </h1>
              <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-2xl line-clamp-2">
                {merchant.description}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>{merchant.rating}</span>
                <span className="text-white/60 font-normal">({merchant.reviewCount})</span>
              </div>
              <span className="text-white/30">&middot;</span>
              <div className="flex items-center gap-1.5 text-white/90">
                <Clock className="w-4 h-4 text-[#E86F45]" />
                <span>{merchant.averagePrepMinutes} mins prep</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white border-b border-[#E8E0D5] py-4 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#77736D]">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E86F45]" />
              <span className="font-medium text-[#292725]">{merchant.address}</span>
            </div>
            <div className="flex items-center gap-6">
              <span>Hours: <strong className="text-[#292725]">{merchant.openingHours}</strong></span>
              <span>Radius: <strong className="text-[#292725]">{merchant.deliveryRadiusKm} km coverage</strong></span>
              <span>Commission tier: <strong className="text-[#293D32]">14% Fair Rate</strong></span>
            </div>
          </div>
        </section>

        {/* Dynamic Available Now Carousel */}
        <ChefAvailableCarousel
          merchantId={merchant.id}
          merchantName={merchant.name}
          merchantSlug={merchant.slug}
          merchantAddress={merchant.address}
          menuItems={merchant.menuItems}
          onOpenModal={openItemModal}
        />

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar border-b border-[#E8E0D5] mb-8">
            {menuCategories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveTab(category)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === category
                    ? "bg-[#293D32] text-white shadow-xs"
                    : "bg-white hover:bg-[#F1E9DF] text-[#77736D] border border-[#E8E0D5]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMenuItems.map((item) => (
              <div
                key={item.id}
                onClick={() => openItemModal(item)}
                className="bg-white rounded-2xl border border-[#E8E0D5] overflow-hidden hover:border-[#E86F45]/50 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div className="relative h-48 w-full bg-[#F1E9DF] overflow-hidden">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {item.dietaryTags.length > 0 && (
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      {item.dietaryTags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-white/95 backdrop-blur-xs text-[#293D32] text-[10px] font-semibold px-2 py-0.5 rounded shadow-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  {item.calories && (
                    <span className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded font-mono">
                      {item.calories} kcal
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-[#E86F45] uppercase tracking-wider">
                      {item.category}
                    </span>
                    <h3 className="font-bold text-base text-[#292725] group-hover:text-[#E86F45] transition-colors mt-0.5">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#77736D] mt-1.5 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#E8E0D5]/70 flex items-center justify-between">
                    <div>
                      <span className="text-base font-bold text-[#292725]">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                    <Button
                      variant="coral"
                      size="sm"
                      className="rounded-lg text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        openItemModal(item);
                      }}
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Customize &amp; Add
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {activeModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#E8E0D5] relative">
              <button
                onClick={() => setActiveModalItem(null)}
                className="absolute top-5 right-5 text-[#77736D] hover:text-[#292725] p-2 rounded-full hover:bg-[#F1E9DF]"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative h-48 w-full rounded-2xl overflow-hidden mb-5 bg-[#F1E9DF]">
                <Image
                  src={activeModalItem.imageUrl}
                  alt={activeModalItem.name}
                  fill
                  className="object-cover"
                />
              </div>

              <div>
                <span className="text-xs font-semibold text-[#E86F45] uppercase tracking-wider">
                  {activeModalItem.category}
                </span>
                <h3 className="text-xl font-bold text-[#292725] mt-0.5">
                  {activeModalItem.name}
                </h3>
                <p className="text-xs text-[#77736D] mt-1.5 leading-relaxed">
                  {activeModalItem.description}
                </p>
                <div className="mt-3 text-lg font-bold text-[#292725]">
                  {formatCurrency(activeModalItem.price)}
                </div>
              </div>

              {activeModalItem.modifierGroups && activeModalItem.modifierGroups.length > 0 && (
                <div className="mt-6 pt-5 border-t border-[#E8E0D5] space-y-5">
                  {activeModalItem.modifierGroups.map((group) => (
                    <div key={group.id}>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-[#292725] uppercase tracking-wider">
                          {group.name}
                        </label>
                        {group.required && (
                          <span className="text-[10px] bg-[#FDF1EC] text-[#E86F45] font-semibold px-2 py-0.5 rounded">
                            Required
                          </span>
                        )}
                      </div>

                      <div className="space-y-2">
                        {group.options.map((opt) => {
                          const isSelected = selectedModifiers[group.id]?.name === opt.name;
                          return (
                            <div
                              key={opt.id}
                              onClick={() => {
                                setSelectedModifiers((prev) => ({
                                  ...prev,
                                  [group.id]: { name: opt.name, priceDelta: opt.priceDelta },
                                }));
                              }}
                              className={`p-3 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-all ${
                                isSelected
                                  ? "border-[#E86F45] bg-[#FFF9F0] font-semibold text-[#292725]"
                                  : "border-[#E8E0D5] hover:bg-[#F1E9DF]/50 text-[#77736D]"
                              }`}
                            >
                              <span>{opt.name}</span>
                              <span>
                                {opt.priceDelta > 0 ? `+${formatCurrency(opt.priceDelta)}` : "Included"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-[#E8E0D5]">
                <label className="text-xs font-bold text-[#292725] uppercase tracking-wider block mb-2">
                  Special Kitchen Instructions
                </label>
                <textarea
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="e.g. Please put dressing on the side, allergies, extra napkins..."
                  rows={2}
                  className="w-full bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl p-3 text-xs text-[#292725] outline-none focus:border-[#E86F45] placeholder:text-[#77736D]/60"
                />
              </div>

              <div className="mt-6 pt-5 border-t border-[#E8E0D5] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 bg-[#F1E9DF] rounded-xl p-1 border border-[#E8E0D5]">
                  <button
                    onClick={() => setModalQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#292725] hover:bg-[#FFF9F0] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold text-[#292725] w-6 text-center">
                    {modalQuantity}
                  </span>
                  <button
                    onClick={() => setModalQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#292725] hover:bg-[#FFF9F0] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <Button
                  variant="coral"
                  size="default"
                  className="flex-1 rounded-xl text-xs sm:text-sm font-semibold"
                  onClick={handleAddToCart}
                >
                  Add to Cart &middot; {formatCurrency(calculateModalTotal())}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
