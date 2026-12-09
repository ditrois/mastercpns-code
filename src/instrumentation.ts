import { redaksiSensitif, sentryEnabled, serverDsn } from "@/lib/sentry";

export async function register() {
  // Node.js (server) maupun Edge (middleware) sama-sama diinisialisasi.
  if (
    process.env.NEXT_RUNTIME === "nodejs" ||
    process.env.NEXT_RUNTIME === "edge"
  ) {
    const { init } = await import("@sentry/nextjs");
    init({
      dsn: serverDsn(),
      enabled: sentryEnabled(),
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0.1,
      // Jangan kirim data sensitif
      beforeSend: (event) => redaksiSensitif(event),
    });
  }
}

// Tangkap error nested (Server Components, route handlers) ke Sentry.
export async function onRequestError(
  ...args: Parameters<typeof import("@sentry/nextjs").captureRequestError>
) {
  const { captureRequestError } = await import("@sentry/nextjs");
  return captureRequestError(...args);
}
