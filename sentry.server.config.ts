import * as Sentry from "@sentry/nextjs";

const sentryServerConfig = {
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  enabled: process.env.NODE_ENV === "production",
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 0,
};

export default sentryServerConfig;

Sentry.init(sentryServerConfig);
