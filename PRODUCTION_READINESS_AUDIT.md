# CHEF4 Production Readiness Audit

**Audit Date:** 2026-11-30  
**Project:** chef-hub (CHEF4)  
**Stack:** TypeScript, Next.js 16.4.6, React 19.3, Tailwind 4, MongoDB driver 7.7, Upstash Redis/Rateliit, Paystack, Stripe, Sentry (configured but not wired)

---

## Executive Summary

This is a **feature-complete demo/website** with three disconnected data layers, not a production-ready app. It has:
- **Customer website** (homepage, search, cart, checkout flow) - functional but uses seed data
- **Merchant portal** (orders, menu, financials) - functional UI but client-side only with localStorage
- **Admin dashboard** (verification, disputes, ledger, zones, audits) - functional UI but client-side only with seed data
- **Courier app** (dispatch, earnings, safety) - functional UI but client-side only with seed data
- **API layer** (auth, drops, orders, payments, webhooks) - partially connected to MongoDB with in-memory fallbacks

**No installable apps** (no PWA manifest with proper config, no native wrappers). **Not a git repo** (no .git, no .gitignore).

---

## Layer 1: Front-end Foundation

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Framework & versions | In place | package.json: Next.js 16.4.6, React 19.3, Tailwind 4 | - | - | - |
| Production build | In place | `npm run build` passes (34s compile, 24s static gen) | - | - | - |
| All routes render | Partial | 49 routes generated; some are dynamic (ƒ) | Dynamic routes need DB to work | Connect MongoDB or add fallbacks | P1 |
| Mobile/desktop layout | In place | Tailwind responsive classes throughout; BottomNavWrapper for mobile | - | - | - |
| Loading/empty/error states | Partial | Some components have skeletons; no global error boundary | Missing error boundary, no 500 page | Add error.tsx, global error boundary | P1 |
| Form validation | In place | Zod schemas on all API routes; client-side validation in forms | - | - | - |
| No secrets in browser | In place | No `NEXT_PUBLIC_` secrets in code; env validated server-side | - | - | - |
| Basic accessibility | Partial | Semantic HTML, aria-labels on sliders; no focus management | Missing skip links, focus trapping in modals | Add skip link, focus management | P2 |
| SEO | Partial | Metadata in layout.tsx; no sitemap.xml, robots.txt | No structured data, no sitemap | Add sitemap, robots, JSON-LD | P2 |
| Lighthouse scores | N/A for now | Not run; requires dev server | - | Run `npm run dev` + Lighthouse CI | P2 |

---

## Layer 2: APIs and Backend Logic

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Runtime/framework | In place | Next.js 16 (App Router), Node.js 20+ (implied) | - | - | - |
| API style | REST | All routes under `/api/*`; RESTful conventions | - | - | - |
| Endpoint inventory | Partial | ~30 endpoints mapped; no OpenAPI spec | No single source of truth for API | Generate OpenAPI from Zod schemas | P2 |
| Input validation | In place | Zod on all route handlers (`readJson` in api.ts) | - | - | - |
| Consistent error shape | In place | `AppError` with `{error: {code, message, details?}}` | - | - | - |
| Pagination | Missing | No pagination on list endpoints (drops, orders, merchants) | Will break at scale | Add cursor/offset pagination | P2 |
| Separation of concerns | Partial | `api.ts` wrapper, `db.ts` data access, route handlers thin | Two data layers (`db.ts` + `store.ts` + `CHEF4-store.ts`) | Consolidate to single data layer | P1 |
| Health endpoint | In place | `/api/health` checks merchants, couriers, orders, zones | Uses `CHEF4Store` (seed data), not real DB | Query actual MongoDB collections | P1 |
| Paystack webhook | In place | `src/app/api/webhooks/paystack/route.ts:16-61` | Verifies signature, idempotent via `webhookEvents` | - | - |
| Stripe webhook | In place | `src/app/api/webhooks/stripe/route.ts:10-90` | Verifies signature, idempotent via `webhookEvents` | - | - |
| Secret keys server-side | In place | `PAYSTACK_SECRET_KEY`, `STRIPE_SECRET_KEY` only in env | - | - | - |
| Drops atomic capacity | **Broken in fallback** | `drops.ts:68-76` uses `findOneAndUpdate` with `$inc` (atomic in MongoDB) | In-memory fallback (`db.ts:257-334`) is NOT atomic; concurrent requests oversell | Remove in-memory fallback or make it atomic with mutex | P0 |
| Fits Vercel serverless | Partial | No long-running processes; but in-memory stores (`rate-limit.ts:5`, `security.ts:3`, `db.ts:177`) don't work across instances | Rate limiting, DB fallback, security headers rely on in-process memory | Use Upstash Redis for all shared state | P1 |
| Background jobs/cron | Missing | No cron, no queue; `releaseExpired` in `drops.ts:10-21` must be called manually | Expired orders never released automatically | Add Vercel Cron or Upstash QStash | P1 |

