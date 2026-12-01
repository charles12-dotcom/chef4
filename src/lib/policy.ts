// MongoDB has no native row-level security, so we enforce it in one place:
// every read of a user-owned collection must go through these scopes.
import type { Filter } from "mongodb";
import { cols, oid, ObjectId, type Chef, type Drop, type Order, type User } from "./db";
import { AppError, notFound } from "./errors";

const NOBODY = new ObjectId("000000000000000000000000");

export async function myChef(user: User): Promise<Chef | null> {
  const { chefs } = await cols();
  return chefs.findOne({ userId: user._id });
}

/** Admin: everything. Chef: their kitchen's orders. Fan: their own orders. */
export async function orderScope(user: User): Promise<Filter<Order>> {
  if (user.role === "admin") return {};
  if (user.role === "fan") return { fanId: user._id };
  const chef = await myChef(user);
  return { chefId: chef?._id ?? NOBODY };
}

/** Missing and forbidden both return 404 so ids cannot be probed. */
export async function findOrder(user: User, id: string): Promise<Order> {
  const _id = oid(id);
  if (!_id) throw notFound("Order");
  const { orders } = await cols();
  const order = await orders.findOne({ $and: [{ _id }, await orderScope(user)] });
  if (!order) throw notFound("Order");
  return order;
}

export async function findOwnDrop(user: User, id: string): Promise<{ drop: Drop; chef: Chef }> {
  const _id = oid(id);
  const chef = await myChef(user);
  if (!_id || !chef) throw notFound("Drop");
  const { drops } = await cols();
  const drop = await drops.findOne({ _id, chefId: chef._id });
  if (!drop) throw notFound("Drop");
  return { drop, chef };
}

/** A storage key may only be attached to an order if the caller uploaded it for that purpose. */
export function assertOwnKey(user: User, purpose: string, key: string) {
  if (!key.startsWith(`${purpose}/${user._id}/`)) throw new AppError(400, "bad_key", "Unknown upload");
}
