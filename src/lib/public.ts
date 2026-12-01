// Cached, serialisable read models for public pages. Writes call revalidateTag() with these tags.
import { unstable_cache } from "next/cache";
import { cols, oid, type Drop } from "./db";

export interface DropDTO {
  id: string;
  title: string;
  description: string;
  allergens: string[];
  priceMinor: number;
  deliveryFeeMinor: number;
  remaining: number;
  total: number;
  status: Drop["status"];
  scheduledFor: string;
  chefSlug: string;
  chefName: string;
}
export interface ChefDTO {
  slug: string;
  displayName: string;
  bio: string;
  city: string;
  radiusKm: number;
  verified: boolean;
  id: string;
  tiers: { id: string; name: string; priceUsdCents: number; perks: string[] }[];
}

const toDTO = (d: Drop, chefSlug: string, chefName: string): DropDTO => ({
  id: d._id.toHexString(),
  title: d.title,
  description: d.description,
  allergens: d.allergens,
  priceMinor: d.priceMinor,
  deliveryFeeMinor: d.deliveryFeeMinor,
  remaining: d.remaining,
  total: d.totalPortions,
  status: d.status,
  scheduledFor: d.scheduledFor.toISOString(),
  chefSlug,
  chefName,
});

export const getOpenDrops = unstable_cache(
  async (): Promise<DropDTO[]> => {
    const { drops, chefs } = await cols();
    const list = await drops.find({ status: { $in: ["live", "scheduled"] } }).sort({ status: 1, scheduledFor: 1 }).limit(24).toArray();
    const cs = await chefs.find({ _id: { $in: list.map((d) => d.chefId) } }).toArray();
    const by = new Map(cs.map((c) => [c._id.toHexString(), c]));
    return list.flatMap((d) => {
      const c = by.get(d.chefId.toHexString());
      return c ? [toDTO(d, c.slug, c.displayName)] : [];
    });
  },
  ["open-drops"],
  { revalidate: 30, tags: ["drops"] },
);

export const getChefChannel = (slug: string) =>
  unstable_cache(
    async (): Promise<{ chef: ChefDTO; drops: DropDTO[] } | null> => {
      const { chefs, drops } = await cols();
      const c = await chefs.findOne({ slug });
      if (!c) return null;
      const list = await drops.find({ chefId: c._id, status: { $in: ["live", "scheduled"] } }).sort({ scheduledFor: 1 }).limit(12).toArray();
      return {
        chef: {
          slug: c.slug, displayName: c.displayName, bio: c.bio, city: c.city, radiusKm: c.deliveryRadiusKm,
          verified: c.verification.status === "verified", id: c._id.toHexString(), tiers: c.tiers,
        },
        drops: list.map((d) => toDTO(d, c.slug, c.displayName)),
      };
    },
    ["chef", slug],
    { revalidate: 30, tags: [`chef:${slug}`] },
  )();

export const getDrop = (id: string) =>
  unstable_cache(
    async (): Promise<DropDTO | null> => {
      const _id = oid(id);
      if (!_id) return null;
      const { drops, chefs } = await cols();
      const d = await drops.findOne({ _id });
      const c = d && (await chefs.findOne({ _id: d.chefId }));
      return d && c ? toDTO(d, c.slug, c.displayName) : null;
    },
    ["drop", id],
    { revalidate: 5, tags: [`drop:${id}`] },
  )();