---

## Layer 3: Database and Storage

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Actually uses MongoDB | **Partial (silent fallback)** | `db.ts:336-405` tries MongoDB, catches **any** error and falls back to in-memory | App runs locally without MongoDB; data **does not survive restart** in fallback; production would silently lose data | Make MongoDB required in production (throw if unavailable); add `MONGODB_URI` validation | P0 |
| Driver/ODM | In place | `mongodb` driver 7.7 (native, no Mongoose) | - | - | - |
| Database hosting | Needs manual check | `MONGODB_URI` in .env.example points to localhost | No Atlas cluster configured | Provision Atlas, add connection string to Vercel | P1 |
| Dev/prod separation | Missing | Single `MONGODB_URI`; no `MONGODB_URI_PROD` | Dev data could hit prod | Use separate env vars per environment | P1 |
| Connection reuse | In place | Global `Promise<MongoClient>` cached in `db.ts:177` | - | - | - |
| Schemas/validation | Partial | TypeScript interfaces in `db.ts`; Zod on input only | No runtime schema validation on writes | Add Zod schemas for DB documents | P2 |
| Indexes | In place | `db.ts:364-380` creates indexes on startup | Unique constraints on email, slug, reference | - | - |
| Network access for Vercel | Needs manual check | Atlas IP allowlist must include Vercel regions | Vercel IPs change; need 0.0.0.0/0 or VPC peering | Configure Atlas Network Access | P1 |
| Seed/migration | Partial | `seedDemoChef` in `store.ts:461-518`; no migration tool | No versioned migrations | Add migration scripts (e.g., `migrate-mongo`) | P2 |
| Media storage | Partial | `@google-cloud/storage` in deps; `GCS_*` env vars; no upload UI | No actual upload implementation | Implement signed URL upload to GCS | P2 |

---

## Layer 4: Auth and Permissions

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Mechanism | In place | Custom JWT in httpOnly cookies (`auth.ts:69-158`) | - | - | - |
| Password hashing | In place | `bcryptjs` with cost 12 (`auth.ts:60-67`) | - | - | - |
| Token storage | In place | httpOnly, Secure (prod), SameSite=Lax cookies (`auth.ts:90-100`) | - | - | - |
| Expiry/refresh/logout | Partial | 7-day expiry; no refresh token; logout clears cookie | No silent refresh; session dies at 7d | Add refresh token rotation | P2 |
| Signup/login/verify/reset | Partial | Signup, login, logout work; **no email verification, no password reset** | Users can't recover accounts; no email ownership proof | Add email verification flow + password reset | P1 |
| Roles | In place | `fan`, `chef`, `courier`, `admin` (`auth.ts:9-30`, `db.ts:6`) | - | - | - |
| Permissions matrix | In place | `rolePermissions` in `auth.ts:24-30` | - | - | - |
| Server-side enforcement | In place | `api.ts:64` calls `requireRole` on every protected route | - | - | - |
| Ownership checks | Partial | `isCHEF4wner` in `auth.ts:56-58`; some routes check `user.merchantId` | Not all routes verify ownership (e.g., order access) | Add ownership checks to all protected resources | P1 |
| Admin protection | In place | `roles: ["admin"]` in `api.ts` opts; RBAC in admin UI | - | - | - |
| CSRF protection | **Missing** | No CSRF tokens; relies on SameSite=Lax + same-origin check (`api.ts:48-52`) | SameSite=Lax not foolproof for all browsers | Add double-submit CSRF token for mutating routes | P1 |

