import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ClaimPanel } from "@/components/orders";
import { formatMoney } from "@/lib/domain";
import { getDrop } from "@/lib/public";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await getDrop(id).catch(() => null);
  return { title: d?.title ?? "Drop" };
}

export default function DropPage(props: Props) {
  return (
    <Suspense fallback={<section className="hero"><h1>Loading drop…</h1></section>}>
      <DropPageContent {...props} />
    </Suspense>
  );
}

async function DropPageContent({ params }: Props) {
  const { id } = await params;
  const d = await getDrop(id).catch(() => null);
  if (!d) notFound();
  return (
    <>
      <section className="hero">
        <h1>{d.title}</h1>
        <p>From <Link href={`/chefs/${d.chefSlug}`}>{d.chefName}</Link></p>
        <p>{d.description}</p>
        {d.allergens.length > 0 && <p><strong>Contains:</strong> {d.allergens.join(", ")}</p>}
        <p className="mute">Meal {formatMoney(d.priceMinor)} plus delivery {formatMoney(d.deliveryFeeMinor)} at cost. Delivery is in one planned window, not as soon as possible.</p>
      </section>
      <ClaimPanel dropId={d.id} remaining={d.remaining} total={d.total} status={d.status} priceLabel={formatMoney(d.priceMinor + d.deliveryFeeMinor)} />
    </>
  );
}
