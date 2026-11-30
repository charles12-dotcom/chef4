import { MongoClient, ObjectId, type Db } from "mongodb";
import { env } from "./env";

export { ObjectId };

export type Role = "fan" | "chef" | "courier" | "admin";

export interface SavedAddress {
  id: string;
  label: "Home" | "Work" | "Other";
  street: string;
  city: string;
  notes?: string;
  isDefault?: boolean;
  coordinates: { lat: number; lng: number };
}

export interface UserPreferences {
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  pushNotifications?: boolean;
}

export interface User {
  _id: ObjectId;
  email: string;
  name: string;
  fullName?: string;
  phone?: string;
  passwordHash: string;
  role: Role;
  country: string;
  isCHEF4PlusMember?: boolean;
  merchantId?: string;
  savedAddresses?: SavedAddress[];
  preferences?: UserPreferences;
  disabled?: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

export interface Tier {
  id: string;
  name: string;
  priceUsdCents: number;
  perks: string[];
}

export interface Chef {
  _id: ObjectId;
  userId: ObjectId;
  slug: string;
  displayName: string;
  bio: string;
  city: string;
  base: { lat: number; lng: number };
  deliveryRadiusKm: number;
  verification: { status: "unverified" | "pending" | "verified" | "rejected"; licenceKey?: string; handlerCertKey?: string };
  tiers: Tier[];
  createdAt: Date;
}

export interface Drop {
  _id: ObjectId;
  chefId: ObjectId;
  title: string;
  description: string;
  allergens: string[];
  priceMinor: number;
  deliveryFeeMinor: number;
  currency: "NGN";
  totalPortions: number;
  remaining: number;
  status: "scheduled" | "live" | "closed" | "cancelled";
  scheduledFor: Date;
  earlyMinutes: number;
  earlyAccessAt?: Date;
  publicAt?: Date;
  createdAt: Date;
}

export type OrderStatus = "pending_payment" | "paid" | "packed" | "out_for_delivery" | "delivered" | "disputed" | "refunded" | "expired";

export interface OrderTimelineEvent {
  status: OrderStatus;
  at: Date;
  note?: string;
}

export interface Order {
  _id: ObjectId;
  dropId?: ObjectId;
  chefId?: ObjectId;
  merchantId?: string;
  merchantName?: string;
  commissionRate?: number;
  deliveryFeeMinor?: number;
  courierPayoutMinor?: number;
  items?: { productId: string; name: string; unitPriceMinor: number; quantity: number; modifiers: string[]; specialInstructions?: string }[];
  fanId: ObjectId;
  status: OrderStatus;
  active: boolean;
  amountMinor: number;
  platformFeeMinor: number;
  currency: "NGN";
  reference: string;
  expiresAt: Date;
  address: { line: string; lat: number; lng: number };
  evidence: { packingPhotoKey?: string; tagCode?: string; handoffPhotoKey?: string; gps?: { lat: number; lng: number }; routeIndex?: number };
  timeline?: OrderTimelineEvent[];
  releasedMinor?: number;
  dispute?: { reason: string; fault?: "chef" | "courier" | "customer"; openedAt: Date; resolvedAt?: Date };
  createdAt: Date;
  paidAt?: Date;
  deliveredAt?: Date;
}

export interface Subscription {
  _id: ObjectId;
  fanId: ObjectId;
  chefId: ObjectId;
  tierId: string;
  periodEnd: Date;
  createdAt: Date;
}

export interface LedgerEntry {
  _id: ObjectId | string;
  chefId?: ObjectId;
  merchantId?: string;
  orderId?: ObjectId;
  kind: "hold" | "release" | "clawback" | "platform_cost" | "subscription" | "platform_fee";
  amountMinor: number;
  currency: string;
  at: Date;
}

export interface AuditEntry {
  _id: ObjectId;
  actorId: ObjectId;
  action: string;
  target: string;
  at: Date;
}

export interface CourierProfile {
  _id: ObjectId;
  userId: ObjectId;
  fullName: string;
  phone: string;
  vehicleType: "bicycle" | "motorbike" | "car" | "van";
  licensePlate?: string;
  city: string;
  country: string;
  location?: { lat: number; lng: number };
  status: "offline" | "online" | "delivering";
  verificationStatus: "pending" | "verified" | "rejected";
  bankAccount?: { accountName: string; accountNumberMasked: string; bankName: string };
  createdAt: Date;
  updatedAt: Date;
}

export interface MerchantReceiptEntry {
  _id: ObjectId | string;
  merchantId: string;
  orderId: ObjectId;
  reference: string;
  grossAmountMinor: number;
  commissionMinor: number;
  deliveryFeeMinor: number;
  courierPayoutMinor: number;
  netAmountMinor: number;
  currency: "NGN";
  paidAt: Date;
}

const g = globalThis as unknown as { _mc?: Promise<MongoClient>; _idx?: Promise<void>; _memoryCollections?: Record<string, Map<string, unknown>> };

function getMemoryDocValue(doc: Record<string, unknown>, path: string) {
  return path.split(".").reduce<unknown>((acc, key) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[key] : undefined), doc);
}