---

## Layer 5: Hosting and Deployment (Vercel)

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Vercel project exists | Needs manual check | Not in repo; no `.vercel` folder | - | Create Vercel project, link repo | P1 |
| Build settings | In place | `next.config.ts` minimal; Turbopack configured | - | - | - |
| Env vars per environment | Missing | Only `.env.example`; no Vercel env config | Secrets not set in Vercel | Add all env vars to Vercel (dev/preview/prod) | P1 |
| Preview deployments | Needs manual check | Requires Vercel project | - | Enable in Vercel dashboard | P1 |
| Custom domain/HTTPS | Needs manual check | Not configured | - | Add domain in Vercel, configure DNS | P1 |
| Function region near DB | Needs manual check | Default region (iad1); MongoDB Atlas region must match | Cold starts + latency if cross-region | Set `functions.region` in `vercel.json` | P2 |
| Local build passes | In place | `npm run build` succeeds | - | - | - |
| **Vercel plan for payments** | **Needs manual check** | Hobby plan: **non-commercial only** (ToS); this app takes payments | **Cannot legally use Hobby plan for commerce** | Upgrade to **Pro ($20/mo)** or **Enterprise**; verify current ToS | P0 |

---

## Layer 6: Cloud, Compute, Monitoring, Terraform

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Terraform exists | **Missing** | No `.tf` files in repo | **All infrastructure is manual** | Write Terraform for: Vercel project, MongoDB Atlas, DNS, GCS buckets | P1 |
| Vercel provider | Missing | - | - | Add `vercel` provider, manage project/env vars/domains | P1 |
| MongoDB Atlas provider | Missing | - | - | Add `mongodbatlas` provider, manage cluster/network access | P1 |
| DNS/Cloudflare | Missing | - | - | Add `cloudflare` or `google` provider for DNS | P2 |
| GCP resources | Missing | `@google-cloud/storage` in deps but no Terraform | - | Add GCS bucket, service account, IAM | P2 |
| AWS services used | N/A for now | None | Vercel-first means no AWS needed | - | - |
| GCP equivalents used | Partial | GCS for media (planned) | Not provisioned | Provision via Terraform | P2 |
| Sentry wired | **Missing** | `@sentry/nextjs` in deps; **no `sentry.client.config.ts`, no `instrumentation.ts`** | Errors not captured; no source maps uploaded | Add Sentry config, upload source maps in build | P1 |
| Datadog/uptime | Missing | - | No external monitoring | Add uptime check (e.g., Better Uptime, Cronitor) | P2 |
| Microservices | N/A for now | Single Next.js deployable | - | - | - |
| Async work identification | Partial | Webhooks, emails (not implemented), drop releases, order processing | No queue; all sync in request | Add Upstash QStash or Redis queue for emails/notifications | P1 |

---

## Layer 7: CI/CD and Version Control

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Git repo | **Missing** | `git status` → "not a git repository" | **No version control** | `git init`, add `.gitignore`, push to GitHub | P0 |
| GitHub remote | Missing | - | - | Create GitHub repo, push | P0 |
| Branches/protection | Missing | - | - | Protect `main`, require PR reviews | P1 |
| .gitignore | Missing | No file | Secrets, node_modules, .next, .env will be committed | Add comprehensive .gitignore | P0 |
| Commit conventions | Missing | - | - | Add conventional commits + husky | P2 |
| Secrets in history | N/A | No git history yet | - | - | - |
| GitHub Actions | Missing | No `.github/workflows/` | **No CI** | Add workflow: lint, typecheck, test, build, npm audit | P0 |
| Jest unit tests | Partial | Vitest used (4 files, 39 tests); no Jest | - | Keep Vitest; add more unit tests | P2 |
| Playwright E2E | Missing | No e2e tests | Critical flows untested | Add Playwright for signup, drop claim, checkout | P1 |
| ESLint passes | In place | `npm run lint` → clean | - | - | - |
| Semantic versioning | Missing | package.json version `0.1.0`; no tags/changelog | - | Add changelog, tag releases | P2 |
| Feature flags | Missing | - | - | Add simple flag system (e.g., LaunchDarkly or custom) | P3 |
| Deployment strategy | Partial | Vercel preview deployments (when configured) | No rollback procedure documented | Document rollback: `vercel rollback` | P2 |
| Secret management | Partial | Vercel env vars (when configured); GitHub Actions secrets (when configured) | No rotation policy | Document rotation procedure | P2 |

