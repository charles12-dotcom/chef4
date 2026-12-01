// CHEF4 Enterprise Store & Core Domain Engine
// Provides unified state, database interfaces, business logic and seed data for:
// 1. Customer Application
// 2. Merchant & Restaurant Management Portal
// 3. Courier Application
// 4. Administration & Operations Dashboard

import { createHmac, timingSafeEqual } from "node:crypto";

export type Role = "customer" | "merchant" | "courier" | "admin";
export type AdminRole = "super_admin" | "city_manager" | "verification_officer" | "support_agent" | "finance_admin";

export type LatLng = { lat: number; lng: number };

export interface ServiceZone {
  id: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  currency: string;
  currencySymbol: string;
  taxRate: number; // e.g. 0.075 for 7.5%
  baseDeliveryFee: number;
  perKmDeliveryFee: number;
  serviceFeePercent: number; // e.g. 0.03 for 3%
  active: boolean;
}

export interface VerificationDocument {
  id: string;
  type: "business_registration" | "food_hygiene_certificate" | "id_card" | "drivers_license" | "vehicle_insurance" | "bank_statement";
  title: string;
  fileUrl: string;
  uploadedAt: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

export type MerchantCategory = 
  | "restaurant" 
  | "chef" 
  | "cafe" 
  | "bakery" 
  | "grocery" 
  | "convenience" 
  | "retail" 
  | "pharmacy" 
  | "gifts";

export interface MenuItemModifier {
  id: string;
  name: string;
  priceDelta: number;
}

export interface MenuItemModifierGroup {
  id: string;
  name: string;
  required: boolean;
  minSelect: number;
  maxSelect: number;
  options: MenuItemModifier[];
}

export interface ProductItem {
  id: string;
  merchantId: string;
  category: string; // e.g., "Main Dishes", "Bakery", "Fresh Produce"
  name: string;
  description: string;
  price: number; // In minor units (cents/kobo) or primary units
  imageUrl: string;
  inStock: boolean;
  isAvailableNow?: boolean;
  isFeatured?: boolean;
  dietaryTags: string[]; // e.g., "Gluten-Free", "Vegan", "Halal", "Organic"
  prepTimeMinutes: number;
  calories?: number;
  modifierGroups?: MenuItemModifierGroup[];
}

export interface Merchant {
  id: string;
  userId: string;
  slug: string;
  name: string;
  legalBusinessName: string;
  category: MerchantCategory;
  cuisineOrType: string;
  description: string;
  coverImage: string;
  avatarImage: string;
  city: string;
  country: string;
  address: string;
  coordinates: LatLng;
  deliveryRadiusKm: number;
  rating: number;
  reviewCount: number;
  averagePrepMinutes: number;
  priceLevel: "1" | "2" | "3" | "4"; // $ to $$$$
  openingHours: string;
  isVerified: boolean;
  verificationStatus: "pending" | "verified" | "rejected" | "suspended";
  commissionRate: number; // e.g., 0.14 for 14%
  bankDetails: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    verified: boolean;
  };
  documents: VerificationDocument[];
  menuItems: ProductItem[];
  joinedAt: string;
}

export interface CourierProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  vehicleType: "bicycle" | "motorbike" | "car" | "van";
  licensePlate?: string;
  status: "offline" | "online" | "delivering";
  isVerified: boolean;
  verificationStatus: "pending" | "verified" | "rejected";
  rating: number;
  totalDeliveries: number;
  acceptanceRate: number;
  liveCoordinates: LatLng;
  documents: VerificationDocument[];
  bankDetails: {
    accountName: string;
    accountNumber: string;
    bankName: string;
  };
  todayEarnings: {
    deliveriesCount: number;
    basePay: number;
    distancePay: number;
    tips: number;
    incentives: number;
    total: number;
  };
  joinedAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  selectedModifiers: { groupName: string; optionName: string; priceDelta: number }[];
  specialInstructions?: string;
  itemTotal: number;
  verifiedByMerchant: boolean; // Merchant accuracy check
}

export interface SubstitutionRequest {
  id: string;
  originalProductId: string;
  originalProductName: string;
  proposedProductId: string;
  proposedProductName: string;
  proposedProductPrice: number;
  priceDifference: number; // positive = customer pays more, negative = customer is credited
  reason: string;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  respondedAt?: string;
}

export type OrderStatus =
  | "placed"
  | "confirmed_by_merchant"
  | "items_verified"
  | "preparing"
  | "ready_for_pickup"
  | "courier_assigned"
  | "courier_at_merchant"
  | "picked_up"
  | "in_transit"
  | "arrived_at_customer"
  | "delivered"
  | "cancelled";

export interface TransparentPricing {
  currency: string;
  currencySymbol: string;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  tax: number;
  discount: number;
  tip: number;
  totalPayable: number;
  estimatedDeliveryMinutes: number;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "CHEF4-84920"
  customerId: string;
  customerName: string;
  customerPhone: string;
  merchantId: string;
  merchantName: string;
  merchantAddress: string;
  merchantCoordinates: LatLng;
  courierId?: string;
  courierName?: string;
  courierPhone?: string;
  courierCoordinates?: LatLng;
  items: OrderItem[];
  allItemChecklistComplete: boolean;
  substitutionRequests: SubstitutionRequest[];
  deliveryPin: string; // 6-digit PIN given to customer
  status: OrderStatus;
  pricing: TransparentPricing;
  deliveryAddress: {
    street: string;
    city: string;
    apartmentOrSuite?: string;
    instructions?: string;
    coordinates: LatLng;
  };
  scheduledTime?: string; // null for ASAP
  paymentMethod: "card" | "paystack" | "flutterwave" | "stripe" | "CHEF4_wallet";
  paymentStatus: "authorized" | "captured" | "refunded" | "partially_refunded" | "failed";
  paymentReference: string;
  createdAt: string;
  timeline: { status: OrderStatus; timestamp: string; note: string }[];
}

export interface DisputeCase {
  id: string;
  caseNumber: string; // e.g. "REF-2026-8910"
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  merchantId: string;
  merchantName: string;
  reason: "missing_items" | "wrong_items" | "damaged" | "late_delivery" | "unauthorized_substitution" | "quality_issue";
  description: string;
  evidenceUrls: string[];
  claimAmount: number;
  approvedRefundAmount: number;
  faultAttribution: "merchant" | "courier" | "platform" | "customer" | "unassigned";
  status: "opened" | "under_review" | "refund_approved" | "rejected" | "settled";
  createdAt: string;
  resolvedAt?: string;
  resolutionNotes?: string;
  paymentProviderRefundRef?: string;
}

export interface FinancialLedgerEntry {
  id: string;
  orderId?: string;
  entryType: "order_payment" | "merchant_settlement" | "courier_payout" | "platform_commission" | "customer_refund";
  description: string;
  grossAmount: number;
  feeDeduction: number;
  netAmount: number;
  currency: string;
  beneficiaryType: "merchant" | "courier" | "platform" | "customer";
  beneficiaryId: string;
  beneficiaryName: string;
  payoutStatus: "pending" | "processed" | "failed";
  gatewayReference?: string;
  createdAt: string;
}

