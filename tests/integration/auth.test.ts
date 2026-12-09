import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { sessions, users } from "@/db/schema";
import {
  createSession,
  generateSessionToken,
  hashSessionToken,
  invalidateSession,
  validateSessionToken,
} from "@/server/auth/session";
import { daftarSebagaiAfiliasi } from "@/server/services/affiliate";
import { loginUser, registerUser } from "@/server/services/auth";
import { testDb, truncateMutableTables } from "./helpers";

const HARI_MS = 1000 * 60 * 60 * 24;

describe("layanan auth", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  it("registrasi menyimpan email huruf kecil", async () => {
    const db = testDb();
    const hasil = await registerUser(db, {
      email: "Budi@CPNS.Test",
      password: "sandi-rahasia1",
      displayName: "Budi",
    });
    expect(hasil.ok).toBe(true);
    if (hasil.ok) expect(hasil.user.email).toBe("budi@cpns.test");
  });

  it("email duplikat ditolak (tanpa peduli kapitalisasi)", async () => {
    const db = testDb();
    await registerUser(db, {
      email: "budi@cpns.test",
      password: "sandi-rahasia1",
      displayName: "Budi",
    });
    const kedua = await registerUser(db, {
      email: "BUDI@cpns.test",
      password: "sandi-lain12",
      displayName: "Budi Kedua",
    });
    expect(kedua).toEqual({ ok: false, error: "Email sudah terdaftar" });
  });

  it("whatsappNumber disimpan dan dipangkas whitespace", async () => {
    const db = testDb();
    const hasil = await registerUser(db, {
      email: "wa@cpns.test",
      password: "sandi-rahasia1",
      displayName: "WA User",
      whatsappNumber: " 0812-3456 ",
    });
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    const [baris] = await db
      .select({ wa: users.whatsappNumber })
      .from(users)
      .where(eq(users.id, hasil.user.id));
    expect(baris.wa).toBe("0812-3456");
  });

  it("whatsappNumber opsional: tidak diisi → null", async () => {
    const db = testDb();
    const hasil = await registerUser(db, {
      email: "nowa@cpns.test",
      password: "sandi-rahasia1",
      displayName: "No WA",
    });
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    const [baris] = await db
      .select({ wa: users.whatsappNumber })
      .from(users)
      .where(eq(users.id, hasil.user.id));
    expect(baris.wa).toBeNull();
  });

  it("masuk dengan kredensial benar", async () => {
    const db = testDb();
    await registerUser(db, {
      email: "budi@cpns.test",
      password: "sandi-rahasia1",
      displayName: "Budi",
    });
    const masuk = await loginUser(db, {
      email: "budi@cpns.test",
      password: "sandi-rahasia1",
    });
    expect(masuk.ok).toBe(true);
  });

  it("daftar dengan refCode valid → referredByAffiliateId tersimpan", async () => {
    const db = testDb();

    // Buat afiliator terlebih dahulu
    const [afiliasiUser] = await db
      .insert(users)
      .values({ email: "aff@cpns.test", passwordHash: "h", displayName: "Afiliator" })
      .returning();
    const afiliasi = await daftarSebagaiAfiliasi(db, afiliasiUser.id);

    // Daftar pengguna baru dengan refCode
    const hasil = await registerUser(db, {
      email: "beli@cpns.test",
      password: "sandi-rahasia1",
      displayName: "Pembeli",
      refCode: afiliasi.code,
    });
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;

    const [baris] = await db
      .select({ referredByAffiliateId: users.referredByAffiliateId })
      .from(users)
      .where(eq(users.id, hasil.user.id));
    expect(baris.referredByAffiliateId).toBe(afiliasi.id);
  });

  it("daftar dengan refCode tidak valid → referredByAffiliateId null", async () => {
    const db = testDb();
    const hasil = await registerUser(db, {
      email: "tanpaaff@cpns.test",
      password: "sandi-rahasia1",
      displayName: "Tanpa Ref",
      refCode: "TIDAKADA",
    });
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;

    const [baris] = await db
      .select({ referredByAffiliateId: users.referredByAffiliateId })
      .from(users)
      .where(eq(users.id, hasil.user.id));
    expect(baris.referredByAffiliateId).toBeNull();
  });

  it("kata sandi salah dan email tak dikenal memberi pesan yang sama", async () => {
    const db = testDb();
    await registerUser(db, {
      email: "budi@cpns.test",
      password: "sandi-rahasia1",
      displayName: "Budi",
    });
    const salahSandi = await loginUser(db, {
      email: "budi@cpns.test",
      password: "sandi-keliru",
    });
    const takDikenal = await loginUser(db, {
      email: "hantu@cpns.test",
      password: "sandi-rahasia1",
    });
    expect(salahSandi).toEqual({
      ok: false,
      error: "Email atau kata sandi salah",
    });
    expect(takDikenal).toEqual(salahSandi);
  });
});

describe("siklus hidup sesi", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  async function buatPengguna() {
    const db = testDb();
    const hasil = await registerUser(db, {
      email: "sesi@cpns.test",
      password: "sandi-rahasia1",
      displayName: "Sesi",
    });
    if (!hasil.ok) throw new Error("gagal membuat pengguna");
    return hasil.user;
  }

  it("buat lalu validasi sesi mengembalikan pengguna", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const token = generateSessionToken();
    await createSession(db, token, user.id);

    const hasil = await validateSessionToken(db, token);
    expect(hasil?.email).toBe("sesi@cpns.test");
  });

  it("token tak dikenal → null", async () => {
    expect(await validateSessionToken(testDb(), "token-palsu")).toBeNull();
  });

  it("sesi kedaluwarsa dihapus dan → null", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const token = generateSessionToken();
    await db.insert(sessions).values({
      id: hashSessionToken(token),
      userId: user.id,
      expiresAt: new Date(Date.now() - 1000),
    });

    expect(await validateSessionToken(db, token)).toBeNull();
    const sisa = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, hashSessionToken(token)));
    expect(sisa).toHaveLength(0);
  });

  it("sesi hampir kedaluwarsa diperpanjang (masa berlaku geser)", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const token = generateSessionToken();
    const hampirHabis = new Date(Date.now() + 2 * HARI_MS);
    await db.insert(sessions).values({
      id: hashSessionToken(token),
      userId: user.id,
      expiresAt: hampirHabis,
    });

    await validateSessionToken(db, token);

    const [sesudah] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, hashSessionToken(token)));
    expect(sesudah.expiresAt.getTime()).toBeGreaterThan(
      hampirHabis.getTime(),
    );
  });

  it("keluar menghapus sesi", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const token = generateSessionToken();
    await createSession(db, token, user.id);

    await invalidateSession(db, token);
    expect(await validateSessionToken(db, token)).toBeNull();
  });

  it("menghapus pengguna ikut menghapus sesinya (cascade)", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const token = generateSessionToken();
    await createSession(db, token, user.id);

    await db.delete(users).where(eq(users.id, user.id));
    const sisa = await db.select().from(sessions);
    expect(sisa).toHaveLength(0);
  });
});
