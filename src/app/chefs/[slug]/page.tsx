import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PortionDots } from "@/components/PortionDots";
import { SubscribeButton } from "@/components/orders";
import { formatMoney, regionalUsdCents } from "@/lib/domain";
import { getChefChannel } from "@/lib/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getChefChannel(slug).catch(() => null);
  return { title: data?.chef.displayName ?? "Chef" };
}

export default function ChefPage(props: Props) {
  return (
    <Suspense fallback={<section className="hero"><h1>Loading chef…</h1></section>}>
      <ChefPageContent {...props} />
    </Suspense>
  );
}

async function ChefPageContent({ params }: Props) {
  const { slug } = await params;
  const data = await getChefChannel(slug).catch(() => null);
  if (!data) notFound();
  const { chef, drops } = data;
  return (
    <>
      <section className="hero">
        <h1>{chef.displayName}</h1>
        <p>{chef.verified && <span className="badge">Verified kitchen</span>} {chef.city}. Delivers within {chef.radiusKm} km.</p>
        {chef.bio && <p>{chef.bio}</p>}
      </section>

      <h2>Join the inner circle</h2>
      <div className="grid">
        {chef.tiers.map((t) => (
          <div className="card" key={t.id}>
            <h3>{t.name}</h3>
            <p className="count">${(t.priceUsdCents / 100).toFixed(2)}<span className="mute" style={{ fontSize: "1rem" }}> a month</span></p>
            <ul className="mute">{t.perks.map((p) => <li key={p}>{p}</li>)}</ul>
            <p className="mute">Prices adjust to your country at checkout (from ${(regionalUsdCents(t.priceUsdCents, "NG") / 100).toFixed(2)}).</p>
            <SubscribeButton chefId={chef.id} tierId={t.id} label="Join for 30 days" />
          </div>
        ))}
      </div>

      <h2>Drops</h2>
      {drops.length === 0 ? <p className="mute">Nothing scheduled yet.</p> : (
        <div className="grid">
          {drops.map((d) => (
            <article className="card" key={d.id}>
              <span className={d.status === "live" ? "badge live" : "badge"}>{d.status === "live" ? "Live now" : "Coming up"}</span>
              <h3 style={{ marginTop: 10 }}><Link href={`/drops/${d.id}`}>{d.title}</Link></h3>
              <PortionDots remaining={d.remaining} total={d.total} />
              <div className="split"><span>{d.remaining} of {d.total} left</span><strong>{formatMoney(d.priceMinor)}</strong></div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
