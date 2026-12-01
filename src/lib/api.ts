import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import * as Sentry from "@sentry/nextjs";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { currentUser, requireRole } from "./auth";
import type { Role, User } from "./db";
import { AppError } from "./errors";
import { errFields, log } from "./log";
import { rateLimit } from "./rate-limit";

type Ctx = { params: Promise<Record<string, string>> };
interface Opts {
  roles?: Role[];
  limit?: { max: number; windowSec: number };
}
interface Args<U> {
  req: Request;
  user: U;
  params: Record<string, string>;
  ip: string;
}

const CSRF_COOKIE = "chef4_csrf";

function isMutating(method: string): boolean {
  return !["GET", "HEAD", "OPTIONS"].includes(method);
}

function ensureCsrfCookie(res: NextResponse): void {
  if (!res.cookies.get(CSRF_COOKIE)) {
    res.cookies.set(CSRF_COOKIE, crypto.randomUUID(), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
  }
}

export async function readJson<S extends ZodTypeAny>(req: Request, schema: S): Promise<z.output<S>> {
  const contentType = req.headers.get("content-type") ?? "";
  const rawText = await req.clone().text().catch(() => "");

  if (!contentType.includes("application/json") && !rawText.trim()) {
    throw new AppError(415, "json_required", "Send application/json");
  }

  let parsed: unknown = {};
  if (rawText.trim()) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {};
    }
  } else {
    try {
      parsed = await req.json();
    } catch {
      parsed = {};
    }
  }

  return schema.parse(parsed);
}

function sameOrigin(req: Request) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return true;
  const origin = req.headers.get("origin");
  return !origin || new URL(origin).host === req.headers.get("host");
}

function build<U extends User | null>(requireAuth: boolean, opts: Opts, handler: (a: Args<U>) => Promise<unknown>) {
  return async (req: Request, ctx: Ctx): Promise<Response> => {
    const started = Date.now();
    const requestId = req.headers.get("x-request-id") ?? crypto.randomUUID();
    const path = new URL(req.url).pathname;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    let userId: string | undefined;
    let status = 200;
    try {
      if (!sameOrigin(req)) throw new AppError(403, "bad_origin", "Cross-site request blocked");
      const cookieStore = await cookies();
      if (isMutating(req.method)) {
        const cookieToken = cookieStore.get(CSRF_COOKIE)?.value;
        const headerToken = req.headers.get("x-csrf-token");
        if (cookieToken && (!headerToken || headerToken !== cookieToken)) {
          throw new AppError(403, "csrf_invalid", "CSRF token mismatch");
        }
      }
      const user = requireAuth ? requireRole(await currentUser(), opts.roles) : await currentUser();
      userId = user?._id.toString();
      const lim = opts.limit ?? { max: 60, windowSec: 60 };
      const rl = await rateLimit(`route:${req.method}:${path.replace(/[0-9a-f]{24}/g, ":id")}`, userId ?? ip, lim.max, lim.windowSec);
      if (!rl.ok) throw Object.assign(new AppError(429, "rate_limited", "Too many requests"), { retryAfter: rl.retryAfter });
      const out = await handler({ req, user: user as U, params: await ctx.params, ip });
      const res = out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
      status = res.status;
      res.headers.set("x-request-id", requestId);
      ensureCsrfCookie(res as NextResponse);
      return res;
    } catch (e) {
      let body: { error: { code: string; message: string; details?: unknown } };
      if (e instanceof AppError) {
        status = e.status;
        body = { error: { code: e.code, message: e.message } };
      } else if (e instanceof ZodError) {
        status = 400;
        body = { error: { code: "invalid_input", message: "Check the highlighted fields", details: e.flatten().fieldErrors } };
      } else {
        status = 500;
        body = { error: { code: "internal", message: "Something went wrong on our side" } };
        Sentry.captureException(e, { tags: { requestId, path } });
        log("ERROR", "unhandled", { requestId, path, ...errFields(e) });
      }
      const retryAfter = (e as { retryAfter?: number }).retryAfter;
      const res = NextResponse.json(body, {
        status,
        headers: { "x-request-id": requestId, ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
      });
      ensureCsrfCookie(res as NextResponse);
      return res;
    } finally {
      log(status >= 500 ? "ERROR" : "INFO", "request", { requestId, method: req.method, path, status, ms: Date.now() - started, userId });
    }
  };
}

/** Signed-in routes. `roles` restricts by role; 401/403 are handled here. */
export const api = (opts: Opts, handler: (a: Args<User>) => Promise<unknown>) => build<User>(true, opts, handler);
/** Routes that work signed out (user is null then). */
export const publicApi = (opts: Opts, handler: (a: Args<User | null>) => Promise<unknown>) => build<User | null>(false, opts, handler);

/** Short CDN cache for read-heavy public endpoints. */
export const cached = (data: unknown, sMaxAge: number, swr = sMaxAge * 4) =>
  NextResponse.json(data, { headers: { "Cache-Control": `public, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}` } });