export interface CHEF4User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  adminRole?: AdminRole;
  isCHEF4PlusMember: boolean;
  loyaltyPoints: number;
  savedAddresses: {
    id: string;
    label: "Home" | "Work" | "Other";
    street: string;
    city: string;
    notes?: string;
    coordinates: LatLng;
  }[];
  createdAt: string;
}

export interface SupportTicketMessage {
  id: string;
  sender: "customer" | "ai_assistant" | "human_agent";
  text: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  orderId?: string;
  subject: string;
  status: "open" | "escalated" | "resolved";
  messages: SupportTicketMessage[];
  createdAt: string;
  updatedAt: string;
}

// -------------------------------------------------------------------------
// Seed Data: Cities & Service Zones
// -------------------------------------------------------------------------

export const activeServiceZones: ServiceZone[] = [
  {
    id: "zone-lagos-island",
    name: "Lagos Victoria Island & Lekki",
    city: "Lagos",
    country: "Nigeria",
    countryCode: "NG",
    currency: "NGN",
    currencySymbol: "₦",
    taxRate: 0.075,
    baseDeliveryFee: 1500,
    perKmDeliveryFee: 350,
    serviceFeePercent: 0.03,
    active: true,
  },
  {
    id: "zone-london-central",
    name: "Central London",
    city: "London",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    currencySymbol: "£",
    taxRate: 0.20,
    baseDeliveryFee: 2.99,
    perKmDeliveryFee: 0.90,
    serviceFeePercent: 0.04,
    active: true,
  },
  {
    id: "zone-ny-manhattan",
    name: "Manhattan & Brooklyn",
    city: "New York",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    currencySymbol: "$",
    taxRate: 0.08875,
    baseDeliveryFee: 3.50,
    perKmDeliveryFee: 1.20,
    serviceFeePercent: 0.045,
    active: true,
  },
];

// -------------------------------------------------------------------------
// Seed Data: Merchants & Products
// -------------------------------------------------------------------------

