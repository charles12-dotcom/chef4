export type SubscriptionTier = {
  name: string;
  monthlyPrice: number;
  description: string;
  perks: string[];
};

export type Drop = {
  id: string;
  title: string;
  remaining: number;
  capacity: number;
  price: number;
  deliveryWindow: string;
  radiusKm: number;
  status: "open" | "locked" | "fulfilled";
  description: string;
};

export type ChefProfile = {
  id: string;
  slug: string;
  name: string;
  city: string;
  cuisine: string;
  bio: string;
  rating: number;
  subscribers: number;
  verified: boolean;
  tags: string[];
  subscriptionTiers: SubscriptionTier[];
  currentDrop: Drop;
};

export const sampleChefs: ChefProfile[] = [
  {
    id: "chef-adesuwa",
    slug: "adesuwa-uxi",
    name: "Adesuwa Uxi",
    city: "Lagos",
    cuisine: "West African fine dining",
    bio: "A chef blending century-old Nigerian flavours with modern plating and intimate storytelling.",
    rating: 4.9,
    subscribers: 2480,
    verified: true,
    tags: ["chef-run delivery", "limited drops", "live kitchen"],
    subscriptionTiers: [
      {
        name: "Inner Circle",
        monthlyPrice: 12,
        description: "Global access to live kitchen sessions and recipe notes.",
        perks: ["Early access to drops", "Recipe uploads", "Priority booking"],
      },
      {
        name: "Local Dining Pass",
        monthlyPrice: 18,
        description: "Local subscribers get delivery windows and priority seats.",
        perks: ["Local delivery access", "Priority order queue", "Chef Q&A"],
      },
    ],
    currentDrop: {
      id: "drop-2026-10-29",
      title: "Pepper Soup & Suya Tasting Menu",
      remaining: 12,
      capacity: 18,
      price: 32,
      deliveryWindow: "7:30 PM - 9:00 PM",
      radiusKm: 12,
      status: "open",
      description: "A chef-led tasting menu built for small-batch, high-quality delivery.",
    },
  },
  {
    id: "chef-kumi",
    slug: "kumi-maduka",
    name: "Kumi Maduka",
    city: "Abuja",
    cuisine: "Japanese fusion",
    bio: "Modern Japanese plates reimagined with local ingredients and a slow, intentional service model.",
    rating: 4.8,
    subscribers: 1820,
    verified: true,
    tags: ["premium set menus", "small batch", "chef community"],
    subscriptionTiers: [
      {
        name: "Chef Table",
        monthlyPrice: 15,
        description: "Private access to seasonal menus and stream announcements.",
        perks: ["Behind-the-scenes cooking", "Early drop notes", "Monthly tasting board"],
      },
      {
        name: "City Circle",
        monthlyPrice: 20,
        description: "Delivery inside the city radius with elevated service.",
        perks: ["Local route priority", "Chef updates", "One free reserve per month"],
      },
    ],
    currentDrop: {
      id: "drop-2026-10-31",
      title: "Kaiseki Mini Set",
      remaining: 9,
      capacity: 15,
      price: 38,
      deliveryWindow: "6:00 PM - 8:00 PM",
      radiusKm: 15,
      status: "open",
      description: "A limited seasonal menu designed for close control and premium timing.",
    },
  },
  {
    id: "chef-zoe",
    slug: "zoe-omorodion",
    name: "Zoe Omorodion",
    city: "Accra",
    cuisine: "Ghanaian seasonal comfort",
    bio: "Creates premium comfort food stories with a focus on low-waste cooking and strong community ties.",
    rating: 4.7,
    subscribers: 1430,
    verified: false,
    tags: ["seasonal menu", "community support", "home kitchen"],
    subscriptionTiers: [
      {
        name: "Club Access",
        monthlyPrice: 9,
        description: "Monthly community subscription with exclusive menu previews.",
        perks: ["Private menu previews", "Live kitchen access", "Member chat"],
      },
      {
        name: "Delivery Circle",
        monthlyPrice: 16,
        description: "Subscribers inside the city radius get pre-reservation support.",
        perks: ["Priority local delivery", "Seasonal recipe packs", "Member requests"],
      },
    ],
    currentDrop: {
      id: "drop-2026-11-02",
      title: "Harvest Comfort Box",
      remaining: 6,
      capacity: 14,
      price: 28,
      deliveryWindow: "5:30 PM - 7:30 PM",
      radiusKm: 10,
      status: "open",
      description: "Comfort-forward seasonal menu built around local produce and small-run fulfillment.",
    },
  },
];
