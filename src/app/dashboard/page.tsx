import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { findChefByUserId, getFanDashboardSnapshot, listDropsByChef, listSubscriptionsByChef, seedDemoChef } from "@/lib/store";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth");
  }

  await seedDemoChef();

  if (user.role !== "chef") {
    const snapshot = await getFanDashboardSnapshot(user.id);

    return (
      <main className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <div className="rounded-[30px] border border-border bg-card p-8 shadow-sm md:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">Fan dashboard</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-foreground">Welcome back, {user.fullName ?? user.name}</h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Your memberships and preorder reservations stay in one place, so you can keep track of the chefs you support and the drops you have reserved.
          </p>
        </div>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["Active memberships", String(snapshot.summary.activeSubscriptions)],
            ["Chef channels", String(snapshot.subscriptions.length)],
            ["Reserved drops", String(snapshot.summary.totalReservedDrops)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[24px] border border-border bg-white p-5 shadow-sm">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
              <div className="mt-3 text-3xl font-black text-foreground">{value}</div>
            </div>
          ))}
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[28px] border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">My memberships</h2>
              <Link href="/discover" className="text-sm font-semibold text-foreground hover:text-foreground">Browse chefs</Link>
            </div>
            <div className="mt-5 space-y-4">
              {snapshot.subscriptions.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-muted p-4 text-sm text-muted-foreground">
                  You have not joined a chef channel yet. Discover a chef to start supporting their next drop.
                </p>
              ) : (
                snapshot.subscriptions.map((subscription) => (
                  <div key={subscription.id} className="rounded-2xl border border-border bg-muted p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-bold text-foreground">{subscription.chefName ?? "Chef channel"}</div>
                        <div className="text-sm text-muted-foreground">{subscription.tier}</div>
                      </div>
                      <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                        {subscription.status}
                      </span>
                    </div>
                    <div className="mt-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Started {new Date(subscription.startedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">Reservations</h2>
              <Link href="/discover" className="text-sm font-semibold text-foreground hover:text-foreground">Explore drops</Link>
            </div>
            <div className="mt-5 space-y-4">
              {snapshot.reservations.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-muted p-4 text-sm text-muted-foreground">
                  No drops reserved yet. Claim a limited-run menu when you are ready to order.
                </p>
              ) : (
                snapshot.reservations.map((reservation) => (
                  <div key={reservation.id} className="rounded-2xl border border-border bg-muted p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-bold text-foreground">{reservation.dropTitle ?? "Drop reservation"}</div>
                        <div className="text-sm text-muted-foreground">{reservation.chefName ?? "Chef kitchen"}</div>
                      </div>
                      <span className="rounded-full border border-accent/20 bg-accent/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                        {reservation.status}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                      <span>{reservation.quantity} portion{reservation.quantity > 1 ? "s" : ""}</span>
                      <span>{new Date(reservation.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <div className="mt-8 flex gap-3">
          <Link href="/discover" className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-white">Discover chefs</Link>
          <Link href="/auth" className="rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground">Switch account</Link>
        </div>
      </main>
    );
  }

  const chef = await findChefByUserId(user.id);
  const drops = chef ? await listDropsByChef(chef.id) : [];
  const currentDrop = drops[0] ?? {
    id: "drop-demo-1",
    title: "Pepper Soup & Suya Tasting Menu",
    description: "A small-batch tasting menu designed for premium, scheduled delivery.",
    price: 32,
    capacity: 18,
    remaining: 12,
    status: "open",
    deliveryWindow: "7:30 PM - 9:00 PM",
    radiusKm: 12,
    createdAt: "2024-01-01T00:00:00.000Z",
    chefId: chef?.id ?? "chef-demo-1",
  };

  const subscriptions = chef ? await listSubscriptionsByChef(chef.id) : [];
  const subscriberCount = subscriptions.filter((subscription) => subscription.status === "active").length;
  const openDropCount = drops.filter((drop) => drop.status === "open").length || 1;

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
      <header className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">Chef dashboard</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-foreground">{chef?.name ?? user.fullName ?? user.name}</h1>
          {!chef && <p className="mt-2 text-sm text-muted-foreground">Your chef channel will be created automatically when you publish your first drop.</p>}
        </div>
        <Link href="/dashboard/drops" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20">
          Create a new drop
        </Link>
      </header>

      <section className="grid gap-5 md:grid-cols-4">
        {[
          ["Active subscribers", subscriberCount.toLocaleString()],
          ["Published drops", String(drops.length)],
          ["Open drops", String(openDropCount)],
          ["Delivery radius", `${currentDrop.radiusKm} km`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[24px] border border-border bg-white p-5 shadow-sm">
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
            <div className="mt-3 text-3xl font-black text-foreground">{value}</div>
          </div>
        ))}
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[28px] border border-border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-foreground">Current drop</h2>
          <div className="mt-5 rounded-[24px] bg-foreground p-5 text-white">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-accent">
              <span>{currentDrop.status}</span>
              <span>{currentDrop.remaining} left</span>
            </div>
            <h3 className="mt-4 text-3xl font-black">{currentDrop.title}</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{currentDrop.description}</p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-muted p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Price</div>
              <div className="mt-2 text-2xl font-black text-foreground">${currentDrop.price}</div>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Window</div>
              <div className="mt-2 text-sm font-semibold text-foreground">{currentDrop.deliveryWindow}</div>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Radius</div>
              <div className="mt-2 text-2xl font-black text-foreground">{currentDrop.radiusKm}km</div>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-foreground">Membership options</h2>
          <div className="mt-5 space-y-4">
            {[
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
            ].map((tier) => (
              <div key={tier.name} className="rounded-2xl border border-border bg-muted p-4">
                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-foreground">{tier.name}</div>
                  <div className="text-lg font-black text-foreground">${tier.monthlyPrice}</div>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {tier.perks.map((perk) => (
                    <li key={perk}>• {perk}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
