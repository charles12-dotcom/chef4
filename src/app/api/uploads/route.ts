import { z } from "zod";
import { api, readJson } from "@/lib/api";
import { signUpload } from "@/lib/storage";

const body = z.object({
  purpose: z.enum(["packing", "handoff", "licence", "menu", "id", "credential"]),
  contentType: z.string(),
});

/** Returns a 10-minute signed URL so the browser uploads straight to Cloud Storage. */
export const POST = api({ roles: ["chef"], limit: { max: 20, windowSec: 60 } }, async ({ req, user }) => {
  const b = await readJson(req, body);
  return signUpload(user, b.purpose, b.contentType);
});
