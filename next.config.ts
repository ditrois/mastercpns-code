import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  // Binari native argon2 tidak boleh di-bundle oleh Next
  serverExternalPackages: ["@node-rs/argon2", "web-push"],
};

export default withSentryConfig(nextConfig, {
  org: "ditrois",
  project: "mastercpns",
  // Diam saat lokal; tampilkan log saat CI.
  silent: !process.env.CI,
  // Perlebar cakupan unggah agar stack trace klien ter-de-minify.
  widenClientFileUpload: true,
  // Unggah source map hanya bila token tersedia (mis. Vercel prod).
  // Tanpa SENTRY_AUTH_TOKEN, build tetap berhasil (unggah dilewati).
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
});
