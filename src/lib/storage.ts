import { randomUUID } from "node:crypto";
import { Storage } from "@google-cloud/storage";
import { env } from "./env";
import { AppError } from "./errors";
import type { User } from "./db";

export const MAX_BYTES = 5 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
export type Purpose = "packing" | "handoff" | "licence" | "menu" | "id" | "credential";

let client: Storage | undefined;
function storage() {
  if (client) return client;
  const json = env().GCP_SERVICE_ACCOUNT_JSON;
  client = json ? new Storage({ credentials: JSON.parse(Buffer.from(json, "base64").toString()) }) : new Storage();
  return client;
}

function bucketFor(purpose: Purpose) {
  const b = purpose === "menu" ? env().GCS_PUBLIC_BUCKET : env().GCS_PRIVATE_BUCKET;
  if (!b) throw new AppError(503, "storage_unavailable", "File storage is not configured yet");
  return b;
}

/** Browser uploads straight to Cloud Storage; the 5 MB cap is enforced by Google, not by us. */
export async function signUpload(user: User, purpose: Purpose, contentType: string) {
  const ext = EXT[contentType];
  if (!ext || (contentType === "application/pdf" && purpose !== "licence")) {
    throw new AppError(415, "bad_type", "Upload a JPG, PNG, WebP image (PDF only for licences)");
  }
  const key = `${purpose}/${user._id}/${randomUUID()}.${ext}`;
  const range = `0,${MAX_BYTES}`;
  const [url] = await storage()
    .bucket(bucketFor(purpose))
    .file(key)
    .getSignedUrl({
      version: "v4",
      action: "write",
      expires: Date.now() + 10 * 60_000,
      contentType,
      extensionHeaders: { "x-goog-content-length-range": range },
    });
  return { url, key, headers: { "Content-Type": contentType, "x-goog-content-length-range": range } };
}

/** Short-lived read link for private evidence and licence files. */
export async function signRead(key: string) {
  const [url] = await storage()
    .bucket(bucketFor("packing"))
    .file(key)
    .getSignedUrl({ version: "v4", action: "read", expires: Date.now() + 5 * 60_000 });
  return url;
}

export const mediaUrl = (key: string) => `${env().MEDIA_BASE_URL ?? ""}/${key}`;