---

## Layer 8: Security and Row-Level Security

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| OWASP Top 10 review | Partial | See below | - | - | - |
| NoSQL injection | **Partial** | `db.ts:183-212` memory query parser handles `$ne`, `$gte`, etc.; MongoDB driver used directly | User input passed to `findOne` without sanitization in some routes | Add Zod validation on ALL query params; never pass raw objects to `findOne` | P1 |
| SQL injection | N/A | No SQL | - | - | - |
| Server-side validation | In place | Zod on all API inputs (`api.ts:22-46`) | - | - | - |
| XSS | Partial | React auto-escapes; no `dangerouslySetInnerHTML` found | - | Audit for any `dangerouslySetInnerHTML` | P2 |
| Security headers | **Partial** | `security.ts:26-31` sets basic headers; **no CSP, no HSTS** | CSP missing breaks inline scripts; HSTS missing | Add CSP (nonce-based), HSTS via middleware or `next.config.ts` | P1 |
| CORS | In place | Same-origin check in `api.ts:48-52` | Blocks legitimate cross-origin if needed | Configure CORS properly if API consumed externally | P2 |
| File upload validation | Missing | No upload endpoint implemented | - | Validate MIME, size, scan for malware when implemented | P2 |
| HTTPS only | Needs manual check | Vercel enforces HTTPS | - | Verify in Vercel dashboard | P1 |
| Encryption in transit | In place | TLS 1.2+ via Vercel/MongoDB Atlas | - | - | - |
| Encryption at rest | Needs manual check | MongoDB Atlas provides encryption at rest | - | Verify Atlas cluster encryption | P1 |
| Security logging | Partial | `log.ts` redacts secrets; audit log in `db.ts:138-144` | No failed login logging; no admin action logging to external SIEM | Log failed logins, admin actions to Sentry/Datadog | P2 |
| npm audit | In place | `npm audit` → 0 vulnerabilities | - | - | - |
| **Row-level security (multi-tenant)** | **Partial** | Some routes check `user.merchantId` or `fanId`; `orders` has unique partial index on `dropId+fanId` | Not systematic; chef could access another chef's drops/orders by ID manipulation | Add middleware/helper to scope ALL queries by owner; add integration tests proving isolation | P1 |

---

## Layer 9: Rate Limiting

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| General API limit | In place | `api.ts:66-68` uses `rateLimit` with 60/min default | - | - | - |
| Stricter auth limits | In place | `auth.ts:41` 5 attempts per 5 min per IP+email | - | - | - |
| Account lockout/backoff | In place | Returns 429 with `Retry-After` (`auth.ts:42`) | No exponential backoff; no permanent lockout | Add progressive delays, alert on repeated 429s | P2 |
| Rate-limit headers | In place | `Retry-After` header on 429 (`api.ts:88-91`) | Missing `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` | Add standard headers | P2 |
| Algorithm | Sliding window | Upstash `Ratelimit.slidingWindow` (`rate-limit.ts:17`) | - | - | - |
| **Shared store (Redis)** | **Broken in fallback** | `rate-limit.ts:9-27` uses Upstash Redis **if configured**; otherwise in-memory `Map` | In-memory fails in serverless (each instance has own Map); **no rate limiting in production without Redis** | **Require UPSTASH_REDIS_REST_URL/TOKEN in production**; fail startup if missing | P0 |
| Tiered limits | Missing | Same limits for all roles | - | Add role-based limits (stricter for anonymous) | P2 |
| 429 monitoring | Missing | No alerting on 429 rate | - | Add Sentry alert on 429 spike | P2 |

---

