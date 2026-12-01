// BottomNavWrapper – client component to provide pathname to BottomNav
"use client";

import BottomNav from "@/components/BottomNav";
import { CHEF4Store } from "@/lib/CHEF4-store";

export default function BottomNavWrapper() {
  const activeOrder = CHEF4Store.orders.some((o) =>
    ["in_transit", "picked_up", "courier_at_merchant", "courier_assigned", "ready_for_pickup"].includes(o.status)
  );
  return <BottomNav activeOrder={activeOrder} />;
}