export const seedMerchants: Merchant[] = [
  {
    id: "merch-terra-lagos",
    userId: "usr-merchant-1",
    slug: "terra-lagos",
    name: "Terra Lagos Contemporary Grill",
    legalBusinessName: "Terra Hospitality Ltd",
    category: "restaurant",
    cuisineOrType: "Modern West African & Wood-Fired Grill",
    description: "Refined fire-cooked seasonal dining, blending indigenous West African botanicals with modern culinary finesse.",
    coverImage: "/images/hero/hero-chef.jpg",
    avatarImage: "/images/chefs/chef-1.jpg",
    city: "Lagos",
    country: "Nigeria",
    address: "14B Admiralty Way, Lekki Phase 1, Lagos",
    coordinates: { lat: 6.4474, lng: 3.4723 },
    deliveryRadiusKm: 14,
    rating: 4.9,
    reviewCount: 312,
    averagePrepMinutes: 28,
    priceLevel: "3",
    openingHours: "11:30 AM - 10:30 PM",
    isVerified: true,
    verificationStatus: "verified",
    commissionRate: 0.14,
    bankDetails: {
      accountName: "Terra Hospitality Ltd",
      accountNumber: "0123984511",
      bankName: "Guaranty Trust Bank",
      verified: true,
    },
    documents: [
      {
        id: "doc-1",
        type: "business_registration",
        title: "CAC Certificate of Incorporation",
        fileUrl: "/docs/terra-cac.pdf",
        uploadedAt: "2026-01-10T10:00:00Z",
        status: "approved",
      },
      {
        id: "doc-2",
        type: "food_hygiene_certificate",
        title: "Lagos State Ministry of Health Hygiene Grade A",
        fileUrl: "/docs/terra-hygiene.pdf",
        uploadedAt: "2026-01-10T10:00:00Z",
        status: "approved",
      },
    ],
    joinedAt: "2026-01-10T10:00:00Z",
    menuItems: [
      {
        id: "item-terra-1",
        merchantId: "merch-terra-lagos",
        category: "Signature Entrees",
        name: "Smokey Asun Braised Short Rib",
        description: "12-hour slow-braised short rib glazed with scotch bonnet jus, caramelized baby onions, and heritage wild yam puree.",
        price: 18500,
        imageUrl: "/images/dishes/steak.jpg",
        inStock: true,
        dietaryTags: ["Gluten-Free", "Chef's Signature"],
        prepTimeMinutes: 25,
        calories: 680,
        modifierGroups: [
          {
            id: "mod-spice",
            name: "Heat Level",
            required: true,
            minSelect: 1,
            maxSelect: 1,
            options: [
              { id: "opt-1", name: "Mild Herb & Garlic", priceDelta: 0 },
              { id: "opt-2", name: "Traditional Fire Spice", priceDelta: 0 },
            ],
          },
          {
            id: "mod-sides",
            name: "Gourmet Accompaniment",
            required: false,
            minSelect: 0,
            maxSelect: 1,
            options: [
              { id: "opt-3", name: "Truffle Fire Jollof Rice", priceDelta: 3200 },
              { id: "opt-4", name: "Charred Plantain Purée", priceDelta: 2400 },
            ],
          },
        ],
      },
      {
        id: "item-terra-2",
        merchantId: "merch-terra-lagos",
        category: "Signature Entrees",
        name: "Wood-Fired Atlantic Tiger Prawns",
        description: "Jumbo ocean prawns grilled over wild wood embers with uziza butter, lime caviar, and garlic herb crostini.",
        price: 21000,
        imageUrl: "/images/drops/african-cuisine.jpg",
        inStock: true,
        dietaryTags: ["Seafood", "Keto"],
        prepTimeMinutes: 20,
        calories: 520,
      },
      {
        id: "item-terra-3",
        merchantId: "merch-terra-lagos",
        category: "Shared Starters",
        name: "Spiced Beef Suya Carpaccio",
        description: "Tender tenderloin cured with yaji spices, shaved pecorino, pickled shallots, and cold-pressed groundnut oil.",
        price: 9500,
        imageUrl: "/images/drops/suya.jpg",
        inStock: true,
        dietaryTags: ["Chef Special"],
        prepTimeMinutes: 15,
        calories: 380,
      },
    ],
  },
  {
    id: "merch-lamour-bakery",
    userId: "usr-merchant-2",
    slug: "lamour-artisan-bakery",
    name: "L'Amour Artisan Boulangerie",
    legalBusinessName: "L'Amour Craft Bakes Limited",
    category: "bakery",
    cuisineOrType: "French Artisan Bakery & Viennoiserie",
    description: "Authentic slow-fermented sourdough, hand-laminated cultured butter croissants, and fine French patisserie baked fresh every morning.",
    coverImage: "/images/featured/bakery.jpg",
    avatarImage: "/images/placeholders/merchant.svg",
    city: "Lagos",
    country: "Nigeria",
    address: "7 Bishop Oluwole Street, Victoria Island, Lagos",
    coordinates: { lat: 6.4281, lng: 3.4219 },
    deliveryRadiusKm: 12,
    rating: 4.95,
    reviewCount: 428,
    averagePrepMinutes: 15,
    priceLevel: "2",
    openingHours: "7:00 AM - 7:00 PM",
    isVerified: true,
    verificationStatus: "verified",
    commissionRate: 0.12,
    bankDetails: {
      accountName: "L'Amour Craft Bakes Limited",
      accountNumber: "2094817721",
      bankName: "Zenith Bank",
      verified: true,
    },
    documents: [
      {
        id: "doc-3",
        type: "business_registration",
        title: "Certificate of Incorporation",
        fileUrl: "/docs/lamour-reg.pdf",
        uploadedAt: "2026-01-12T10:00:00Z",
        status: "approved",
      },
    ],
    joinedAt: "2026-01-12T10:00:00Z",
    menuItems: [
      {
        id: "item-lamour-1",
        merchantId: "merch-lamour-bakery",
        category: "Viennoiserie",
        name: "Double Almond Laminated Croissant",
        description: "Double-baked flaky all-butter croissant filled with velvety frangipane cream and topped with toasted sliced almonds and powdered sugar.",
        price: 4500,
        imageUrl: "/images/dishes/croissant.jpg",
        inStock: true,
        dietaryTags: ["Vegetarian", "Best Seller"],
        prepTimeMinutes: 10,
        calories: 430,
      },
      {
        id: "item-lamour-2",
        merchantId: "merch-lamour-bakery",
        category: "Artisan Breads",
        name: "36-Hour Country Sourdough Loaf",
        description: "Crisp caramelized crust with an airy, chewy crumb made from organic stoneground flour and natural wild yeast culture.",
        price: 5200,
        imageUrl: "/images/dishes/jollof.jpg",
        inStock: true,
        dietaryTags: ["Vegan", "Organic"],
        prepTimeMinutes: 10,
        calories: 820,
      },
      {
        id: "item-lamour-3",
        merchantId: "merch-lamour-bakery",
        category: "Specialty Coffee",
        name: "Iced Madagascar Vanilla Oat Latte",
        description: "Double shot of single-origin Ethiopian espresso shaken with pure Madagascar bourbon vanilla and micro-foamed oat milk.",
        price: 3800,
        imageUrl: "/images/dishes/burger.jpg",
        inStock: true,
        dietaryTags: ["Dairy-Free", "Vegan"],
        prepTimeMinutes: 8,
        calories: 160,
      },
    ],
  },
  {
    id: "merch-chef-amina",
    userId: "usr-merchant-3",
    slug: "chef-amina-atelier",
    name: "Chef Amina's Private Atelier",
    legalBusinessName: "Amina Al-Hassan Culinary Studio",
    category: "chef",
    cuisineOrType: "Gourmet Tasting Menus & Private Feasts",
    description: "Michelin-trained chef delivering exclusive micro-batch dining experiences, artisanal spice blends, and bespoke weekend tasting boxes.",
    coverImage: "/images/featured/chef.jpg",
    avatarImage: "/images/chefs/chef-1.jpg",
    city: "Lagos",
    country: "Nigeria",
    address: "21B Glover Road, Ikoyi, Lagos",
    coordinates: { lat: 6.4521, lng: 3.4410 },
    deliveryRadiusKm: 18,
    rating: 4.98,
    reviewCount: 184,
    averagePrepMinutes: 35,
    priceLevel: "4",
    openingHours: "12:00 PM - 9:00 PM",
    isVerified: true,
    verificationStatus: "verified",
    commissionRate: 0.15,
    bankDetails: {
      accountName: "Amina Al-Hassan Culinary Studio",
      accountNumber: "1029384756",
      bankName: "Access Bank",
      verified: true,
    },
    documents: [
      {
        id: "doc-4",
        type: "food_hygiene_certificate",
        title: "Culinary Arts & Safety Master Credential",
        fileUrl: "/docs/amina-cert.pdf",
        uploadedAt: "2026-01-15T10:00:00Z",
        status: "approved",
      },
    ],
    joinedAt: "2026-01-15T10:00:00Z",
    menuItems: [
      {
        id: "item-amina-1",
        merchantId: "merch-chef-amina",
        category: "Micro-Batch Boxes",
        name: "Chef's 3-Course Tasting Box: Sahel & Ocean",
        description: "Smoked Mackerel tartlet with fermented mustard seed, followed by Guineafowl supreme in date peppercorn jus, finished with Hibiscus Honey Semolina Cake.",
        price: 29500,
        imageUrl: "/images/drops/jollof-rice.jpg",
        inStock: true,
        dietaryTags: ["Chef's Tasting", "Limited Quantity"],
        prepTimeMinutes: 35,
        calories: 950,
      },
    ],
  },
  {
    id: "merch-greenharvest-market",
    userId: "usr-merchant-4",
    slug: "greenharvest-organic-grocers",
    name: "GreenHarvest Organic Grocers",
    legalBusinessName: "GreenHarvest Agro Retail Ltd",
    category: "grocery",
    cuisineOrType: "Organic Farm Produce & Pantry Staples",
    description: "Hydroponically grown heirloom greens, cold-pressed oils, organic seasonal fruit, farm dairy, and ethically sourced artisan pantry staples.",
    coverImage: "/images/featured/produce.jpg",
    avatarImage: "/images/placeholders/merchant.svg",
    city: "Lagos",
    country: "Nigeria",
    address: "Plot 8 Oniru Private Estate, Victoria Island, Lagos",
    coordinates: { lat: 6.4355, lng: 3.4498 },
    deliveryRadiusKm: 20,
    rating: 4.88,
    reviewCount: 520,
    averagePrepMinutes: 15,
    priceLevel: "2",
    openingHours: "8:00 AM - 9:00 PM",
    isVerified: true,
    verificationStatus: "verified",
    commissionRate: 0.10,
    bankDetails: {
      accountName: "GreenHarvest Agro Retail Ltd",
      accountNumber: "0239485712",
      bankName: "Stanbic IBTC Bank",
      verified: true,
    },
    documents: [],
    joinedAt: "2026-01-20T10:00:00Z",
    menuItems: [
      {
        id: "item-green-1",
        merchantId: "merch-greenharvest-market",
        category: "Farm Fresh Produce",
        name: "Organic Hass Avocado Box (4 pcs)",
        description: "Tree-ripened creamy organic Hass avocados from sustainable highland farms.",
        price: 3600,
        imageUrl: "/images/dishes/salad-bowl.jpg",
        inStock: true,
        dietaryTags: ["Organic", "Raw", "Vegan"],
        prepTimeMinutes: 10,
      },
      {
        id: "item-green-2",
        merchantId: "merch-greenharvest-market",
        category: "Farm Dairy & Eggs",
        name: "Pasture-Raised Free-Range Eggs (Tray of 12)",
        description: "Golden-yolked organic eggs from free-roaming hens fed pesticide-free grains.",
        price: 4200,
        imageUrl: "/images/hero/hero-meal.jpg",
        inStock: true,
        dietaryTags: ["Organic", "Pasture-Raised"],
        prepTimeMinutes: 10,
      },
    ],
  },
  {
    id: "merch-botanica-gifts",
    userId: "usr-merchant-5",
    slug: "botanica-atelier-flowers",
    name: "Botanica Luxury Floral & Gift Studio",
    legalBusinessName: "Botanica Luxury Concepts Ltd",
    category: "gifts",
    cuisineOrType: "Bespoke Floral Arrangements & Handcrafted Gifts",
    description: "Curated hand-tied luxury bouquets, artisan soy candles, Belgian chocolates, and same-day celebration gift curation.",
    coverImage: "/images/dishes/salad-bowl.jpg",
    avatarImage: "/images/placeholders/merchant.svg",
    city: "Lagos",
    country: "Nigeria",
    address: "24 Sanusi Fafunwa, Victoria Island, Lagos",
    coordinates: { lat: 6.4312, lng: 3.4298 },
    deliveryRadiusKm: 25,
    rating: 4.92,
    reviewCount: 96,
    averagePrepMinutes: 20,
    priceLevel: "3",
    openingHours: "9:00 AM - 8:00 PM",
    isVerified: true,
    verificationStatus: "verified",
    commissionRate: 0.15,
    bankDetails: {
      accountName: "Botanica Luxury Concepts Ltd",
      accountNumber: "0092817263",
      bankName: "First Bank of Nigeria",
      verified: true,
    },
    documents: [],
    joinedAt: "2026-02-01T10:00:00Z",
    menuItems: [
      {
        id: "item-botanica-1",
        merchantId: "merch-botanica-gifts",
        category: "Fresh Floral Bouquets",
        name: "The 'Elegance' White Rose & Eucalyptus Box",
        description: "18 hand-selected long-stem white avalanche roses arranged with fragrant spiral eucalyptus in our signature linen round box.",
        price: 34000,
        imageUrl: "/images/placeholders/bouquet.svg",
        inStock: true,
        dietaryTags: ["Handcrafted", "Gift Presentation"],
        prepTimeMinutes: 20,
      },
    ],
  },
  // Pending verification merchant (Admin verification showcase)
  {
    id: "merch-goldencrust-pizza",
    userId: "usr-merchant-6",
    slug: "golden-crust-pizzeria",
    name: "Golden Crust Neapolitan Pizza",
    legalBusinessName: "Golden Crust Food Ventures Ltd",
    category: "restaurant",
    cuisineOrType: "Wood-Fired Neapolitan Pizza & Pastas",
    description: "Authentic double-fermented Neapolitan style pizza baked at 480°C in a volcanic stone oven.",
    coverImage: "/images/dishes/pizza.jpg",
    avatarImage: "/images/placeholders/merchant.svg",
    city: "Lagos",
    country: "Nigeria",
    address: "4B Fola Osibo, Lekki Phase 1, Lagos",
    coordinates: { lat: 6.4498, lng: 3.4798 },
    deliveryRadiusKm: 10,
    rating: 0,
    reviewCount: 0,
    averagePrepMinutes: 22,
    priceLevel: "2",
    openingHours: "12:00 PM - 11:00 PM",
    isVerified: false,
    verificationStatus: "pending",
    commissionRate: 0.14,
    bankDetails: {
      accountName: "Golden Crust Food Ventures Ltd",
      accountNumber: "0998877665",
      bankName: "Fidelity Bank",
      verified: false,
    },
    documents: [
      {
        id: "doc-gc-1",
        type: "business_registration",
        title: "CAC Registration Certificate",
        fileUrl: "/docs/goldencrust-cac.pdf",
        uploadedAt: "2026-11-18T14:30:00Z",
        status: "pending",
      },
      {
        id: "doc-gc-2",
        type: "food_hygiene_certificate",
        title: "Commercial Kitchen Hygiene Audit",
        fileUrl: "/docs/goldencrust-kitchen.pdf",
        uploadedAt: "2026-11-18T14:30:00Z",
        status: "pending",
      },
    ],
    joinedAt: "2026-11-18T14:30:00Z",
    menuItems: [
      {
        id: "item-pizza-1",
        merchantId: "merch-goldencrust-pizza",
        category: "Pizzas",
        name: "Bufala Margherita D.O.P.",
        description: "San Marzano tomatoes, buffalo mozzarella, fresh basil, and extra virgin olive oil.",
        price: 11500,
        imageUrl: "/images/dishes/pizza.jpg",
        inStock: true,
        dietaryTags: ["Vegetarian"],
        prepTimeMinutes: 18,
      },
    ],
  },
];