## Layer 10: Caching and CDN

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Cache-Control on static | In place | Next.js default + `cached` helper in `api.ts:105-106` | - | - | - |
| ETag | In place | Next.js generates ETags for static | - | - | - |
| Next.js caching/ISR | In place | Static pages (○) and dynamic (ƒ) in build output | No explicit `revalidate` or `no-store` on dynamic routes | Add `export const dynamic = 'force-dynamic'` or `revalidate` where needed | P1 |
| Image optimization | In place | `next/image` used; `images.remotePatterns` in `next.config.ts` | Only Unsplash allowed | Add production image domains | P1 |
| Media CDN | Partial | Vercel Edge for static; GCS planned for uploads | No Cloudflare/Cloud CDN for media | Configure GCS + Cloud CDN for uploads | P2 |
| Redis/query caching | Missing | No query caching layer | - | Add Redis caching for frequent reads (merchants, drops) | P2 |
| **Authenticated responses never cached publicly** | **In place** | `security.ts:31` sets `Cache-Control: no-store` on API responses | - | - | - |

---

## Layer 11: Load Balancing, Scaling, Infrastructure

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Vercel LB/autoscaling | In place | Platform-managed | - | - | - |
| Infrastructure as Code | **Missing** | No Terraform, no Vercel config as code | **Manual drift inevitable** | Write Terraform for all resources | P1 |
| Self-hosted reverse proxy | N/A for now | Vercel handles | - | - | - |
| First limits to bite | Identified | 1. MongoDB connections (maxPoolSize: 10) 2. Function timeout (default 60s) 3. Cold starts 4. Paystack/Stripe rate limits | - | Monitor connection pool; increase pool size; add connection pooling (PgBouncer equivalent for Mongo) | P1 |

---

## Layer 12: Error Tracking and Logs

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Sentry on frontend | **Missing** | `@sentry/nextjs` in deps; no config | Errors not captured | Add `sentry.client.config.ts`, `sentry.server.config.ts`, `instrumentation.ts` | P1 |
| Sentry on backend | **Missing** | Same as above | - | Same as above | P1 |
| Error boundaries | Missing | No `error.tsx` in app router | Uncaught errors crash page | Add `error.tsx` and `global-error.tsx` | P1 |
| Custom 404/500 | Partial | 404 works (Next.js default); no custom 500 | - | Add `not-found.tsx`, `error.tsx` | P1 |
| Structured logs | In place | `log.ts` outputs JSON with severity, time, redacted fields | No request ID correlation in logs (added in `api.ts:57`) | Add request ID to all log lines | P1 |
| No secrets/PII in logs | In place | `log.ts:3` redacts keys matching `pass|token|secret|auth|cookie|pin|key` | - | - | - |
| Log destination/retention | Needs manual check | Vercel Logs (7 days default); no external shipper | - | Ship to Datadog/Logtail/Axiom | P2 |
| Health check endpoint | In place | `/api/health` returns component status | Uses seed data, not real DB | Query actual MongoDB | P1 |
| Log querying | Needs manual check | Vercel dashboard; no structured query | - | Add log shipper with query UI | P2 |

---

## Layer 13: Availability and Recovery

| Item | Status | Evidence | Problem/Risk | Fix | Priority |
|------|--------|----------|--------------|-----|----------|
| Database backups | Needs manual check | MongoDB Atlas: continuous backups on M10+; none on free tier | **Free tier has NO backups** | Upgrade to M10+ or implement `mongodump` cron | P0 |
| Backup retention/test | Needs manual check | Atlas: 7-day retention on paid tiers | Restore never tested | Schedule quarterly restore test | P1 |
| Recovery targets | Missing | No RPO/RTO defined | - | Define: RPO < 1hr, RTO < 4hr (example) | P1 |
| Environment reproducibility | **Missing** | No Terraform; env vars undocumented; seed data only | **Cannot recreate from scratch** | Terraform + documented env vars + seed script | P1 |
| Dev/staging/prod parity | Missing | Only local dev; no staging env | - | Add staging Vercel project + Atlas cluster | P1 |
| Rollback procedure | Missing | Vercel supports instant rollback | Not documented | Document: `vercel rollback <deployment-url>` | P1 |
| Uptime monitoring | Missing | - | - | Add Better Uptime / Cronitor | P1 |
| Failover automation | N/A for now | Vercel handles; Atlas has auto-failover on M10+ | - | - | - |
| Runbook | Missing | - | - | Create runbook for: site down, DB corrupted, secret leaked | P1 |
| Critical account access | Needs manual check | Domain registrar, Vercel, Atlas, GitHub, GCP | - | Document in 1Password/secure vault; 2+ people | P1 |

