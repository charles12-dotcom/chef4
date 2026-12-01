# AUTH_DIAGNOSIS

## Email registration
- Symptom: POST /api/auth/register; uses MongoDB cols() with in-memory fallback.
- Root cause: users stored in fallback lost on restart; no Supabase yet.
- Evidence: src/app/api/auth/register/route.ts inserts into users collection.

## Email login
- Symptom: POST /api/auth/login; createSession uses cookies() directly while route returns JSON; session cookie set but client expects role. Works in dev with memory DB.
- Root cause: depends on MongoDB/in-memory; no persistence across restarts.

## Social (Google, X/Twitter, others)
- Symptom: No OAuth routes exist; [action] route may handle. No Google/X client wiring.
- Root cause: No OAuth credentials or redirect URIs configured; no Supabase Auth.
- Evidence: no /api/auth/oauth/* routes; grep shows no oauth references.

## Planned fix
- Phase 2: replace MongoDB with Supabase Auth (cookie SSR), add OAuth providers behind feature flags, hide unconfigured providers.
EOF