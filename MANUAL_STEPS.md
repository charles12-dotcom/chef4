# MANUAL_STEPS

## 1. Create Supabase projects (unblocks Phase 2)

1. Go to https://supabase.com/dashboard -> New project.
2. Create **chef-hub-dev** (free tier, region closest to Nigeria: pick "West EU (London)" or "EU Central" if Africa unavailable; cannot change later).
3. Create **chef-hub-prod** (same region).
4. For each project: Settings -> API -> copy `Project URL` and `anon` key and `service_role` key.
5. Settings -> Database -> Connection string -> use the **pooler** (port 6543, transaction mode) for Vercel/GitHub Actions. Direct (5432) is IPv6-only and unreachable from Vercel.
6. In each project: Authentication -> Providers -> enable Email (dev: disable email confirmation; prod: enable only after SMTP). Enable Google and X (OAuth 2.0) with redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`.

## 2. OAuth credentials

### Google
- Google Cloud Console -> APIs & Services -> Credentials -> Create OAuth client ID (Web application).
- Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
- Consent screen: set to Production (not Testing) so non-test users can sign in.
- Paste Client ID + Secret into Supabase -> Auth -> Providers -> Google.

### X (Twitter)
- X Developer Portal -> create app with OAuth 2.0, request email from users.
- Callback URL: `https://<project-ref>.supabase.co/auth/v1/callback`.
- Paste Client ID + Secret into Supabase -> Auth -> Providers -> X.
- If X free tier blocks sign-in, hide the button and note here.

## 3. Env vars (Vercel + local .env)

NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon>
SUPABASE_SERVICE_ROLE_KEY=<service_role>   (server only, never client)
DATABASE_URL=<pooler connection string>
DEV_MEMORY_DB=1  (local dev only, never production)

## 4. Upstash Redis (Phase 3)
- https://console.upstash.com -> create free Redis DB -> copy REST URL + token.
- UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN.

## 5. Vercel
- Connect GitHub repo -> set env vars per environment (Development/Preview/Production) -> deploy preview first.

## 6. Domain cutover (later)
- Vercel domain, Supabase site URL + redirect list, OAuth redirect URIs, Resend DNS (SPF/DKIM/DMARC), SITE_URL env var.

## 7. Legal review
- Review Terms/Privacy/Refund pages before live payments (not legal advice).

## 8. Hosting revisit
- Vercel Hobby is non-commercial; revisit before first live-mode payment. Cheapest options at that point: Vercel Pro $20/mo, or migrate to another host (config is env-based).
EOF