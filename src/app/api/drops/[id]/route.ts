import { cached, publicApi } from "@/lib/api";
import { cols, oid } from "@/lib/db";
import { notFound } from "@/lib/errors";

/** Polled by the live drop page. The CDN absorbs most polls: s-maxage=1 means one DB read per second per drop. */
export const GET = publicApi({ limit: { max: 120, windowSec: 60 } }, async ({ params }) => {
  const id = oid(params.id);
  if (!id) throw notFound("Drop");
  const { drops } = await cols();
  const d = await drops.findOne({ _id: id }, { projection: { remaining: 1, totalPortions: 1, status: 1 } });
  if (!d) throw notFound("Drop");
  return cached({ remaining: d.remaining, total: d.totalPortions, status: d.status }, 1, 4);
});