function matchesMemoryQuery(doc: Record<string, unknown>, query: Record<string, unknown> = {}): boolean {
  for (const [key, expected] of Object.entries(query)) {
    if (key === "$or" && Array.isArray(expected)) {
      if (!expected.some((branch) => matchesMemoryQuery(doc, branch as Record<string, unknown>))) return false;
      continue;
    }
    if (key === "$and" && Array.isArray(expected)) {
      if (!expected.every((branch) => matchesMemoryQuery(doc, branch as Record<string, unknown>))) return false;
      continue;
    }

    const actual = getMemoryDocValue(doc, key);

    if (expected && typeof expected === "object" && !Array.isArray(expected)) {
      if ("$in" in expected && Array.isArray(expected.$in) && !expected.$in.some((value) => Object.is(actual, value))) {
        return false;
      }
      if ("$gte" in expected && !(actual as number >= (expected.$gte as number))) return false;
      if ("$gt" in expected && !(actual as number > (expected.$gt as number))) return false;
      if ("$lte" in expected && !(actual as number <= (expected.$lte as number))) return false;
      if ("$lt" in expected && !(actual as number < (expected.$lt as number))) return false;
      if ("$ne" in expected && Object.is(actual, expected.$ne)) return false;
      if ("$exists" in expected && ((actual === undefined) !== (expected.$exists === true))) return false;
      continue;
    }

    if (!Object.is(actual, expected)) return false;
  }
  return true;
}

function sortMemoryDocs<T>(docs: T[], sortSpec: Record<string, number> = {}): T[] {
  const entries = Object.entries(sortSpec);
  if (!entries.length) return docs;

  return [...docs].sort((a, b) => {
    for (const [key, direction] of entries) {
      const av = (a as Record<string, unknown>)[key];
      const bv = (b as Record<string, unknown>)[key];
      if (Object.is(av, bv)) continue;
      if (av == null) return 1;
      if (bv == null) return -1;
      const result = av < bv ? -1 : 1;
      return direction >= 0 ? result : -result;
    }
    return 0;
  });
}

function applyMemoryUpdate<T extends Record<string, unknown>>(doc: T, update: Record<string, unknown>): T {
  const next = { ...doc };
  for (const [key, value] of Object.entries(update)) {
    if (key === "$inc") {
      for (const [incKey, delta] of Object.entries(value as Record<string, unknown>)) {
        const current = Number((next as Record<string, unknown>)[incKey] ?? 0);
        (next as Record<string, unknown>)[incKey] = current + Number(delta ?? 0);
      }
      continue;
    }
    if (key === "$set") {
      Object.assign(next, value as Record<string, unknown>);
      continue;
    }
    if (key === "$unset") {
      for (const unsetKey of Object.keys(value as Record<string, unknown>)) {
        delete (next as Record<string, unknown>)[unsetKey];
      }
      continue;
    }
    (next as Record<string, unknown>)[key] = value;
  }
  return next;
}

