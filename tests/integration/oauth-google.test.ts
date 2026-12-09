import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { affiliates, users } from "@/db/schema";
import { resolveReferralAffiliateId } from "@/server/services/auth";
import { tautkanAtauBuatPenggunaGoogle } from "@/server/services/oauth-google";
import { testDb, truncateMutableTables } from "./helpers";

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("skema google oauth", () => {
  it("bisa membuat user tanpa passwordHash tapi punya googleId", async () => {
    const db = testDb();
    const [u] = await db
      .insert(users)
      .values({
        email: "google-user@cpns.test",
        displayName: "Google User",
        googleId: "google-sub-123",
        googleEmail: "google-user@cpns.test",
      })
      .returning();
    expect(u.passwordHash).toBeNull();
    expect(u.googleId).toBe("google-sub-123");
  });

  it("googleId unik — dua user dengan sub sama ditolak", async () => {
    const db = testDb();
    await db.insert(users).values({
      email: "a@cpns.test",
      displayName: "A",
      googleId: "dup-sub",
    });
    await expect(
      db.insert(users).values({
        email: "b@cpns.test",
        displayName: "B",
        googleId: "dup-sub",
      }),
    ).rejects.toThrow();
  });
});

function profil(over: Partial<{ sub: string; email: string; emailVerified: boolean; name: string }> = {}) {
  return { sub: "sub-1", email: "new@cpns.test", emailVerified: true, name: "Baru", ...over };
}

describe("tautkanAtauBuatPenggunaGoogle", () => {
  it("kasus 3: tidak ada akun → buat user baru (baru=true), tanpa password, email terverifikasi", async () => {
    const db = testDb();
    const hasil = await tautkanAtauBuatPenggunaGoogle(db, profil());
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    expect(hasil.baru).toBe(true);
    const [u] = await db.select().from(users).where(eq(users.id, hasil.userId));
    expect(u.googleId).toBe("sub-1");
    expect(u.passwordHash).toBeNull();
    expect(u.emailVerifiedAt).not.toBeNull();
    expect(u.whatsappNumber).toBeNull();
  });

  it("kasus 2: akun email cocok belum tertaut → auto-link (baru=false), set googleId", async () => {
    const db = testDb();
    const [lama] = await db
      .insert(users)
      .values({ email: "lama@cpns.test", displayName: "Lama", passwordHash: "h", whatsappNumber: "0812" })
      .returning();
    const hasil = await tautkanAtauBuatPenggunaGoogle(db, profil({ email: "lama@cpns.test", sub: "sub-lama" }));
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    expect(hasil.baru).toBe(false);
    expect(hasil.userId).toBe(lama.id);
    const [u] = await db.select().from(users).where(eq(users.id, lama.id));
    expect(u.googleId).toBe("sub-lama");
    expect(u.emailVerifiedAt).not.toBeNull();
  });

  it("kasus 2b: akun email cocok tapi googleId berbeda → di-relink ke sub baru (baru=false)", async () => {
    const db = testDb();
    const [lama] = await db
      .insert(users)
      .values({
        email: "relink@cpns.test",
        displayName: "Relink User",
        passwordHash: "h",
        whatsappNumber: "0812",
        googleId: "sub-lama",
      })
      .returning();
    const hasil = await tautkanAtauBuatPenggunaGoogle(db, profil({ email: "relink@cpns.test", sub: "sub-baru" }));
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    expect(hasil.baru).toBe(false);
    expect(hasil.userId).toBe(lama.id);
    const [u] = await db.select().from(users).where(eq(users.id, lama.id));
    expect(u.googleId).toBe("sub-baru");
  });

  it("kasus 1: sudah tertaut → login (baru=false)", async () => {
    const db = testDb();
    const [ada] = await db
      .insert(users)
      .values({ email: "t@cpns.test", displayName: "T", googleId: "sub-ada", whatsappNumber: "0812" })
      .returning();
    const hasil = await tautkanAtauBuatPenggunaGoogle(db, profil({ email: "t@cpns.test", sub: "sub-ada" }));
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    expect(hasil.userId).toBe(ada.id);
    expect(hasil.baru).toBe(false);
  });

  it("email_verified=false → tolak", async () => {
    const hasil = await tautkanAtauBuatPenggunaGoogle(testDb(), profil({ emailVerified: false }));
    expect(hasil.ok).toBe(false);
    if (hasil.ok) return;
    expect(hasil.error).toBe("google_unverified");
  });
});

describe("resolveReferralAffiliateId", () => {
  it("mengembalikan affiliate id saat refCode cocok", async () => {
    const db = testDb();
    const [owner] = await db
      .insert(users)
      .values({ email: "own@cpns.test", displayName: "Owner", passwordHash: "h" })
      .returning();
    const [aff] = await db
      .insert(affiliates)
      .values({ userId: owner.id, code: "ABC123", approvedAt: new Date() })
      .returning();
    expect(await resolveReferralAffiliateId(db, "abc123")).toBe(aff.id);
  });

  it("null saat tidak ada refCode dan tidak ada fallback Jyo", async () => {
    expect(await resolveReferralAffiliateId(testDb(), undefined)).toBeNull();
  });
});
