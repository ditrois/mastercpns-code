import { describe, expect, it } from "vitest";
import {
  generateSessionToken,
  hashSessionToken,
  sessionExpiryFrom,
  shouldRenewSession,
} from "@/server/auth/session";

const HARI_MS = 1000 * 60 * 60 * 24;

describe("token sesi", () => {
  it("token acak, unik, dan cukup panjang", () => {
    const a = generateSessionToken();
    const b = generateSessionToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43); // 32 byte base64url
  });

  it("hash token deterministik dan tidak sama dengan tokennya", () => {
    const token = generateSessionToken();
    expect(hashSessionToken(token)).toBe(hashSessionToken(token));
    expect(hashSessionToken(token)).not.toBe(token);
    expect(hashSessionToken(token)).toHaveLength(64); // sha256 hex
  });
});

describe("masa berlaku geser", () => {
  const now = new Date("2026-07-03T00:00:00Z");

  it("berlaku 30 hari sejak sekarang", () => {
    expect(sessionExpiryFrom(now).getTime() - now.getTime()).toBe(
      30 * HARI_MS,
    );
  });

  it("tidak diperpanjang saat sisa masih > 15 hari", () => {
    const expiresAt = new Date(now.getTime() + 20 * HARI_MS);
    expect(shouldRenewSession(expiresAt, now)).toBe(false);
  });

  it("diperpanjang saat sisa < 15 hari", () => {
    const expiresAt = new Date(now.getTime() + 10 * HARI_MS);
    expect(shouldRenewSession(expiresAt, now)).toBe(true);
  });
});
