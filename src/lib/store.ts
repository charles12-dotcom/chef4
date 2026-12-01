import { getDb } from "./db.ts";

export type StoredUser = {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: "fan" | "chef" | "admin";
  createdAt: string;
};

export type StoredChef = {
  id: string;
  userId: string;
  slug: string;
  name: string;
  city: string;
  cuisine: string;
  bio: string;
  verified: boolean;
  deliveryRadiusKm: number;
  createdAt: string;
};

export type StoredDrop = {
  id: string;
  chefId: string;
  title: string;
  description: string;
  price: number;
  capacity: number;
  remaining: number;
  status: "draft" | "open" | "locked" | "fulfilled";
  deliveryWindow: string;
  radiusKm: number;
  createdAt: string;
};

export type StoredSubscription = {
  id: string;
  chefId: string;
  fanId: string;
  tier: string;
  status: "active" | "cancelled";
  startedAt: string;
};

export type StoredDropClaim = {
  id: string;
  dropId: string;
  chefId: string;
  fanId: string;
  quantity: number;
  status: "reserved" | "cancelled" | "fulfilled";
  createdAt: string;
};

export type DropClaimResult =
  | { ok: true; claim: StoredDropClaim; drop: StoredDrop }
  | { ok: false; message: string; remaining: number };

export type FanDashboardSubscription = {
  id: string;
  chefId: string;
  chefName: string | null;
  tier: string;
  status: "active" | "cancelled";
  startedAt: string;
};

export type FanDashboardReservation = {
  id: string;
  dropId: string;
  chefId: string;
  chefName: string | null;
  dropTitle: string | null;
  quantity: number;
  status: "reserved" | "cancelled" | "fulfilled";
  createdAt: string;
};

export type FanDashboardSnapshot = {
  subscriptions: FanDashboardSubscription[];
  reservations: FanDashboardReservation[];
  summary: {
    totalSubscriptions: number;
    totalReservedDrops: number;
    activeSubscriptions: number;
  };
};

export const DEMO_TIMESTAMP = "2024-01-01T00:00:00.000Z";

export const memoryStore = {
  users: [] as StoredUser[],
  chefs: [] as StoredChef[],
  drops: [] as StoredDrop[],
  subscriptions: [] as StoredSubscription[],
  dropClaims: [] as StoredDropClaim[],
};

async function getUsersCollection() {
  const db = await getDb();
  return db?.collection<StoredUser>("users") ?? null;
}

async function getChefsCollection() {
  const db = await getDb();
  return db?.collection<StoredChef>("chefs") ?? null;
}

async function getDropsCollection() {
  const db = await getDb();
  return db?.collection<StoredDrop>("drops") ?? null;
}

async function getSubscriptionsCollection() {
  const db = await getDb();
  return db?.collection<StoredSubscription>("subscriptions") ?? null;
}

async function getDropClaimsCollection() {
  const db = await getDb();
  return db?.collection<StoredDropClaim>("dropClaims") ?? null;
}

