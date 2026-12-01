import { Suspense } from "react";
import MerchantClient from "./merchant-client";

export default async function MerchantPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF9F0] p-12 text-[#292725] font-sans">Loading merchant menu...</div>}>
      <MerchantClient slug={slug} />
    </Suspense>
  );
}