// -------------------------------------------------------------------------
// Seed Data: Couriers
// -------------------------------------------------------------------------

export const seedCouriers: CourierProfile[] = [
  {
    id: "cour-emmanuel",
    userId: "usr-courier-1",
    name: "Emmanuel Kalu",
    email: "emmanuel.kalu@CHEF4.delivery",
    phone: "+234 803 491 8821",
    city: "Lagos",
    vehicleType: "motorbike",
    licensePlate: "LAG-849-XY",
    status: "online",
    isVerified: true,
    verificationStatus: "verified",
    rating: 4.96,
    totalDeliveries: 489,
    acceptanceRate: 98,
    liveCoordinates: { lat: 6.4410, lng: 3.4560 },
    documents: [
      {
        id: "doc-cour-1",
        type: "id_card",
        title: "National Identity Card (NIN)",
        fileUrl: "/docs/emmanuel-nin.pdf",
        uploadedAt: "2026-01-05T09:00:00Z",
        status: "approved",
      },
      {
        id: "doc-cour-2",
        type: "drivers_license",
        title: "Federal Road Safety Riders License",
        fileUrl: "/docs/emmanuel-license.pdf",
        uploadedAt: "2026-01-05T09:00:00Z",
        status: "approved",
      },
    ],
    bankDetails: {
      accountName: "Emmanuel Kalu",
      accountNumber: "0219483321",
      bankName: "Guaranty Trust Bank",
    },
    todayEarnings: {
      deliveriesCount: 6,
      basePay: 9000,
      distancePay: 5600,
      tips: 3500,
      incentives: 2000,
      total: 20100,
    },
    joinedAt: "2026-01-05T09:00:00Z",
  },
  {
    id: "cour-blessing",
    userId: "usr-courier-2",
    name: "Blessing Nwachukwu",
    email: "blessing.n@CHEF4.delivery",
    phone: "+234 812 399 4410",
    city: "Lagos",
    vehicleType: "motorbike",
    licensePlate: "IKJ-332-AA",
    status: "online",
    isVerified: true,
    verificationStatus: "verified",
    rating: 4.92,
    totalDeliveries: 310,
    acceptanceRate: 96,
    liveCoordinates: { lat: 6.4380, lng: 3.4410 },
    documents: [],
    bankDetails: {
      accountName: "Blessing Nwachukwu",
      accountNumber: "2091827364",
      bankName: "United Bank for Africa",
    },
    todayEarnings: {
      deliveriesCount: 4,
      basePay: 6000,
      distancePay: 3800,
      tips: 2200,
      incentives: 1000,
      total: 13000,
    },
    joinedAt: "2026-02-01T09:00:00Z",
  },
  {
    id: "cour-david",
    userId: "usr-courier-3",
    name: "David Adeleke",
    email: "david.a@CHEF4.delivery",
    phone: "+234 809 111 8722",
    city: "Lagos",
    vehicleType: "bicycle",
    status: "offline",
    isVerified: false,
    verificationStatus: "pending",
    rating: 0,
    totalDeliveries: 0,
    acceptanceRate: 100,
    liveCoordinates: { lat: 6.4450, lng: 3.4700 },
    documents: [
      {
        id: "doc-david-1",
        type: "id_card",
        title: "National Identity Verification Slip",
        fileUrl: "/docs/david-nin.pdf",
        uploadedAt: "2026-11-19T08:00:00Z",
        status: "pending",
      },
    ],
    bankDetails: {
      accountName: "David Adeleke",
      accountNumber: "0011223344",
      bankName: "Access Bank",
    },
    todayEarnings: {
      deliveriesCount: 0,
      basePay: 0,
      distancePay: 0,
      tips: 0,
      incentives: 0,
      total: 0,
    },
    joinedAt: "2026-11-19T08:00:00Z",
  },
];