function makeMemoryCollection<T extends object>(storageKey: string) {
  g._memoryCollections ??= {};
  const items = (g._memoryCollections[storageKey] ??= new Map<string, T>()) as Map<string, T>;

  const collection = {
    async insertOne(doc: T) {
      const record = doc as Record<string, unknown>;
      const rawId = record._id ?? record.id ?? `${storageKey}:${items.size}`;
      const key = String(rawId);
      if (items.has(key)) throw Object.assign(new Error("Duplicate key"), { code: 11000 });
      const normalized = { ...doc, _id: record._id ?? key } as T;
      items.set(String(key), normalized);
      return { insertedId: (normalized as Record<string, unknown>)._id };
    },
    async findOne(query: Record<string, unknown> = {}) {
      const doc = [...items.values()].find((entry) => matchesMemoryQuery(entry as Record<string, unknown>, query));
      return doc ?? null;
    },
    find(query: Record<string, unknown> = {}) {
      let list = [...items.values()].filter((entry) => matchesMemoryQuery(entry as Record<string, unknown>, query));
      return {
        sort(sortSpec: Record<string, number> = {}) {
          list = sortMemoryDocs(list, sortSpec);
          return this;
        },
        limit(size: number) {
          list = list.slice(0, size);
          return this;
        },
        async toArray() {
          return list;
        },
        async countDocuments() {
          return list.length;
        },
      };
    },
    async findOneAndUpdate(filter: Record<string, unknown>, update: Record<string, unknown>, options?: { returnDocument?: "after" | "before" }) {
      const doc = [...items.values()].find((entry) => matchesMemoryQuery(entry as Record<string, unknown>, filter));
      if (!doc) return null;
      const next = applyMemoryUpdate(doc as Record<string, unknown>, update) as T;
      items.set(String((doc as Record<string, unknown>)._id ?? (doc as Record<string, unknown>).id), next as T);
      return options?.returnDocument === "before" ? doc : next;
    },
    async updateOne(filter: Record<string, unknown>, update: Record<string, unknown>) {
      const doc = [...items.values()].find((entry) => matchesMemoryQuery(entry as Record<string, unknown>, filter));
      if (!doc) return { matchedCount: 0, modifiedCount: 0 };
      const next = applyMemoryUpdate(doc as Record<string, unknown>, update) as T;
      items.set(String((doc as Record<string, unknown>)._id ?? (doc as Record<string, unknown>).id), next as T);
      return { matchedCount: 1, modifiedCount: 1 };
    },
    async updateMany(filter: Record<string, unknown>, update: Record<string, unknown>) {
      const docs = [...items.values()].filter((entry) => matchesMemoryQuery(entry as Record<string, unknown>, filter));
      for (const doc of docs) {
        const next = applyMemoryUpdate(doc as Record<string, unknown>, update) as T;
        items.set(String((doc as Record<string, unknown>)._id ?? (doc as Record<string, unknown>).id), next as T);
      }
      return { matchedCount: docs.length, modifiedCount: docs.length };
    },
    async deleteOne(filter: Record<string, unknown>) {
      const doc = [...items.values()].find((entry) => matchesMemoryQuery(entry as Record<string, unknown>, filter));
      if (!doc) return { deletedCount: 0 };
      items.delete(String((doc as Record<string, unknown>)._id ?? (doc as Record<string, unknown>).id));
      return { deletedCount: 1 };
    },
    async countDocuments(filter: Record<string, unknown> = {}) {
      return [...items.values()].filter((entry) => matchesMemoryQuery(entry as Record<string, unknown>, filter)).length;
    },
    async createIndex() {
      return undefined;
    },
    async createIndexes() {
      return undefined;
    },
  };

  return collection;
}

export async function db(): Promise<Db> {
  g._mc ??= new MongoClient(env().MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 })
    .connect()
    .catch((error) => {
      g._mc = undefined;
      throw error;
    });

  return (await g._mc).db(env().MONGODB_DB);
}