---

## Extra Findings (Not in 13 Layers)

| Area | Finding | Risk | Fix | Priority |
|------|---------|------|-----|----------|
| **Three data layers** | `db.ts` (MongoDB + memory), `store.ts` (memory + optional MongoDB), `CHEF4-store.ts` (seed data only) | Inconsistent data; frontend uses seed, API uses MongoDB; no single source of truth | **Consolidate to one data layer** (prefer `db.ts` with required MongoDB) | P0 |
| **Email delivery** | No email service configured (no SendGrid, Resend, Postmark) | No verification emails, no order confirmations | Add Resend (free tier) or SendGrid | P1 |
| **Legal pages** | No Terms of Service, Privacy Policy, Cookie Policy | Legal compliance risk | Add `/terms`, `/privacy`, `/cookies` pages | P1 |
| **Accessibility** | No automated a11y testing; missing skip links, focus management | WCAG non-compliance | Add axe-core to CI; fix violations | P2 |
| **SEO** | No sitemap.xml, robots.txt, structured data | Poor search visibility | Add `next-sitemap`, JSON-LD for products | P2 |
| **Payment edge cases** | No handling of partial refunds, chargebacks, failed payouts | Financial discrepancies | Implement webhook handlers for all Stripe/Paystack events | P2 |
| **Courier tracking** | No real-time location updates; mock coordinates | Not a real courier app | Add WebSocket/SSE for live tracking | P3 |
| **Push notifications** | Service worker registered but no push implementation | No order updates to users | Add Web Push API with VAPID keys | P3 |
| **Internationalization** | Hardcoded English; currency NGN only | Cannot expand to London/NY | Add i18n (next-intl), multi-currency | P3 |

---

## 13-Layer Scoreboard

| Layer | In Place | Partial | Missing | Broken | N/A | Needs Manual Check |
|-------|----------|---------|---------|--------|-----|-------------------|
| 1. Front-end Foundation | 5 | 4 | 0 | 0 | 0 | 1 |
| 2. APIs & Backend | 6 | 5 | 3 | 1 | 0 | 0 |
| 3. Database & Storage | 3 | 5 | 2 | 1 | 0 | 2 |
| 4. Auth & Permissions | 5 | 4 | 1 | 0 | 0 | 0 |
| 5. Hosting (Vercel) | 2 | 2 | 3 | 0 | 0 | 3 |
| 6. Cloud/Monitoring | 0 | 1 | 7 | 0 | 2 | 1 |
| 7. CI/CD & Git | 1 | 0 | 9 | 0 | 0 | 0 |
| 8. Security/RLS | 5 | 5 | 2 | 0 | 1 | 0 |
| 9. Rate Limiting | 3 | 2 | 2 | 1 | 0 | 0 |
| 10. Caching/CDN | 4 | 2 | 2 | 0 | 0 | 0 |
| 11. Scaling/Infra | 1 | 1 | 1 | 0 | 1 | 0 |
| 12. Error Tracking | 1 | 2 | 4 | 0 | 0 | 2 |
| 13. Availability/Recovery | 0 | 1 | 7 | 0 | 0 | 4 |
| **TOTAL** | **36** | **34** | **43** | **3** | **4** | **13** |

---

## Top Blockers (P0 - Block Deployment / Security / Data Loss)

1. **No git repository** — Cannot deploy, no version control, no CI/CD. **Fix:** `git init`, add `.gitignore`, push to GitHub.
2. **MongoDB silent fallback** — App runs without DB; data lost on restart; production would silently corrupt. **Fix:** Throw on missing MongoDB in production.
3. **Vercel Hobby plan non-commercial** — ToS prohibits commerce on free tier. **Fix:** Upgrade to Pro ($20/mo) before launch.
4. **In-memory rate limiting** — Falls back to `Map` without Redis; **no rate limiting in serverless production**. **Fix:** Require Upstash Redis env vars; fail startup if missing.
5. **Drop oversell in fallback** — `claimPortion` atomic in MongoDB but NOT in memory fallback. **Fix:** Remove fallback or add mutex.
6. **No backups on MongoDB free tier** — Data loss irreversible. **Fix:** Upgrade Atlas to M10+ or implement `mongodump` cron.
7. **Three conflicting data layers** — Frontend uses seed data, API uses MongoDB, some APIs use `store.ts`. **Fix:** Consolidate to single `db.ts` layer.

