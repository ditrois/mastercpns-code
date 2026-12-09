import { afterEach, describe, expect, it } from "vitest";
import {
  redaksiSensitif,
  SENTRY_DSN_DEFAULT,
  sentryEnabled,
} from "@/lib/sentry";

describe("redaksiSensitif", () => {
  it("menutup field sensitif pada request.data", () => {
    const event = {
      request: {
        data: {
          email: "budi@cpns.test",
          password: "rahasia123",
          passwordHash: "$argon2...",
          kataSandi: "rahasia",
          token: "abc",
          auth: "xyz",
          p256dh: "key",
        },
      },
    };
    const hasil = redaksiSensitif(event);
    const data = hasil.request.data as Record<string, string>;
    expect(data.email).toBe("budi@cpns.test"); // non-sensitif tetap
    expect(data.password).toBe("[REDACTED]");
    expect(data.passwordHash).toBe("[REDACTED]");
    expect(data.kataSandi).toBe("[REDACTED]");
    expect(data.token).toBe("[REDACTED]");
    expect(data.auth).toBe("[REDACTED]");
    expect(data.p256dh).toBe("[REDACTED]");
  });

  it("aman untuk event tanpa request.data", () => {
    expect(redaksiSensitif({})).toEqual({});
    expect(redaksiSensitif(null)).toBeNull();
    expect(redaksiSensitif({ request: {} })).toEqual({ request: {} });
  });

  it("DSN default berupa URL ingest Sentry yang valid", () => {
    expect(SENTRY_DSN_DEFAULT).toMatch(/^https:\/\/.+@o\d+\.ingest\..*sentry\.io\/\d+$/);
  });
});

describe("sentryEnabled", () => {
  const asli = {
    v: process.env.VERCEL_ENV,
    npv: process.env.NEXT_PUBLIC_VERCEL_ENV,
  };
  afterEach(() => {
    process.env.VERCEL_ENV = asli.v;
    process.env.NEXT_PUBLIC_VERCEL_ENV = asli.npv;
  });

  it("aktif hanya di produksi Vercel", () => {
    process.env.VERCEL_ENV = "production";
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    expect(sentryEnabled()).toBe(true);
  });

  it("nonaktif di preview", () => {
    process.env.VERCEL_ENV = "preview";
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    expect(sentryEnabled()).toBe(false);
  });

  it("nonaktif di lokal/CI (tanpa VERCEL_ENV)", () => {
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    expect(sentryEnabled()).toBe(false);
  });
});
