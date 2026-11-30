// Edge-safe. Uses Upstash Redis when configured (shared across instances), otherwise per-instance memory.
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const mem = new Map<string, { n: number; reset: number }>();
const limiters = new Map<string, Ratelimit>();

export async function rateLimit(bucket: string, id: string, max: number, windowSec: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const isProduction = process.env.NODE_ENV === "production";

  if (url && token) {
    const k = `${bucket}:${max}:${windowSec}`;
    let rl = limiters.get(k);
    if (!rl) {
      rl = new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(max, `${windowSec} s`),
        prefix: `chef4:${bucket}`,
      });
      limiters.set(k, rl);
    }
    try {
      const r = await rl.limit(id);
      return { ok: r.success, retryAfter: Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)) };
    } catch {
      return { ok: true, retryAfter: 0 }; // fail open: a Redis outage must not take the site down
    }
  }

  if (isProduction) {
    throw new Error(
      `Rate limiting requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in production. ` +
      `Bucket: ${bucket}, ID: ${id}`
    );
  }

  // Development fallback: in-memory rate limiting (not shared across instances)
  const now = Date.now();
  if (mem.size > 10_000) mem.clear();
  const key = `${bucket}:${id}`;
  const e = mem.get(key);
  if (!e || e.reset < now) {
    mem.set(key, { n: 1, reset: now + windowSec * 1000 });
    return { ok: true, retryAfter: 0 };
  }
  e.n++;
  return { ok: e.n <= max, retryAfter: Math.max(1, Math.ceil((e.reset - now) / 1000)) };
}