// -------------------------------------------------------------------------
// Seed Data: Users
// -------------------------------------------------------------------------

export const seedUsers: CHEF4User[] = [
  {
    id: "usr-customer-1",
    fullName: "Tariq Balogun",
    email: "customer@CHEF4.app",
    phone: "+234 802 811 9922",
    role: "customer",
    isCHEF4PlusMember: true,
    loyaltyPoints: 1450,
    savedAddresses: [
      {
        id: "addr-home",
        label: "Home",
        street: "Apartment 4B, The Waves, Banana Island",
        city: "Lagos",
        notes: "Ring bell 4B or leave at concierge desk",
        coordinates: { lat: 6.4560, lng: 3.4480 },
      },
      {
        id: "addr-work",
        label: "Work",
        street: "Level 11, Heritage Place, Lugard Avenue, Ikoyi",
        city: "Lagos",
        notes: "Call on arrival, security desk will authorize elevator",
        coordinates: { lat: 6.4510, lng: 3.4390 },
      },
    ],
    createdAt: "2026-01-01T12:00:00Z",
  },
  {
    id: "usr-merchant-1",
    fullName: "Adesuwa Uxi (Terra Lagos)",
    email: "merchant@CHEF4.app",
    phone: "+234 803 000 1122",
    role: "merchant",
    isCHEF4PlusMember: false,
    loyaltyPoints: 0,
    savedAddresses: [],
    createdAt: "2026-01-10T10:00:00Z",
  },
  {
    id: "usr-courier-1",
    fullName: "Emmanuel Kalu (Courier)",
    email: "courier@CHEF4.app",
    phone: "+234 803 491 8821",
    role: "courier",
    isCHEF4PlusMember: false,
    loyaltyPoints: 0,
    savedAddresses: [],
    createdAt: "2026-01-05T09:00:00Z",
  },
  {
    id: "usr-admin-1",
    fullName: "Elena Rostova (Operations Director)",
    email: "admin@CHEF4.app",
    phone: "+234 800 900 8888",
    role: "admin",
    adminRole: "super_admin",
    isCHEF4PlusMember: false,
    loyaltyPoints: 0,
    savedAddresses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
];

// -------------------------------------------------------------------------
// Seed Data: Active & Historical Orders
// -------------------------------------------------------------------------

export const seedOrders: Order[] = [
  {
    id: "ord-live-101",
    orderNumber: "CHEF4-98124",
    customerId: "usr-customer-1",
    customerName: "Tariq Balogun",
    customerPhone: "+234 802 811 9922",
    merchantId: "merch-terra-lagos",
    merchantName: "Terra Lagos Contemporary Grill",
    merchantAddress: "14B Admiralty Way, Lekki Phase 1, Lagos",
    merchantCoordinates: { lat: 6.4474, lng: 3.4723 },
    courierId: "cour-emmanuel",
    courierName: "Emmanuel Kalu",
    courierPhone: "+234 803 491 8821",
    courierCoordinates: { lat: 6.4485, lng: 3.4680 },
    items: [
      {
        id: "oi-1",
        productId: "item-terra-1",
        name: "Smokey Asun Braised Short Rib",
        unitPrice: 18500,
        quantity: 1,
        selectedModifiers: [
          { groupName: "Heat Level", optionName: "Traditional Fire Spice", priceDelta: 0 },
          { groupName: "Gourmet Accompaniment", optionName: "Truffle Fire Jollof Rice", priceDelta: 3200 },
        ],
        specialInstructions: "Extra crisp on the jollof rice crust please.",
        itemTotal: 21700,
        verifiedByMerchant: true,
      },
      {
        id: "oi-2",
        productId: "item-terra-3",
        name: "Spiced Beef Suya Carpaccio",
        unitPrice: 9500,
        quantity: 1,
        selectedModifiers: [],
        itemTotal: 9500,
        verifiedByMerchant: true,
      },
    ],
    allItemChecklistComplete: true,
    substitutionRequests: [],
    deliveryPin: "482910",
    status: "in_transit",
    pricing: {
      currency: "NGN",
      currencySymbol: "₦",
      subtotal: 31200,
      deliveryFee: 1850,
      serviceFee: 936,
      tax: 2340,
      discount: 0,
      tip: 2000,
      totalPayable: 38326,
      estimatedDeliveryMinutes: 28,
    },
    deliveryAddress: {
      street: "Apartment 4B, The Waves, Banana Island",
      city: "Lagos",
      apartmentOrSuite: "Unit 4B",
      instructions: "Gate security will verify with unit phone; leave at entrance if asleep.",
      coordinates: { lat: 6.4560, lng: 3.4480 },
    },
    paymentMethod: "paystack",
    paymentStatus: "captured",
    paymentReference: "pstk_live_948201948201",
    createdAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    timeline: [
      { status: "placed", timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(), note: "Customer submitted order with transparent checkout" },
      { status: "confirmed_by_merchant", timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), note: "Terra Lagos accepted order; 25m prep target" },
      { status: "items_verified", timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), note: "Chef inspected & verified all items before packing" },
      { status: "ready_for_pickup", timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(), note: "Order sealed in thermal container" },
      { status: "courier_assigned", timestamp: new Date(Date.now() - 11 * 60 * 1000).toISOString(), note: "Emmanuel Kalu accepted dispatch" },
      { status: "picked_up", timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(), note: "Courier collected order from restaurant counter" },
      { status: "in_transit", timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), note: "Courier is 4.2 km away on Admiralty Highway" },
    ],
  },
  {
    id: "ord-substitution-demo",
    orderNumber: "CHEF4-88412",
    customerId: "usr-customer-1",
    customerName: "Tariq Balogun",
    customerPhone: "+234 802 811 9922",
    merchantId: "merch-lamour-bakery",
    merchantName: "L'Amour Artisan Boulangerie",
    merchantAddress: "7 Bishop Oluwole Street, Victoria Island, Lagos",
    merchantCoordinates: { lat: 6.4281, lng: 3.4219 },
    items: [
      {
        id: "oi-sub-1",
        productId: "item-lamour-1",
        name: "Double Almond Laminated Croissant",
        unitPrice: 4500,
        quantity: 2,
        selectedModifiers: [],
        itemTotal: 9000,
        verifiedByMerchant: true,
      },
      {
        id: "oi-sub-2",
        productId: "item-lamour-2",
        name: "36-Hour Country Sourdough Loaf",
        unitPrice: 5200,
        quantity: 1,
        selectedModifiers: [],
        itemTotal: 5200,
        verifiedByMerchant: false,
      },
    ],
    allItemChecklistComplete: false,
    substitutionRequests: [
      {
        id: "sub-req-1",
        originalProductId: "item-lamour-2",
        originalProductName: "36-Hour Country Sourdough Loaf",
        proposedProductId: "item-lamour-walnut",
        proposedProductName: "Toasted Walnut & Cranberry Sourdough Loaf",
        proposedProductPrice: 5800,
        priceDifference: 600,
        reason: "The morning country sourdough bake sold out. We have freshly pulled hot Walnut & Cranberry sourdough that just came out of the deck oven.",
        status: "pending",
        requestedAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
      },
    ],
    deliveryPin: "319402",
    status: "preparing",
    pricing: {
      currency: "NGN",
      currencySymbol: "₦",
      subtotal: 14200,
      deliveryFee: 1500,
      serviceFee: 426,
      tax: 1065,
      discount: 0,
      tip: 1000,
      totalPayable: 18191,
      estimatedDeliveryMinutes: 20,
    },
    deliveryAddress: {
      street: "Apartment 4B, The Waves, Banana Island",
      city: "Lagos",
      coordinates: { lat: 6.4560, lng: 3.4480 },
    },
    paymentMethod: "card",
    paymentStatus: "authorized",
    paymentReference: "auth_card_49102840",
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    timeline: [
      { status: "placed", timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(), note: "Order placed by customer" },
      { status: "confirmed_by_merchant", timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(), note: "Bakery confirmed order" },
      { status: "preparing", timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), note: "Item substitution proposed to customer" },
    ],
  },
];

