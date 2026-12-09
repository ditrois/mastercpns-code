import * as Sentry from "@sentry/nextjs";
import { clientDsn, redaksiSensitif, sentryEnabled } from "@/lib/sentry";

Sentry.init({
  dsn: clientDsn(),
  enabled: sentryEnabled(),
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  beforeSend: (event) => redaksiSensitif(event),
});

// Lacak transisi navigasi App Router untuk pelacakan performa.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
