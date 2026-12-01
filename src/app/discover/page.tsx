import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { listChefs, listDropsByChef, seedDemoChef } from "@/lib/store";

export default async function DiscoverPage() {
  await connection();
  await seedDemoChef();
  const chefs = await listChefs();
  const chefCards = await Promise.all(
    chefs.map(async (chef) => {
      const drops = await listDropsByChef(chef.id);
      const currentDrop = drops[0] ?? {
        id: "drop-demo-placeholder",
        title: "Chef drop preview",
        remaining: 0,
        capacity: 0,
        price: 0,
        deliveryWindow: "TBA",
        radiusKm: chef.deliveryRadiusKm,
        status: "open",
        description: chef.bio,
      };

      const tags = ["chef-run delivery", "limited drops", "live kitchen"];
      const subscriptionTiers = [
        { name: "Inner Circle", monthlyPrice: 12 },
        { name: "Local Dining Pass", monthlyPrice: 18 },
      ];

      return (
        <article key={chef.id} className="rounded-[28px] border border-stone-200 bg-white overflow-hidden shadow-sm">
          <div className="relative h-48 bg-gradient-to-br from-amber-100 to-orange-100">
            <Image 
              src="/images/placeholders/merchant.svg"
              alt={chef.name}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute bottom-4 left-6">
              <p className="text-xs uppercase tracking-[0.2em] text-white/80">{chef.city}</p>
              <h2 className="mt-1 text-2xl font-bold text-white">{chef.name}</h2>
            </div>
            <div className="absolute top-4 right-4">
              {chef.verified ? (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-lg">Verified</span>
              ) : (
                <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-stone-600 shadow-lg">Pending</span>
              )}
            </div>
          </div>

          <div className="p-6">
            <div className="mb-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span key={tag} className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">{tag}</span>
              ))}
            </div>

          <p className="text-sm leading-7 text-stone-600">{chef.bio}</p>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-stone-600">
            <div className="rounded-2xl bg-stone-50 p-3">
              <div className="text-xs uppercase tracking-[0.18em] text-stone-500">Cuisine</div>
              <div className="mt-2 font-semibold text-stone-900">{chef.cuisine}</div>
            </div>
            <div className="rounded-2xl bg-stone-50 p-3">
              <div className="text-xs uppercase tracking-[0.18em] text-stone-500">Subscribers</div>
              <div className="mt-2 font-semibold text-stone-900">2,480</div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-amber-50 p-4">
            <div className="flex items-center justify-between text-sm text-stone-700">
              <span>Current drop</span>
              <span className="font-semibold text-stone-900">{currentDrop.remaining}/{currentDrop.capacity || 0} left</span>
            </div>
            <div className="mt-3 font-semibold text-stone-900">{currentDrop.title}</div>
            <div className="mt-2 text-sm text-stone-600">{currentDrop.deliveryWindow}</div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-stone-500">From</div>
              <div className="text-xl font-black text-stone-900">${subscriptionTiers[0].monthlyPrice}</div>
            </div>
            <Link href={`/chef/${chef.slug}`} className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700">
              View channel
            </Link>
          </div>
        </div>
        </article>
      );
    }),
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
      <header className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">Discover chefs</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-stone-900">Chef communities built for premium access.</h1>
        </div>
        <Link href="/" className="inline-flex items-center rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-500">
          Back home
        </Link>
      </header>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{chefCards}</div>
    </main>
  );
}