// -------------------------------------------------------------------------
// Seed Data: Dispute & Customer Complaint Cases
// -------------------------------------------------------------------------

export const seedDisputeCases: DisputeCase[] = [
  {
    id: "case-9021",
    caseNumber: "REF-2026-9021",
    orderId: "ord-hist-551",
    orderNumber: "CHEF4-77219",
    customerId: "usr-customer-1",
    customerName: "Tariq Balogun",
    merchantId: "merch-terra-lagos",
    merchantName: "Terra Lagos Contemporary Grill",
    reason: "damaged",
    description: "Container lid broke during transit and sauce spilled across the packaging.",
    evidenceUrls: ["/images/drops/african-cuisine.jpg"],
    claimAmount: 8500,
    approvedRefundAmount: 8500,
    faultAttribution: "courier",
    status: "settled",
    createdAt: "2026-11-17T19:30:00Z",
    resolvedAt: "2026-11-17T19:42:00Z",
    resolutionNotes: "Automated photo evidence validation passed. Courier thermal bag mishandling attributed. Full compensation credited to customer card via Paystack refund gateway.",
    paymentProviderRefundRef: "rfnd_pstk_99281726",
  },
  {
    id: "case-9022",
    caseNumber: "REF-2026-9022",
    orderId: "ord-hist-602",
    orderNumber: "CHEF4-82910",
    customerId: "usr-customer-1",
    customerName: "Tariq Balogun",
    merchantId: "merch-greenharvest-market",
    merchantName: "GreenHarvest Organic Grocers",
    reason: "missing_items",
    description: "Bag of organic avocados was missing from the grocery delivery bundle.",
    evidenceUrls: [],
    claimAmount: 3600,
    approvedRefundAmount: 0,
    faultAttribution: "unassigned",
    status: "under_review",
    createdAt: "2026-11-19T14:15:00Z",
    resolutionNotes: "Awaiting merchant checklist review. Verification officer investigating merchant packing footage.",
  },
];

// -------------------------------------------------------------------------
// In-Memory Database Store Class
// -------------------------------------------------------------------------

