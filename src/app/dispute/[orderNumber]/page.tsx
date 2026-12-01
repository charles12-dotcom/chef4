import { Suspense } from "react";
import DisputeClient from "./dispute-client";

export default async function DisputePage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF9F0] p-12 text-[#292725] font-sans">Loading customer resolution center...</div>}>
      <DisputeClient orderNumber={orderNumber} />
    </Suspense>
  );
}
