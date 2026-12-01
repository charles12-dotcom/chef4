export type DropState = {
  id: string;
  title: string;
  remaining: number;
  capacity: number;
  price: number;
  radiusKm: number;
  status: "draft" | "open" | "locked" | "fulfilled";
};

const dropStore = new Map<string, DropState>();

export function upsertDrop(drop: DropState) {
  dropStore.set(drop.id, drop);
  return drop;
}

export function claimPortion({
  dropId,
  userId,
  quantity,
}: {
  dropId: string;
  userId: string;
  quantity: number;
}) {
  const drop = dropStore.get(dropId);

  if (!drop) {
    return { ok: false, message: "Drop not found", remaining: 0 };
  }

  if (drop.status !== "open") {
    return { ok: false, message: "Drop is not open for claims", remaining: drop.remaining };
  }

  if (quantity <= 0) {
    return { ok: false, message: "Quantity must be greater than zero", remaining: drop.remaining };
  }

  if (drop.remaining < quantity) {
    return {
      ok: false,
      message: "Insufficient remaining portions",
      remaining: drop.remaining,
    };
  }

  drop.remaining -= quantity;
  dropStore.set(dropId, drop);

  return {
    ok: true,
    message: "Portion reserved successfully",
    remaining: drop.remaining,
    userId,
    quantity,
  };
}

export function getDrop(dropId: string) {
  return dropStore.get(dropId) ?? null;
}