export async function createUserRecord(user: StoredUser): Promise<StoredUser> {
  const userCollection = await getUsersCollection();
  if (userCollection) {
    const existing = await userCollection.findOne({ email: user.email.toLowerCase() });
    if (existing) return existing as StoredUser;
    await userCollection.insertOne({ ...user, email: user.email.toLowerCase() });
    return user;
  }

  const existing = memoryStore.users.find((entry) => entry.email.toLowerCase() === user.email.toLowerCase());
  if (existing) return existing;

  memoryStore.users.push(user);
  return user;
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const userCollection = await getUsersCollection();
  if (userCollection) {
    return (await userCollection.findOne({ email: email.toLowerCase() })) as StoredUser | null;
  }

  return memoryStore.users.find((entry) => entry.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function createChefRecord(chef: StoredChef): Promise<StoredChef> {
  const chefCollection = await getChefsCollection();
  if (chefCollection) {
    const existing = await chefCollection.findOne({ slug: chef.slug });
    if (existing) return existing as StoredChef;
    await chefCollection.insertOne(chef);
    return chef;
  }

  const existing = memoryStore.chefs.find((entry) => entry.slug === chef.slug);
  if (existing) return existing;

  memoryStore.chefs.push(chef);
  return chef;
}

export async function findChefBySlug(slug: string): Promise<StoredChef | null> {
  const chefCollection = await getChefsCollection();
  if (chefCollection) {
    return (await chefCollection.findOne({ slug })) as StoredChef | null;
  }

  return memoryStore.chefs.find((entry) => entry.slug === slug) ?? null;
}

export async function findChefById(id: string): Promise<StoredChef | null> {
  const chefCollection = await getChefsCollection();
  if (chefCollection) {
    return (await chefCollection.findOne({ id })) as StoredChef | null;
  }

  return memoryStore.chefs.find((entry) => entry.id === id) ?? null;
}

export async function findChefByUserId(userId: string): Promise<StoredChef | null> {
  const chefCollection = await getChefsCollection();
  if (chefCollection) {
    return (await chefCollection.findOne({ userId })) as StoredChef | null;
  }

  return memoryStore.chefs.find((entry) => entry.userId === userId) ?? null;
}

export async function listChefs(): Promise<StoredChef[]> {
  const chefCollection = await getChefsCollection();
  if (chefCollection) {
    return (await chefCollection.find({}).toArray()) as StoredChef[];
  }

  return memoryStore.chefs;
}

export async function listDropsByChef(chefId: string): Promise<StoredDrop[]> {
  const dropsCollection = await getDropsCollection();
  if (dropsCollection) {
    return (await dropsCollection.find({ chefId }).toArray()) as StoredDrop[];
  }

  return memoryStore.drops.filter((entry) => entry.chefId === chefId);
}

export async function createDropRecord(drop: StoredDrop): Promise<StoredDrop> {
  const dropsCollection = await getDropsCollection();
  if (dropsCollection) {
    await dropsCollection.insertOne(drop);
    return drop;
  }

  memoryStore.drops.unshift(drop);
  return drop;
}

export async function listDrops(): Promise<StoredDrop[]> {
  const dropsCollection = await getDropsCollection();
  if (dropsCollection) {
    return (await dropsCollection.find({}).toArray()) as StoredDrop[];
  }

  return memoryStore.drops;
}

export async function findDropById(id: string): Promise<StoredDrop | null> {
  const dropsCollection = await getDropsCollection();
  if (dropsCollection) {
    return (await dropsCollection.findOne({ id })) as StoredDrop | null;
  }

  return memoryStore.drops.find((entry) => entry.id === id) ?? null;
}

export async function claimDropPortions({
  dropId,
  fanId,
  quantity,
  createdAt,
}: {
  dropId: string;
  fanId: string;
  quantity: number;
  createdAt: string;
}): Promise<DropClaimResult> {
  const dropsCollection = await getDropsCollection();
  const claimsCollection = await getDropClaimsCollection();

  if (dropsCollection && claimsCollection) {
    const drop = await dropsCollection.findOneAndUpdate(
      { id: dropId, status: "open", remaining: { $gte: quantity } },
      { $inc: { remaining: -quantity } },
      { returnDocument: "after" },
    ) as StoredDrop | null;

    if (!drop) {
      const existingDrop = await dropsCollection.findOne({ id: dropId }) as StoredDrop | null;
      return {
        ok: false,
        message: existingDrop ? "This drop no longer has enough portions available" : "Drop not found",
        remaining: existingDrop?.remaining ?? 0,
      };
    }

    const claim: StoredDropClaim = {
      id: crypto.randomUUID(),
      dropId,
      chefId: drop.chefId,
      fanId,
      quantity,
      status: "reserved",
      createdAt,
    };
    await claimsCollection.insertOne(claim);
    return { ok: true, claim, drop };
  }

  const drop = memoryStore.drops.find((entry) => entry.id === dropId);
  if (!drop) {
    return { ok: false, message: "Drop not found", remaining: 0 };
  }

  if (drop.status !== "open") {
    return { ok: false, message: "This drop is not open for reservations", remaining: drop.remaining };
  }

  if (drop.remaining < quantity) {
    return { ok: false, message: "This drop no longer has enough portions available", remaining: drop.remaining };
  }

  drop.remaining -= quantity;
  const claim: StoredDropClaim = {
    id: crypto.randomUUID(),
    dropId,
    chefId: drop.chefId,
    fanId,
    quantity,
    status: "reserved",
    createdAt,
  };
  memoryStore.dropClaims.push(claim);
  return { ok: true, claim, drop };
}

export async function listDropClaimsByFan(fanId: string): Promise<StoredDropClaim[]> {
  const claimsCollection = await getDropClaimsCollection();
  if (claimsCollection) {
    return (await claimsCollection.find({ fanId }).toArray()) as StoredDropClaim[];
  }

  return memoryStore.dropClaims.filter((entry) => entry.fanId === fanId);
}

export async function listDropClaimsByChef(chefId: string): Promise<StoredDropClaim[]> {
  const claimsCollection = await getDropClaimsCollection();
  if (claimsCollection) {
    return (await claimsCollection.find({ chefId }).toArray()) as StoredDropClaim[];
  }

  return memoryStore.dropClaims.filter((entry) => entry.chefId === chefId);
}

export async function createDropClaimRecord(claim: StoredDropClaim): Promise<StoredDropClaim> {
  const claimsCollection = await getDropClaimsCollection();
  if (claimsCollection) {
    await claimsCollection.insertOne(claim);
    return claim;
  }

  memoryStore.dropClaims.push(claim);
  return claim;
}

export async function createSubscriptionRecord(subscription: StoredSubscription): Promise<StoredSubscription> {
  const subscriptionCollection = await getSubscriptionsCollection();
  if (subscriptionCollection) {
    await subscriptionCollection.insertOne(subscription);
    return subscription;
  }

  memoryStore.subscriptions.push(subscription);
  return subscription;
}

export async function listSubscriptions(): Promise<StoredSubscription[]> {
  const subscriptionCollection = await getSubscriptionsCollection();
  if (subscriptionCollection) {
    return (await subscriptionCollection.find({}).toArray()) as StoredSubscription[];
  }

  return memoryStore.subscriptions;
}

export async function listSubscriptionsByChef(chefId: string): Promise<StoredSubscription[]> {
  const subscriptionCollection = await getSubscriptionsCollection();
  if (subscriptionCollection) {
    return (await subscriptionCollection.find({ chefId }).toArray()) as StoredSubscription[];
  }

  return memoryStore.subscriptions.filter((entry) => entry.chefId === chefId);
}

export async function listSubscriptionsByFan(fanId: string): Promise<StoredSubscription[]> {
  const subscriptionCollection = await getSubscriptionsCollection();
  if (subscriptionCollection) {
    return (await subscriptionCollection.find({ fanId }).toArray()) as StoredSubscription[];
  }

  return memoryStore.subscriptions.filter((entry) => entry.fanId === fanId);
}

export async function findActiveSubscription(fanId: string, chefId: string): Promise<StoredSubscription | null> {
  const subscriptionCollection = await getSubscriptionsCollection();
  if (subscriptionCollection) {
    return (await subscriptionCollection.findOne({ fanId, chefId, status: "active" })) as StoredSubscription | null;
  }

  return memoryStore.subscriptions.find(
    (entry) => entry.fanId === fanId && entry.chefId === chefId && entry.status === "active",
  ) ?? null;
}

export async function getFanDashboardSnapshot(fanId: string): Promise<FanDashboardSnapshot> {
  const subscriptions = await listSubscriptionsByFan(fanId);
  const reservations = await listDropClaimsByFan(fanId);

  const subscriptionEntries = await Promise.all(
    subscriptions.map(async (subscription) => {
      const chef = await findChefById(subscription.chefId);
      return {
        id: subscription.id,
        chefId: subscription.chefId,
        chefName: chef?.name ?? null,
        tier: subscription.tier,
        status: subscription.status,
        startedAt: subscription.startedAt,
      } satisfies FanDashboardSubscription;
    }),
  );

  const reservationEntries = await Promise.all(
    reservations.map(async (reservation) => {
      const chef = await findChefById(reservation.chefId);
      const drop = await findDropById(reservation.dropId);
      return {
        id: reservation.id,
        dropId: reservation.dropId,
        chefId: reservation.chefId,
        chefName: chef?.name ?? null,
        dropTitle: drop?.title ?? null,
        quantity: reservation.quantity,
        status: reservation.status,
        createdAt: reservation.createdAt,
      } satisfies FanDashboardReservation;
    }),
  );

  return {
    subscriptions: subscriptionEntries,
    reservations: reservationEntries,
    summary: {
      totalSubscriptions: subscriptionEntries.length,
      totalReservedDrops: reservationEntries.length,
      activeSubscriptions: subscriptionEntries.filter((subscription) => subscription.status === "active").length,
    },
  };
}

export async function seedDemoUsers() {
  const demos = [
    {
      id: "user-demo-chef",
      fullName: "Adesuwa Uxi",
      email: "chef@chef4.app",
      passwordHash: "$2a$12$P3N0M6fI9I6m6z4Afn4O9eMx4QKZV3pX7S7qTg3j8b2Ue7Z3xOZ2",
      role: "chef" as const,
      createdAt: DEMO_TIMESTAMP,
    },
    {
      id: "user-demo-fan",
      fullName: "Tobi Okafor",
      email: "fan@chef4.app",
      passwordHash: "$2a$12$P3N0M6fI9I6m6z4Afn4O9eMx4QKZV3pX7S7qTg3j8b2Ue7Z3xOZ2",
      role: "fan" as const,
      createdAt: DEMO_TIMESTAMP,
    },
  ];

  for (const user of demos) {
    await createUserRecord(user);
  }
}

export async function seedDemoChef() {
  await seedDemoUsers();
  if (await findChefByUserId("user-demo-chef")) return;

  const chef = {
    id: "chef-demo-1",
    userId: "user-demo-chef",
    slug: "adesuwa-uxi",
    name: "Adesuwa Uxi",
    city: "Lagos",
    cuisine: "West African fine dining",
    bio: "Premium chef channel focused on live menus, local delivery, and a direct community relationship.",
    verified: true,
    deliveryRadiusKm: 12,
    createdAt: DEMO_TIMESTAMP,
  };

  await createChefRecord(chef);

  const drop = {
    id: "drop-demo-1",
    chefId: "chef-demo-1",
    title: "Pepper Soup & Suya Tasting Menu",
    description: "A small-batch tasting menu designed for premium, scheduled delivery.",
    price: 32,
    capacity: 18,
    remaining: 12,
    status: "open" as const,
    deliveryWindow: "7:30 PM - 9:00 PM",
    radiusKm: 12,
    createdAt: DEMO_TIMESTAMP,
  };

  await createDropRecord(drop);

  const subscription = {
    id: "sub-demo-1",
    chefId: "chef-demo-1",
    fanId: "user-demo-fan",
    tier: "Inner Circle",
    status: "active" as const,
    startedAt: DEMO_TIMESTAMP,
  };

  await createSubscriptionRecord(subscription);

  const existingFanClaim = (await listDropClaimsByFan("user-demo-fan")).find((claim) => claim.dropId === "drop-demo-1");
  if (!existingFanClaim) {
    await createDropClaimRecord({
      id: "claim-demo-1",
      dropId: "drop-demo-1",
      chefId: "chef-demo-1",
      fanId: "user-demo-fan",
      quantity: 2,
      status: "reserved",
      createdAt: DEMO_TIMESTAMP,
    });
  }
}
