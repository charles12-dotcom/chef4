type RateLimitKey = string;

const requestBuckets = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(limit: number, windowMs: number) {
  return (key: RateLimitKey) => {
    const now = Date.now();
    const existing = requestBuckets.get(key);

    if (!existing || existing.resetAt <= now) {
      requestBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, remaining: limit - 1 };
    }

    if (existing.count >= limit) {
      return { allowed: false, remaining: 0, retryAfterMs: existing.resetAt - now };
    }

    existing.count += 1;
    requestBuckets.set(key, existing);

    return { allowed: true, remaining: limit - existing.count };
  };
}

export function addSecurityHeaders(headers: Headers) {
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()" );
  headers.set("Cache-Control", "no-store");
}