---

## Quick Wins (≤30 minutes each)

| Fix | Time | How |
|-----|------|-----|
| Add `.gitignore` | 5 min | Copy from Next.js template; add `.env`, `.next`, `node_modules`, `*.log` |
| Init git repo & push | 10 min | `git init && git add . && git commit -m "init" && gh repo create` |
| Add GitHub Actions CI | 15 min | Create `.github/workflows/ci.yml` with lint, typecheck, test, build, audit |
| Require MongoDB in production | 5 min | In `db.ts:392`, check `process.env.NODE_ENV === 'production'` and throw instead of fallback |
| Require Upstash Redis in production | 5 min | In `rate-limit.ts:9`, throw if `!url && process.env.NODE_ENV === 'production'` |
| Add error.tsx / not-found.tsx | 10 min | Create `app/error.tsx` and `app/not-found.tsx` with friendly UI |
| Add CSP header | 15 min | Add middleware or `next.config.ts` headers with nonce for inline scripts |
| Document Vercel Pro requirement | 5 min | Add to README: "Pro plan required for commerce" |
| Add sitemap.xml generation | 10 min | Install `next-sitemap`, add postbuild script |
| Add terms/privacy pages | 15 min | Create `app/terms/page.tsx`, `app/privacy/page.tsx` with placeholder content |

---

## Recommended Fix Order

1. **Foundation (Week 1)**
   - Git init + GitHub + CI/CD (P0)
   - MongoDB required in prod + Upstash required in prod (P0)
   - Vercel Pro plan decision (P0)
   - Consolidate data layers (P0)

2. **Production Hardening (Week 2)**
   - Terraform for Vercel + Atlas + DNS + GCS (P1)
   - Sentry integration (P1)
   - Email service (Resend) + verification/reset flows (P1)
   - CSRF protection (P1)
   - CSP + HSTS headers (P1)
   - Ownership checks on all resources (P1)
   - MongoDB Atlas backup upgrade (P0→P1)

3. **Operational Excellence (Week 3-4)**
   - Staging environment (P1)
   - Playwright E2E tests for critical flows (P1)
   - Uptime monitoring (P1)
   - Runbooks (P1)
   - Pagination on list endpoints (P2)
   - Query caching with Redis (P2)
   - Automated migration tool (P2)

4. **Scale & Polish (Month 2+)**
   - Feature flags (P3)
   - i18n / multi-currency (P3)
   - Real-time courier tracking (P3)
   - Push notifications (P3)

---

## Questions for You

1. **Vercel Pro vs Enterprise**: Current traffic estimates? Pro ($20/mo) includes 1TB bandwidth, 1000 serverless function GB-hours. Enterprise adds SSO, SAML, custom contracts. Which fits?

2. **MongoDB Atlas tier**: M0 (free, no backups) → M10 ($57/mo, backups, 2GB storage). Will you upgrade, or prefer `mongodump` cron to GCS (cheaper but manual)?

3. **Email provider preference**: Resend (3k emails/mo free, React Email compatible) vs SendGrid (100/day free)? Resend recommended for Next.js.

4. **Sentry plan**: Free tier (5k errors/mo) sufficient for launch? Need to add DSN to Vercel env vars.

5. **Domain**: Have a domain registered? Need to configure DNS (Cloudflare recommended for free CDN/WAF).

6. **Staging environment**: Want a separate `staging.chef4.app` Vercel project + Atlas cluster? Recommended for safe deploys.

7. **Legal entity**: Jurisdiction for Terms/Privacy? Nigeria (NGN currency suggests Lagos-based). Need local legal review.

8. **Payment provider priority**: Paystack (Nigeria focus) vs Stripe (international)? Both configured; which is primary for launch?

9. **Team access**: Who holds Vercel/Atlas/GitHub/GCP credentials? Need 2+ people for bus factor.

10. **Launch timeline**: Target date? Drives which P1/P2 items are truly blocking.

---

*Report generated by automated audit. No code changes made. Ready for your prioritization.*