function makeCols(d: Db) {
  return {
    users: d.collection<User>("users"),
    chefs: d.collection<Chef>("chefs"),
    drops: d.collection<Drop>("drops"),
    orders: d.collection<Order>("orders"),
    subscriptions: d.collection<Subscription>("subscriptions"),
    ledger: d.collection<LedgerEntry>("ledger"),
    couriers: d.collection<CourierProfile>("couriers"),
    merchantReceipts: d.collection<MerchantReceiptEntry>("merchant_receipts"),
    webhookEvents: d.collection<{ _id: string; receivedAt: Date }>("webhook_events"),
    audit: d.collection<AuditEntry>("audit_log"),
  };
}

type Cols = ReturnType<typeof makeCols>;

async function ensureIndexes(c: Cols) {
  await Promise.all([
    c.users.createIndex({ email: 1 }, { unique: true }),
    c.users.createIndex({ merchantId: 1 }, { unique: true, sparse: true }),
    c.chefs.createIndex({ slug: 1 }, { unique: true }),
    c.chefs.createIndex({ userId: 1 }, { unique: true }),
    c.drops.createIndex({ status: 1, scheduledFor: 1 }),
    c.drops.createIndex({ chefId: 1, scheduledFor: -1 }),
    c.orders.createIndex({ dropId: 1, fanId: 1 }, { unique: true, partialFilterExpression: { active: true } }),
    c.orders.createIndex({ reference: 1 }, { unique: true }),
    c.orders.createIndex({ fanId: 1, createdAt: -1 }),
    c.orders.createIndex({ chefId: 1, createdAt: -1 }),
    c.orders.createIndex({ status: 1, expiresAt: 1 }),
    c.subscriptions.createIndex({ fanId: 1, chefId: 1 }, { unique: true }),
    c.ledger.createIndex({ chefId: 1, at: -1 }),
    c.webhookEvents.createIndex({ receivedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 }),
  ]);
}

export async function cols(): Promise<Cols> {
  const isProduction = process.env.NODE_ENV === "production";
  try {
    const c = makeCols(await db());
    g._idx ??= ensureIndexes(c).catch((error) => {
      g._idx = undefined;
      throw error;
    });
    await g._idx;
    return c;
  } catch (error) {
    if (isProduction) {
      throw new Error(
        `Failed to connect to MongoDB in production: ${error instanceof Error ? error.message : String(error)}. ` +
        "Set MONGODB_URI and ensure the database is accessible."
      );
    }
    // Development fallback: use in-memory collections with a warning
    console.warn("[db] MongoDB connection failed, falling back to in-memory storage (development only)");
    return {
      users: makeMemoryCollection<User>("users"),
      chefs: makeMemoryCollection<Chef>("chefs"),
      drops: makeMemoryCollection<Drop>("drops"),
      orders: makeMemoryCollection<Order>("orders"),
      subscriptions: makeMemoryCollection<Subscription>("subscriptions"),
      ledger: makeMemoryCollection<LedgerEntry>("ledger"),
      couriers: makeMemoryCollection<CourierProfile>("couriers"),
      merchantReceipts: makeMemoryCollection<MerchantReceiptEntry>("merchant_receipts"),
      webhookEvents: makeMemoryCollection<{ _id: string; receivedAt: Date }>("webhook_events"),
      audit: makeMemoryCollection<AuditEntry>("audit_log"),
    } as unknown as Cols;
  }
}

export const isDuplicateKey = (error: unknown) => (error as { code?: number })?.code === 11000;
export const oid = (id: string) => (ObjectId.isValid(id) ? new ObjectId(id) : null);

export async function connectMongo() {
  try {
    return await db();
  } catch {
    return null;
  }
}

export async function getDb() {
  return connectMongo();
}

export async function getCollection(name: string) {
  const database = await getDb();
  return database?.collection(name) ?? null;
}

export async function closeMongo() {
  if (g._mc) {
    const client = await g._mc;
    await client.close();
    g._mc = undefined;
    g._idx = undefined;
  }
}
