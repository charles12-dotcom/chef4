import { Suspense } from "react";
import TrackClient from "./track-client";

export default async function TrackPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF9F0] p-12 text-[#292725] font-sans">Loading order tracker...</div>}>
      <TrackClient orderNumber={orderNumber} />
    </Suspense>
  );
}
