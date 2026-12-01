import { z } from "zod";

const DEV_FALLBACK_SECRET = "chef4-dev-secret-change-in-production";

const schema = z.object({
  MONGODB_URI: z.string().min(10).default("mongodb://127.0.0.1:27017/chef4"),
  MONGODB_DB: z.string().default("chef4"),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters").default(DEV_FALLBACK_SECRET),
  APP_URL: z.string().url().default("http://localhost:3000"),
  PAYSTACK_SECRET_KEY: z.string().optional(),
  PAYSTACK_WEBHOOK_SECRET: z.string().optional(),
  FX_NGN_PER_USD: z.coerce.number().positive().default(1500),
  PLATFORM_FEE_DROP: z.coerce.number().min(0).max(0.5).default(0.05),
  PLATFORM_FEE_SUB: z.coerce.number().min(0).max(0.5).default(0.1),
  GCP_SERVICE_ACCOUNT_JSON: z.string().optional(),
  GCS_PRIVATE_BUCKET: z.string().optional(),
  GCS_PUBLIC_BUCKET: z.string().optional(),
  MEDIA_BASE_URL: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
});

let cached: z.infer<typeof schema> | undefined;
/** Read lazily so `next build` works without local secrets. */
export function env() {
  if (cached) return cached;
  const parsed = schema.parse(process.env);
  const isRuntimeProd =
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build";
  if (isRuntimeProd && parsed.AUTH_SECRET === DEV_FALLBACK_SECRET) {
    throw new Error("AUTH_SECRET must be set to a strong secret in production");
  }
  return (cached = parsed);
}