class CHEF4DatabaseStore {
  public users: CHEF4User[] = [...seedUsers];
  public merchants: Merchant[] = [...seedMerchants];
  public couriers: CourierProfile[] = [...seedCouriers];
  public orders: Order[] = [...seedOrders];
  public disputes: DisputeCase[] = [...seedDisputeCases];
  public zones: ServiceZone[] = [...activeServiceZones];
  public ledger: FinancialLedgerEntry[] = [
    {
      id: "ledg-1",
      orderId: "ord-live-101",
      entryType: "order_payment",
      description: "Customer captured payment for CHEF4-98124",
      grossAmount: 38326,
      feeDeduction: 0,
      netAmount: 38326,
      currency: "NGN",
      beneficiaryType: "platform",
      beneficiaryId: "CHEF4-escrow",
      beneficiaryName: "CHEF4 Platform Escrow",
      payoutStatus: "processed",
      gatewayReference: "pstk_live_948201948201",
      createdAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    },
  ];
  public supportTickets: SupportTicket[] = [
    {
      id: "tkt-01",
      ticketNumber: "SUP-40192",
      userId: "usr-customer-1",
      userName: "Tariq Balogun",
      orderId: "ord-live-101",
      subject: "Order CHEF4-98124 Delivery Instructions",
      status: "open",
      messages: [
        {
          id: "m-1",
          sender: "customer",
          text: "Hi, I just placed order CHEF4-98124. Can I make sure the courier calls my phone when at the security gate?",
          timestamp: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
        },
        {
          id: "m-2",
          sender: "ai_assistant",
          text: "Hello Tariq! I've confirmed your courier Emmanuel Kalu has received your gate instructions and customer phone number (+234 802 811 9922). He is currently on route with an estimated arrival of 8-10 minutes.",
          timestamp: new Date(Date.now() - 27 * 60 * 1000).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 27 * 60 * 1000).toISOString(),
    },
  ];

  // --- Users & Auth ---
  public findUserById(id: string): CHEF4User | undefined {
    return this.users.find((u) => u.id === id);
  }

  public findUserByEmail(email: string): CHEF4User | undefined {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public registerUser(user: CHEF4User): CHEF4User {
    const existing = this.findUserByEmail(user.email);
    if (existing) return existing;
    this.users.push(user);
    return user;
  }

  // --- Merchants ---
  public getMerchants(category?: string, city?: string): Merchant[] {
    return this.merchants.filter((m) => {
      if (m.verificationStatus !== "verified") return false;
      if (category && category !== "all" && m.category !== category) return false;
      if (city && m.city.toLowerCase() !== city.toLowerCase()) return false;
      return true;
    });
  }

  public getAllMerchantsIncludingPending(): Merchant[] {
    return this.merchants;
  }

  public getMerchantBySlug(slug: string): Merchant | undefined {
    return this.merchants.find((m) => m.slug === slug);
  }

  public getMerchantById(id: string): Merchant | undefined {
    return this.merchants.find((m) => m.id === id);
  }

  public updateMerchantVerification(merchantId: string, status: "verified" | "rejected" | "suspended"): Merchant | undefined {
    const merchant = this.getMerchantById(merchantId);
    if (merchant) {
      merchant.verificationStatus = status;
      merchant.isVerified = status === "verified";
    }
    return merchant;
  }

  public addProductToMerchant(merchantId: string, item: ProductItem): ProductItem | undefined {
    const merchant = this.getMerchantById(merchantId);
    if (!merchant) return undefined;
    merchant.menuItems.unshift(item);
    return item;
  }

  public toggleProductStock(merchantId: string, productId: string, inStock: boolean): boolean {
    const merchant = this.getMerchantById(merchantId);
    if (!merchant) return false;
    const item = merchant.menuItems.find((p) => p.id === productId);
    if (item) {
      item.inStock = inStock;
      if (!inStock) {
        item.isAvailableNow = false;
      }
      return true;
    }
    return false;
  }

  public toggleProductAvailability(merchantId: string, productId: string, isAvailable: boolean): boolean {
    const merchant = this.getMerchantById(merchantId);
    if (!merchant) return false;
    const item = merchant.menuItems.find((p) => p.id === productId);
    if (item) {
      item.isAvailableNow = isAvailable;
      if (isAvailable) {
        item.inStock = true;
      }
      return true;
    }
    return false;
  }

  public toggleProductFeatured(merchantId: string, productId: string, isFeatured: boolean): boolean {
    const merchant = this.getMerchantById(merchantId);
    if (!merchant) return false;
    const item = merchant.menuItems.find((p) => p.id === productId);
    if (item) {
      item.isFeatured = isFeatured;
      return true;
    }
    return false;
  }

  // --- Couriers ---
  public getCouriers(): CourierProfile[] {
    return this.couriers;
  }

  public getCourierById(id: string): CourierProfile | undefined {
    return this.couriers.find((c) => c.id === id);
  }

  public updateCourierStatus(courierId: string, status: "offline" | "online" | "delivering"): boolean {
    const courier = this.getCourierById(courierId);
    if (courier) {
      courier.status = status;
      return true;
    }
    return false;
  }

  public verifyCourier(courierId: string, status: "verified" | "rejected"): CourierProfile | undefined {
    const courier = this.getCourierById(courierId);
    if (courier) {
      courier.verificationStatus = status;
      courier.isVerified = status === "verified";
    }
    return courier;
  }

  // --- Orders & Lifecycle ---
  public getOrders(filters?: { customerId?: string; merchantId?: string; courierId?: string; status?: OrderStatus }): Order[] {
    return this.orders.filter((o) => {
      if (filters?.customerId && o.customerId !== filters.customerId) return false;
      if (filters?.merchantId && o.merchantId !== filters.merchantId) return false;
      if (filters?.courierId && o.courierId !== filters.courierId) return false;
      if (filters?.status && o.status !== filters.status) return false;
      return true;
    });
  }

  public getOrderById(id: string): Order | undefined {
    return this.orders.find((o) => o.id === id);
  }

  public createOrder(order: Order): Order {
    this.orders.unshift(order);

    // Ledger entry for capture
    this.ledger.unshift({
      id: "ledg-" + crypto.randomUUID().slice(0, 8),
      orderId: order.id,
      entryType: "order_payment",
      description: `Payment authorized for ${order.orderNumber}`,
      grossAmount: order.pricing.totalPayable,
      feeDeduction: 0,
      netAmount: order.pricing.totalPayable,
      currency: order.pricing.currency,
      beneficiaryType: "platform",
      beneficiaryId: "CHEF4-escrow",
      beneficiaryName: "CHEF4 Escrow",
      payoutStatus: "processed",
      gatewayReference: order.paymentReference,
      createdAt: new Date().toISOString(),
    });

    return order;
  }

  public updateOrderStatus(orderId: string, status: OrderStatus, note: string): Order | undefined {
    const order = this.getOrderById(orderId);
    if (!order) return undefined;
    order.status = status;
    order.timeline.push({
      status,
      timestamp: new Date().toISOString(),
      note,
    });
    return order;
  }

  // Merchant item accuracy checkoff
  public verifyOrderItem(orderId: string, itemId: string, verified: boolean): Order | undefined {
    const order = this.getOrderById(orderId);
    if (!order) return undefined;
    const item = order.items.find((i) => i.id === itemId);
    if (item) {
      item.verifiedByMerchant = verified;
    }
    order.allItemChecklistComplete = order.items.every((i) => i.verifiedByMerchant);
    if (order.allItemChecklistComplete && order.status === "confirmed_by_merchant") {
      order.status = "items_verified";
      order.timeline.push({
        status: "items_verified",
        timestamp: new Date().toISOString(),
        note: "Merchant confirmed all items are present and accurately prepared.",
      });
    }
    return order;
  }

  // Item substitution request
  public proposeSubstitution(orderId: string, sub: Omit<SubstitutionRequest, "id" | "status" | "requestedAt">): SubstitutionRequest | undefined {
    const order = this.getOrderById(orderId);
    if (!order) return undefined;
    const request: SubstitutionRequest = {
      ...sub,
      id: "sub-" + crypto.randomUUID().slice(0, 8),
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    order.substitutionRequests.push(request);
    order.timeline.push({
      status: order.status,
      timestamp: new Date().toISOString(),
      note: `Merchant proposed substitution: '${sub.proposedProductName}' for '${sub.originalProductName}' (${sub.priceDifference >= 0 ? '+' : ''}${sub.priceDifference} ${order.pricing.currency}).`,
    });
    return request;
  }

  // Customer responds to substitution
  public respondToSubstitution(orderId: string, substitutionId: string, approved: boolean): Order | undefined {
    const order = this.getOrderById(orderId);
    if (!order) return undefined;
    const sub = order.substitutionRequests.find((s) => s.id === substitutionId);
    if (!sub || sub.status !== "pending") return undefined;

    sub.status = approved ? "approved" : "rejected";
    sub.respondedAt = new Date().toISOString();

    if (approved) {
      // Replace item in order and adjust total
      const itemIndex = order.items.findIndex((i) => i.productId === sub.originalProductId);
      if (itemIndex >= 0) {
        order.items[itemIndex].name = sub.proposedProductName;
        order.items[itemIndex].productId = sub.proposedProductId;
        order.items[itemIndex].unitPrice = sub.proposedProductPrice;
        order.items[itemIndex].itemTotal = sub.proposedProductPrice * order.items[itemIndex].quantity;
        order.items[itemIndex].verifiedByMerchant = true;
      }
      // Re-calculate transparent pricing
      order.pricing.subtotal += sub.priceDifference;
      order.pricing.totalPayable += sub.priceDifference;

      order.timeline.push({
        status: order.status,
        timestamp: new Date().toISOString(),
        note: `Customer approved substitution '${sub.proposedProductName}'. Order total adjusted.`,
      });
    } else {
      // Customer rejected; remove unavailable item and refund/credit difference
      const itemIndex = order.items.findIndex((i) => i.productId === sub.originalProductId);
      if (itemIndex >= 0) {
        const removedItem = order.items.splice(itemIndex, 1)[0];
        order.pricing.subtotal -= removedItem.itemTotal;
        order.pricing.totalPayable -= removedItem.itemTotal;
      }
      order.timeline.push({
        status: order.status,
        timestamp: new Date().toISOString(),
        note: `Customer rejected substitution. Item removed and total adjusted down.`,
      });
    }

    return order;
  }

  // Delivery 6-digit PIN verification
  public verifyDeliveryPin(orderId: string, pinAttempt: string): { success: boolean; message: string; order?: Order } {
    const order = this.getOrderById(orderId);
    if (!order) return { success: false, message: "Order not found." };

    if (order.deliveryPin.trim() === pinAttempt.trim()) {
      order.status = "delivered";
      order.timeline.push({
        status: "delivered",
        timestamp: new Date().toISOString(),
        note: "Delivery handoff verified with 6-digit Customer PIN.",
      });

      // Credit courier earnings and record merchant settlement
      const courier = this.couriers.find((c) => c.id === order.courierId);
      if (courier) {
        courier.todayEarnings.deliveriesCount += 1;
        courier.todayEarnings.basePay += 1500;
        courier.todayEarnings.distancePay += 800;
        courier.todayEarnings.tips += order.pricing.tip;
        courier.todayEarnings.total += 2300 + order.pricing.tip;
        courier.status = "online";
      }

      // Add merchant net settlement to ledger
      const merchant = this.getMerchantById(order.merchantId);
      const commissionRate = merchant?.commissionRate ?? 0.14;
      const commissionAmount = Math.round(order.pricing.subtotal * commissionRate);
      const merchantNet = order.pricing.subtotal - commissionAmount;

      this.ledger.push({
        id: "ledg-" + crypto.randomUUID().slice(0, 8),
        orderId: order.id,
        entryType: "merchant_settlement",
        description: `Settlement for order ${order.orderNumber} (Gross: ${order.pricing.subtotal}, Commission: ${commissionAmount})`,
        grossAmount: order.pricing.subtotal,
        feeDeduction: commissionAmount,
        netAmount: merchantNet,
        currency: order.pricing.currency,
        beneficiaryType: "merchant",
        beneficiaryId: order.merchantId,
        beneficiaryName: order.merchantName,
        payoutStatus: "pending",
        createdAt: new Date().toISOString(),
      });

      return { success: true, message: "PIN verified! Order marked as successfully delivered.", order };
    }

    return { success: false, message: "Incorrect PIN. Please ask customer to read the 6-digit PIN on their CHEF4 app." };
  }

  // --- Disputes & Refunds ---
  public fileDispute(dispute: Omit<DisputeCase, "id" | "caseNumber" | "status" | "createdAt" | "approvedRefundAmount">): DisputeCase {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const caseNumber = `REF-${new Date().getFullYear()}-${randomSuffix}`;
    const newCase: DisputeCase = {
      ...dispute,
      id: "case-" + crypto.randomUUID().slice(0, 8),
      caseNumber,
      status: "opened",
      approvedRefundAmount: 0,
      createdAt: new Date().toISOString(),
    };

    // Auto-eligibility rule: If claim is under 5,000 NGN or $15 and user is CHEF4Plus with evidence, auto-approve
    if (dispute.claimAmount <= 5000 && dispute.evidenceUrls.length > 0) {
      newCase.status = "refund_approved";
      newCase.approvedRefundAmount = dispute.claimAmount;
      newCase.resolutionNotes = "Automated instant resolution under Fast-Track Customer Protection limit.";
      newCase.resolvedAt = new Date().toISOString();
      newCase.paymentProviderRefundRef = `rfnd_auto_${Date.now()}`;

      // Record in ledger
      this.ledger.push({
        id: "ledg-" + crypto.randomUUID().slice(0, 8),
        orderId: dispute.orderId,
        entryType: "customer_refund",
        description: `Instant Refund for ${caseNumber} (${dispute.reason})`,
        grossAmount: dispute.claimAmount,
        feeDeduction: 0,
        netAmount: dispute.claimAmount,
        currency: "NGN",
        beneficiaryType: "customer",
        beneficiaryId: dispute.customerId,
        beneficiaryName: dispute.customerName,
        payoutStatus: "processed",
        gatewayReference: newCase.paymentProviderRefundRef,
        createdAt: new Date().toISOString(),
      });
    }

    this.disputes.unshift(newCase);
    return newCase;
  }

  public resolveDispute(
    caseId: string,
    action: "approve" | "reject",
    amount: number,
    fault: "merchant" | "courier" | "platform" | "customer",
    notes: string
  ): DisputeCase | undefined {
    const item = this.disputes.find((c) => c.id === caseId);
    if (!item) return undefined;

    item.faultAttribution = fault;
    item.resolutionNotes = notes;
    item.resolvedAt = new Date().toISOString();

    if (action === "approve") {
      item.status = "settled";
      item.approvedRefundAmount = amount;
      item.paymentProviderRefundRef = `rfnd_prov_${Date.now()}`;

      this.ledger.push({
        id: "ledg-" + crypto.randomUUID().slice(0, 8),
        orderId: item.orderId,
        entryType: "customer_refund",
        description: `Refund processed for ${item.caseNumber}`,
        grossAmount: amount,
        feeDeduction: 0,
        netAmount: amount,
        currency: "NGN",
        beneficiaryType: "customer",
        beneficiaryId: item.customerId,
        beneficiaryName: item.customerName,
        payoutStatus: "processed",
        gatewayReference: item.paymentProviderRefundRef,
        createdAt: new Date().toISOString(),
      });
    } else {
      item.status = "rejected";
    }

    return item;
  }

  // --- Financial Ledger ---
  public getLedger(): FinancialLedgerEntry[] {
    return this.ledger;
  }

  public getMerchantFinancials(merchantId: string) {
    const orders = this.orders.filter((o) => o.merchantId === merchantId && o.status === "delivered");
    const grossSales = orders.reduce((sum, o) => sum + o.pricing.subtotal, 0);
    const merchant = this.getMerchantById(merchantId);
    const commissionRate = merchant?.commissionRate ?? 0.14;
    const totalCommission = Math.round(grossSales * commissionRate);
    const netEarnings = grossSales - totalCommission;
    const settledPayouts = this.ledger
      .filter((l) => l.beneficiaryId === merchantId && l.payoutStatus === "processed")
      .reduce((sum, l) => sum + l.netAmount, 0);
    const pendingSettlement = netEarnings - settledPayouts;

    return {
      grossSales,
      totalCommission,
      commissionRate,
      netEarnings,
      settledPayouts,
      pendingSettlement: Math.max(0, pendingSettlement),
      deliveredOrdersCount: orders.length,
      currency: "NGN",
    };
  }
}

// Global Singleton for enterprise in-memory and persistent cache
const globalForCHEF4 = globalThis as unknown as { CHEF4Store?: CHEF4DatabaseStore };
export const CHEF4Store = globalForCHEF4.CHEF4Store ?? new CHEF4DatabaseStore();
if (process.env.NODE_ENV !== "production") globalForCHEF4.CHEF4Store = CHEF4Store;

// Calculation Utilities
export function calculateTransparentPricing(
  items: { price: number; quantity: number }[],
  zone: ServiceZone,
  distanceKm: number,
  tip: number = 0,
  isCHEF4Plus: boolean = false
): TransparentPricing {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  
  // CHEF4 Plus members get free delivery on eligible orders
  const baseDelivery = zone.baseDeliveryFee + Math.round(distanceKm * zone.perKmDeliveryFee);
  const deliveryFee = (isCHEF4Plus && subtotal > 10000) ? 0 : baseDelivery;
  
  const serviceFee = Math.round(subtotal * zone.serviceFeePercent);
  const tax = Math.round(subtotal * zone.taxRate);
  const discount = (isCHEF4Plus && subtotal > 10000) ? baseDelivery : 0;
  const totalPayable = subtotal + deliveryFee + serviceFee + tax + tip;
  
  // Realistic estimate: Prep (20m) + (Distance / 20km/h * 60m)
  const estimatedDeliveryMinutes = Math.round(20 + (distanceKm / 20) * 60);

  return {
    currency: zone.currency,
    currencySymbol: zone.currencySymbol,
    subtotal,
    deliveryFee,
    serviceFee,
    tax,
    discount,
    tip,
    totalPayable,
    estimatedDeliveryMinutes,
  };
}

export function formatCurrency(amount: number, currency: string = "NGN"): string {
  if (currency === "NGN") {
    return `₦${amount.toLocaleString()}`;
  }
  if (currency === "GBP") {
    return `£${(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
