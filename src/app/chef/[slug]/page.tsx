import Link from "next/link";
import { notFound } from "next/navigation";
import { ClaimDropButton } from "@/components/claim-drop-button";
import { SubscribeButton } from "@/components/subscribe-button";
import { findChefBySlug, listChefs, listDropsByChef, seedDemoChef } from "@/lib/store";

export async function generateStaticParams() {
  await seedDemoChef();
  const chefs = await listChefs();
  return chefs.map((chef) => ({ slug: chef.slug }));
}

export default async function ChefChannelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chef = await findChefBySlug(slug);

  if (!chef) {
    notFound();
  }

  const drops = await listDropsByChef(chef.id);
  const currentDrop = drops[0] ?? {
    id: "drop-demo-placeholder",
    title: "Chef drop preview",
    description: "This chef is preparing their next premium drop.",
    price: 0,
    capacity: 0,
    remaining: 0,
    deliveryWindow: "TBA",
    radiusKm: chef.deliveryRadiusKm,
    status: "open",
  };

  const membershipTiers = [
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
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 md:px-10">
      <header className="mb-10 flex items-center justify-between">
        <Link href="/discover" className="text-sm font-medium text-stone-600 transition hover:text-stone-900">
          ← Back to discover
        </Link>
        <Link href="#membership" className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white">Join channel</Link>
      </header>

      <section className="overflow-hidden rounded-[32px] border border-stone-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-amber-200 via-orange-200 to-rose-200 p-8 md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-stone-700">{chef.city}</p>
              <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-stone-900">{chef.name}</h1>
            </div>
            <div className="rounded-full border border-stone-300 bg-white/70 px-4 py-2 text-sm font-semibold text-stone-800">
              4.9 ★ rating
            </div>
          </div>
        </div>

        <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-sm leading-7 text-stone-600">{chef.bio}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["chef-run delivery", "limited drops", "live kitchen"].map((tag) => (
                <span key={tag} className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">{tag}</span>
              ))}
            </div>

            <div className="mt-8 rounded-[24px] bg-stone-50 p-5">
              <div className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">Live drop</div>
              <h2 className="text-2xl font-black text-stone-900">{currentDrop.title}</h2>
              <p className="mt-3 text-sm leading-7 text-stone-600">{currentDrop.description}</p>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl bg-white p-4">
                  <div className="text-xs uppercase tracking-[0.18em] text-stone-500">Price</div>
                  <div className="mt-2 text-2xl font-black text-stone-900">${currentDrop.price}</div>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <div className="text-xs uppercase tracking-[0.18em] text-stone-500">Window</div>
                  <div className="mt-2 text-sm font-semibold text-stone-900">{currentDrop.deliveryWindow}</div>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <div className="text-xs uppercase tracking-[0.18em] text-stone-500">Remaining</div>
                  <div className="mt-2 text-2xl font-black text-stone-900">{currentDrop.remaining}</div>
                </div>
              </div>
              {currentDrop.id !== "drop-demo-placeholder" && (
                <ClaimDropButton
                  dropId={currentDrop.id}
                  chefId={chef.id}
                  title={currentDrop.title}
                  price={currentDrop.price}
                  remaining={currentDrop.remaining}
                />
              )}
            </div>
          </div>

          <aside id="membership" className="rounded-[28px] border border-stone-200 bg-white p-5 shadow-sm">
            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Membership</div>
            <div className="mt-4 space-y-4">
              {membershipTiers.map((tier) => (
                <div key={tier.name} className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-stone-900">{tier.name}</div>
                    <div className="font-black text-stone-900">${tier.monthlyPrice}</div>
                  </div>
                  <p className="mt-2 text-sm text-stone-600">{tier.description}</p>
                  <ul className="mt-3 space-y-2 text-sm text-stone-600">
                    {tier.perks.map((perk) => (
                      <li key={perk}>• {perk}</li>
                    ))}
                  </ul>
                  <SubscribeButton chefId={chef.id} chefName={chef.name} tier={tier.name} amount={tier.monthlyPrice} />
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
