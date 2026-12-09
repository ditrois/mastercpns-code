/**
 * Konfigurasi bersama Sentry (server, edge, klien).
 *
 * DSN Sentry bersifat publik — memang tertanam di bundle klien — jadi aman
 * dijadikan default. Tetap bisa ditimpa lewat env agar fleksibel per lingkungan.
 */
export const SENTRY_DSN_DEFAULT =
  "https://d047ac08cc7dc7623b14c521c1842d03@o4511677977853952.ingest.us.sentry.io/4511691888066560";

/** DSN untuk sisi server/edge (boleh pakai NEXT_PUBLIC_ sebagai cadangan). */
export function serverDsn(): string {
  return (
    process.env.SENTRY_DSN ||
    process.env.NEXT_PUBLIC_SENTRY_DSN ||
    SENTRY_DSN_DEFAULT
  );
}

/** DSN untuk sisi klien (hanya NEXT_PUBLIC_ yang tersedia di browser). */
export function clientDsn(): string {
  return process.env.NEXT_PUBLIC_SENTRY_DSN || SENTRY_DSN_DEFAULT;
}

/**
 * Aktif hanya pada deployment produksi Vercel. Vercel menyetel `VERCEL_ENV`
 * (server) dan mengekspos `NEXT_PUBLIC_VERCEL_ENV` (klien) secara otomatis.
 * Dengan begitu preview, lokal, dan CI/E2E (yang menjalankan `next start`
 * tanpa VERCEL_ENV) tidak membanjiri Sentry dengan noise.
 */
export function sentryEnabled(): boolean {
  const env = process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL_ENV;
  return env === "production";
}

/** Field yang tak boleh ikut terkirim ke Sentry. */
const FIELD_SENSITIF = [
  "password",
  "passwordHash",
  "kataSandi",
  "sandi",
  "token",
  "auth",
  "p256dh",
];

/**
 * Redaksi field sensitif dari payload request sebelum dikirim ke Sentry.
 * Mengembalikan event yang sama (dimutasi in-place) atau null.
 */
export function redaksiSensitif<T extends { request?: { data?: unknown } } | null>(
  event: T,
): T {
  if (event?.request?.data && typeof event.request.data === "object") {
    const data = event.request.data as Record<string, unknown>;
    for (const k of FIELD_SENSITIF) {
      if (k in data) data[k] = "[REDACTED]";
    }
  }
  return event;
}
