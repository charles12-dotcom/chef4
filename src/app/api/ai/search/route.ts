import { NextRequest, NextResponse } from "next/server";
import { CHEF4Store } from "@/lib/CHEF4-store";

export async function POST(req: NextRequest) {
  const { query } = await req.json().catch(() => ({ query: "" }));
  const text = String(query || "").toLowerCase();

  const filters: { category?: string; maxPrice?: number; dietary?: string[]; minRating?: number } = {};
  const hints: string[] = [];

  if (text.includes("healthy") || text.includes("salad") || text.includes("organic") || text.includes("vegan")) {
    filters.dietary = ["Organic"];
    hints.push("Applied filter: Organic & Healthy produce");
  }
  if (text.includes("bakery") || text.includes("bread") || text.includes("croissant")) {
    filters.category = "bakery";
    hints.push("Category: Artisan Bakeries");
  }
  if (text.includes("cheap") || text.includes("affordable") || text.includes("under 10k")) {
    filters.maxPrice = 10000;
    hints.push("Price ceiling set to ₦10,000");
  }
  if (text.includes("dinner") || text.includes("grill") || text.includes("meat")) {
    filters.category = "restaurant";
    hints.push("Category: Fine Dining & Grills");
  }
  if (text.includes("4.5") || text.includes("top rated")) filters.minRating = 4.5;

  const merchants = CHEF4Store.getMerchants().filter((m: any) => {
    if (filters.category && m.category !== filters.category) return false;
    if (filters.minRating && (m.rating || 0) < filters.minRating) return false;
    return true;
  });

  return NextResponse.json({ query, filters, hints, merchants, count: merchants.length });
}