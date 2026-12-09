import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { affiliateCommissions, affiliates, payments, users } from "@/db/schema";
import { daftarSebagaiAfiliasi, getAfiliasi } from "@/server/services/affiliate";
import {
  buatPembayaran,
  pembayaranPending,
  setujuiPembayaran,
  tolakPembayaran,
} from "@/server/services/payments";
import { getStatusPremium } from "@/server/services/premium";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(nama = "Pembayar") {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `bayar-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: nama,
    })
    .returning();
  return user;
}

const HARI_MS = 24 * 60 * 60 * 1000;

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("pembuatan pembayaran", () => {
  it("membuat pending dengan nominal sesuai paket", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const { pembayaran, baru } = await buatPembayaran(db, user.id, "tahunan");
    expect(baru).toBe(true);
    expect(pembayaran.amount).toBe(499_000);
    expect(pembayaran.status).toBe("pending");
  });

  it("kodeUnik dihasilkan dalam rentang 100–999", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const { pembayaran } = await buatPembayaran(db, user.id, "tahunan");
    expect(pembayaran.kodeUnik).toBeGreaterThanOrEqual(100);
    expect(pembayaran.kodeUnik).toBeLessThanOrEqual(999);
  });

  it("kodeUnik idempoten: pembayaran yang sama mengembalikan kode yang sama", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const pertama = await buatPembayaran(db, user.id, "tahunan");
    const kedua = await buatPembayaran(db, user.id, "tahunan"); // pending ganda — kembali ke pertama
    expect(kedua.baru).toBe(false);
    expect(kedua.pembayaran.kodeUnik).toBe(pertama.pembayaran.kodeUnik);
  });

  it("pending ganda dicegah — pembayaran lama dikembalikan", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const pertama = await buatPembayaran(db, user.id, "tahunan");
    const kedua = await buatPembayaran(db, user.id, "tahunan");
    expect(kedua.baru).toBe(false);
    expect(kedua.pembayaran.id).toBe(pertama.pembayaran.id);

    const semua = await db
      .select()
      .from(payments)
      .where(eq(payments.userId, user.id));
    expect(semua).toHaveLength(1);
  });
});

describe("verifikasi pembayaran", () => {
  it("setujui tahunan → premium 365 hari + jejak verifikator", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const admin = await buatPengguna("Admin");
    const { pembayaran } = await buatPembayaran(db, user.id, "tahunan");

    const now = new Date();
    const hasil = await setujuiPembayaran(db, pembayaran.id, admin.id, now);
    expect(hasil.ok).toBe(true);

    const status = await getStatusPremium(db, user.id, now);
    expect(status.premium).toBe(true);
    expect(status.sampai!.getTime()).toBe(now.getTime() + 365 * HARI_MS);

    const [baris] = await db
      .select()
      .from(payments)
      .where(eq(payments.id, pembayaran.id));
    expect(baris.status).toBe("approved");
    expect(baris.verifiedBy).toBe(admin.id);
  });

  it("setujui tahunan menumpuk dari sisa masa premium", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const admin = await buatPengguna("Admin");
    const now = new Date();

    // sudah premium 10 hari ke depan
    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() + 10 * HARI_MS) })
      .where(eq(users.id, user.id));

    const { pembayaran } = await buatPembayaran(db, user.id, "tahunan");
    await setujuiPembayaran(db, pembayaran.id, admin.id, now);

    const status = await getStatusPremium(db, user.id, now);
    expect(status.sampai!.getTime()).toBe(
      now.getTime() + (10 + 365) * HARI_MS,
    );
  });

  it("persetujuan ganda tidak menggandakan premium", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const admin = await buatPengguna("Admin");
    const { pembayaran } = await buatPembayaran(db, user.id, "tahunan");

    const now = new Date();
    await setujuiPembayaran(db, pembayaran.id, admin.id, now);
    const kedua = await setujuiPembayaran(db, pembayaran.id, admin.id, now);
    expect(kedua.ok).toBe(false);

    const status = await getStatusPremium(db, user.id, now);
    expect(status.sampai!.getTime()).toBe(now.getTime() + 365 * HARI_MS);
  });

  it("tolak: status rejected, tanpa premium, bisa bayar ulang", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const admin = await buatPengguna("Admin");
    const { pembayaran } = await buatPembayaran(db, user.id, "tahunan");

    const hasil = await tolakPembayaran(db, pembayaran.id, admin.id);
    expect(hasil.ok).toBe(true);
    expect((await getStatusPremium(db, user.id)).premium).toBe(false);
    expect(await pembayaranPending(db, user.id)).toBeNull();

    // setelah ditolak, pengguna bisa membuat pembayaran baru
    const ulang = await buatPembayaran(db, user.id, "tahunan");
    expect(ulang.baru).toBe(true);
  });
});

describe("komisi afiliasi dari persetujuan pembayaran", () => {
  async function buatAfiliasiDanPengguna() {
    const db = testDb();
    // afiliator
    const [afiliasiUser] = await db
      .insert(users)
      .values({ email: `aff-${Math.random().toString(36).slice(2)}@cpns.test`, passwordHash: "h", displayName: "Afiliasiator" })
      .returning();
    const afiliasi = await daftarSebagaiAfiliasi(db, afiliasiUser.id);

    // pengguna yang direferensikan (referred_by_affiliate_id diset langsung)
    const [referred] = await db
      .insert(users)
      .values({
        email: `ref-${Math.random().toString(36).slice(2)}@cpns.test`,
        passwordHash: "h",
        displayName: "Pembeli",
        referredByAffiliateId: afiliasi.id,
      })
      .returning();

    const admin = await buatPengguna("Admin");
    return { db, afiliasi, referred, admin };
  }

  it("setujui pembayaran user ber-referral → komisi 20% tercatat", async () => {
    const { db, afiliasi, referred, admin } = await buatAfiliasiDanPengguna();

    const { pembayaran } = await buatPembayaran(db, referred.id, "tahunan");
    await setujuiPembayaran(db, pembayaran.id, admin.id);

    const setelah = await getAfiliasi(db, afiliasi.userId);
    expect(setelah!.totalEarned).toBe(99_800); // 20% × 499.000

    const log = await db
      .select()
      .from(affiliateCommissions)
      .where(eq(affiliateCommissions.affiliateId, afiliasi.id));
    expect(log).toHaveLength(1);
    expect(log[0].amount).toBe(99_800);
    expect(log[0].paymentId).toBe(pembayaran.id);
  });

  it("setujui pembayaran user tanpa referral → tidak ada komisi", async () => {
    const db = testDb();
    const user = await buatPengguna("TanpaRef");
    const admin = await buatPengguna("Admin2");

    const { pembayaran } = await buatPembayaran(db, user.id, "tahunan");
    await setujuiPembayaran(db, pembayaran.id, admin.id);

    const log = await db.select().from(affiliateCommissions);
    expect(log).toHaveLength(0);
  });

  it("penolakan pembayaran tidak mencatat komisi", async () => {
    const { db, referred, admin } = await buatAfiliasiDanPengguna();

    const { pembayaran } = await buatPembayaran(db, referred.id, "tahunan");
    await tolakPembayaran(db, pembayaran.id, admin.id);

    const log = await db.select().from(affiliateCommissions);
    expect(log).toHaveLength(0);
  });

  it("persetujuan ganda tidak menggandakan komisi", async () => {
    const { db, afiliasi, referred, admin } = await buatAfiliasiDanPengguna();

    const { pembayaran } = await buatPembayaran(db, referred.id, "tahunan");
    await setujuiPembayaran(db, pembayaran.id, admin.id);
    await setujuiPembayaran(db, pembayaran.id, admin.id); // kedua kali — no-op

    const log = await db
      .select()
      .from(affiliateCommissions)
      .where(eq(affiliateCommissions.affiliateId, afiliasi.id));
    expect(log).toHaveLength(1);
  });
});
