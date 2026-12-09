import { asc, eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { affiliateCommissions, questions, users } from "@/db/schema";
import {
  cariPengguna,
  daftarPembayaran,
  daftarSoal,
  getSoalLengkap,
  hapusPembayaran,
  jadikanAdmin,
  perbaruiSoal,
  premiumAkanBerakhir,
  premiumSudahBerakhir,
  statistikAdmin,
  ubahKataSandiPengguna,
} from "@/server/services/admin";
import {
  cabutPremium,
  getStatusPremium,
  tambahMasaPremium,
} from "@/server/services/premium";
import { verifyPassword } from "@/server/auth/password";
import { catatKunjungan } from "@/server/services/activity";
import { catatKomisi, daftarSebagaiAfiliasi } from "@/server/services/affiliate";
import { buatPembayaran, setujuiPembayaran } from "@/server/services/payments";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(nama: string, role: "user" | "admin" = "user") {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `${nama.toLowerCase()}-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: nama,
      role,
    })
    .returning();
  return user;
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("statistik admin", () => {
  it("menghitung pengguna, premium, pending, dan pendapatan", async () => {
    const db = testDb();
    const now = new Date();
    const admin = await buatPengguna("Admin", "admin");
    const a = await buatPengguna("Ani");
    const b = await buatPengguna("Budi");

    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() + 86400_000) })
      .where(eq(users.id, a.id));

    const bayarA = await buatPembayaran(db, a.id, "tahunan");
    await setujuiPembayaran(db, bayarA.pembayaran.id, admin.id, now);
    await buatPembayaran(db, b.id, "tahunan"); // pending

    const stat = await statistikAdmin(db, now);
    expect(stat.totalPengguna).toBe(3);
    expect(stat.premiumAktif).toBeGreaterThanOrEqual(1);
    expect(stat.pembayaranPending).toBe(1);
    expect(stat.pendapatan).toBe(499_000);
    expect(stat.soalPerKategori).toEqual({ TWK: 600, TIU: 670, TKP: 810 });
  });

  it("penggunaBaru7Hari tidak menghitung pengguna lama", async () => {
    const db = testDb();
    const now = new Date();
    const delapanHariLalu = new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000);

    const lama = await buatPengguna("Lama");
    await db
      .update(users)
      .set({ createdAt: delapanHariLalu })
      .where(eq(users.id, lama.id));
    await buatPengguna("Baru");

    const stat = await statistikAdmin(db, now);
    expect(stat.penggunaBaru7Hari).toBe(1);
  });
});

describe("premium akan berakhir / sudah berakhir", () => {
  it("premiumAkanBerakhir: hanya user dalam rentang (now, now+7d]", async () => {
    const db = testDb();
    const now = new Date();

    const besok = await buatPengguna("Besok");
    const delapanHari = await buatPengguna("DelapanHari");
    const kemarin = await buatPengguna("Kemarin");
    const tanpaPremium = await buatPengguna("TanpaPremium");

    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() + 1 * 86400_000) })
      .where(eq(users.id, besok.id));
    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() + 8 * 86400_000) })
      .where(eq(users.id, delapanHari.id));
    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() - 1 * 86400_000) })
      .where(eq(users.id, kemarin.id));

    const hasil = await premiumAkanBerakhir(db, 7, now);
    const ids = hasil.map((u) => u.id);
    expect(ids).toContain(besok.id);
    expect(ids).not.toContain(delapanHari.id);
    expect(ids).not.toContain(kemarin.id);
    expect(ids).not.toContain(tanpaPremium.id);
  });

  it("premiumAkanBerakhir: diurutkan dari yang paling dekat berakhir", async () => {
    const db = testDb();
    const now = new Date();

    const tiga = await buatPengguna("TigaHari");
    const satu = await buatPengguna("SatuHari");

    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() + 3 * 86400_000) })
      .where(eq(users.id, tiga.id));
    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() + 1 * 86400_000) })
      .where(eq(users.id, satu.id));

    const hasil = await premiumAkanBerakhir(db, 7, now);
    expect(hasil[0].id).toBe(satu.id);
    expect(hasil[1].id).toBe(tiga.id);
  });

  it("premiumSudahBerakhir: hanya user dengan premiumUntil <= now", async () => {
    const db = testDb();
    const now = new Date();

    const kedaluwarsa = await buatPengguna("Kedaluwarsa");
    const masihAktif = await buatPengguna("MasihAktif");
    const tanpaPremium = await buatPengguna("TanpaPremium");

    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() - 86400_000) })
      .where(eq(users.id, kedaluwarsa.id));
    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() + 86400_000) })
      .where(eq(users.id, masihAktif.id));

    const hasil = await premiumSudahBerakhir(db, now);
    const ids = hasil.map((u) => u.id);
    expect(ids).toContain(kedaluwarsa.id);
    expect(ids).not.toContain(masihAktif.id);
    expect(ids).not.toContain(tanpaPremium.id);
  });

  it("premiumSudahBerakhir: diurutkan dari yang paling baru berakhir", async () => {
    const db = testDb();
    const now = new Date();

    const satuHariLalu = await buatPengguna("SatuHariLalu");
    const limaHariLalu = await buatPengguna("LimaHariLalu");

    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() - 1 * 86400_000) })
      .where(eq(users.id, satuHariLalu.id));
    await db
      .update(users)
      .set({ premiumUntil: new Date(now.getTime() - 5 * 86400_000) })
      .where(eq(users.id, limaHariLalu.id));

    const hasil = await premiumSudahBerakhir(db, now);
    expect(hasil[0].id).toBe(satuHariLalu.id);
    expect(hasil[1].id).toBe(limaHariLalu.id);
  });
});

describe("cabut premium", () => {
  it("mengosongkan premium_until sehingga pengguna kembali non-premium", async () => {
    const db = testDb();
    const now = new Date();
    const user = await buatPengguna("PunyaPremium");

    await tambahMasaPremium(db, user.id, 30, now);
    expect((await getStatusPremium(db, user.id, now)).premium).toBe(true);

    await cabutPremium(db, user.id);

    const status = await getStatusPremium(db, user.id, now);
    expect(status.premium).toBe(false);
    expect(status.sampai).toBeNull();
  });

  it("idempoten: mencabut pengguna tanpa premium tetap aman", async () => {
    const db = testDb();
    const user = await buatPengguna("TanpaPremium");

    await cabutPremium(db, user.id);
    expect((await getStatusPremium(db, user.id)).sampai).toBeNull();
  });

  it("pengguna tidak ditemukan → error", async () => {
    const db = testDb();
    await expect(
      cabutPremium(db, "00000000-0000-0000-0000-000000000000"),
    ).rejects.toThrow("Pengguna tidak ditemukan");
  });
});

describe("hapus pembayaran", () => {
  it("menghapus baris pembayaran dari daftar", async () => {
    const db = testDb();
    const u = await buatPengguna("Pembayar");
    const { pembayaran } = await buatPembayaran(db, u.id, "tahunan");

    const sebelum = await daftarPembayaran(db);
    expect(sebelum.pending.map((p) => p.id)).toContain(pembayaran.id);

    await hapusPembayaran(db, pembayaran.id);

    const sesudah = await daftarPembayaran(db);
    expect(sesudah.pending.map((p) => p.id)).not.toContain(pembayaran.id);
  });

  it("komisi afiliasi tetap ada setelah pembayaran dihapus (FK set null)", async () => {
    const db = testDb();
    const admin = await buatPengguna("Admin", "admin");
    const pembeli = await buatPengguna("Pembeli");
    const reseller = await buatPengguna("Reseller");
    const afiliasi = await daftarSebagaiAfiliasi(db, reseller.id);

    const { pembayaran } = await buatPembayaran(db, pembeli.id, "tahunan");
    await setujuiPembayaran(db, pembayaran.id, admin.id);
    await catatKomisi(db, afiliasi.id, 99_800, pembayaran.id);

    await hapusPembayaran(db, pembayaran.id);

    const komisi = await db
      .select()
      .from(affiliateCommissions)
      .where(eq(affiliateCommissions.affiliateId, afiliasi.id));
    expect(komisi).toHaveLength(1);
    expect(komisi[0].amount).toBe(99_800);
    expect(komisi[0].paymentId).toBeNull();
  });
});

describe("pengelolaan pengguna", () => {
  it("cari per email/nama dan angkat admin", async () => {
    const db = testDb();
    await buatPengguna("Ani");
    const budi = await buatPengguna("Budi");

    const hasil = await cariPengguna(db, "budi");
    expect(hasil.pengguna).toHaveLength(1);
    expect(hasil.pengguna[0].displayName).toBe("Budi");
    expect(hasil.total).toBe(1);

    await jadikanAdmin(db, budi.id);
    const [setelah] = await db
      .select()
      .from(users)
      .where(eq(users.id, budi.id));
    expect(setelah.role).toBe("admin");
  });

  it("ubah kata sandi pengguna: sandi baru valid, sandi lama gagal", async () => {
    const db = testDb();
    const u = await buatPengguna("Lupa");
    await ubahKataSandiPengguna(db, u.id, "sandi-baru-123");

    const [setelah] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, u.id));
    expect(await verifyPassword(setelah.passwordHash!, "sandi-baru-123")).toBe(
      true,
    );
    expect(await verifyPassword(setelah.passwordHash!, "hash-palsu")).toBe(false);
  });
});

describe("edit soal", () => {
  it("memperbarui prompt, pembahasan, kunci, dan isi opsi", async () => {
    const db = testDb();
    const [soal] = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.category, "TWK"))
      .orderBy(asc(questions.code))
      .limit(1);

    const lengkap = (await getSoalLengkap(db, soal.id))!;
    const kunciBaru = lengkap.options.find((o) => o.isCorrect !== true)!;

    await perbaruiSoal(db, {
      questionId: soal.id,
      category: "TWK",
      prompt: "Prompt yang sudah disunting admin?",
      explanation: "Pembahasan hasil suntingan admin.",
      options: lengkap.options.map((o) => ({
        id: o.id,
        content: o.id === kunciBaru.id ? "Jawaban baru" : o.content,
        isCorrect: o.id === kunciBaru.id,
        weight: null,
      })),
    });

    const setelah = (await getSoalLengkap(db, soal.id))!;
    expect(setelah.prompt).toBe("Prompt yang sudah disunting admin?");
    const benar = setelah.options.filter((o) => o.isCorrect === true);
    expect(benar).toHaveLength(1);
    expect(benar[0].id).toBe(kunciBaru.id);
    expect(benar[0].content).toBe("Jawaban baru");

    // kembalikan agar konten tes lain tak terganggu (seed idempoten menimpa
    // saat run berikutnya, tapi rapikan dalam run ini)
    const opsiAsli = lengkap.options.find((o) => o.isCorrect === true)!;
    await perbaruiSoal(db, {
      questionId: soal.id,
      category: "TWK",
      prompt: lengkap.prompt,
      explanation: lengkap.explanation,
      options: lengkap.options.map((o) => ({
        id: o.id,
        content: o.content,
        isCorrect: o.id === opsiAsli.id,
        weight: null,
      })),
    });
  });

  it("soal tak dikenal → null", async () => {
    expect(
      await getSoalLengkap(
        testDb(),
        "00000000-0000-4000-8000-000000000000",
      ),
    ).toBeNull();
  });
});

describe("aktivitas pengguna (catatKunjungan + statistikAdmin)", () => {
  it("aktif24Jam: menghitung user dengan last_seen_at dalam 24 jam", async () => {
    const db = testDb();
    const now = new Date();
    const duaJamLalu = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const duaHariLalu = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

    const baru = await buatPengguna("Baru");
    const lama = await buatPengguna("Lama");

    await db.update(users).set({ lastSeenAt: duaJamLalu }).where(eq(users.id, baru.id));
    await db.update(users).set({ lastSeenAt: duaHariLalu }).where(eq(users.id, lama.id));

    const stat = await statistikAdmin(db, now);
    expect(stat.aktif24Jam).toBe(1);
    expect(stat.aktif7Hari).toBe(2);
    expect(stat.aktif30Hari).toBe(2);
  });

  it("aktif30Hari: tidak menghitung user > 30 hari lalu", async () => {
    const db = testDb();
    const now = new Date();
    const tigaPuluhSatuHariLalu = new Date(now.getTime() - 31 * 24 * 60 * 60 * 1000);

    const usang = await buatPengguna("Usang");
    await db.update(users).set({ lastSeenAt: tigaPuluhSatuHariLalu }).where(eq(users.id, usang.id));

    const stat = await statistikAdmin(db, now);
    expect(stat.aktif30Hari).toBe(0);
  });

  it("catatKunjungan: mengisi last_seen_at saat NULL", async () => {
    const db = testDb();
    const u = await buatPengguna("PenggunaKunjungan");

    const [sebelum] = await db.select({ lastSeenAt: users.lastSeenAt }).from(users).where(eq(users.id, u.id));
    expect(sebelum.lastSeenAt).toBeNull();

    await catatKunjungan(db, u.id);

    const [sesudah] = await db.select({ lastSeenAt: users.lastSeenAt }).from(users).where(eq(users.id, u.id));
    expect(sesudah.lastSeenAt).not.toBeNull();
  });

  it("catatKunjungan: tidak update jika last_seen_at < 1 jam yang lalu", async () => {
    const db = testDb();
    const u = await buatPengguna("PenggunaKunjunganBaru");
    const tigaPuluhMenitLalu = new Date(Date.now() - 30 * 60 * 1000);

    await db.update(users).set({ lastSeenAt: tigaPuluhMenitLalu }).where(eq(users.id, u.id));
    await catatKunjungan(db, u.id);

    const [sesudah] = await db.select({ lastSeenAt: users.lastSeenAt }).from(users).where(eq(users.id, u.id));
    // lastSeenAt harus tetap ≈ trigaPuluhMenitLalu (tidak diupdate)
    const selisih = Math.abs(sesudah.lastSeenAt!.getTime() - tigaPuluhMenitLalu.getTime());
    expect(selisih).toBeLessThan(2000);
  });

  it("cariPengguna: menyertakan lastSeenAt pada hasil", async () => {
    const db = testDb();
    const now = new Date();
    const u = await buatPengguna("PenggunaLastSeen");
    await db.update(users).set({ lastSeenAt: now }).where(eq(users.id, u.id));

    const hasil = await cariPengguna(db, "penggunalastseen");
    expect(hasil.pengguna).toHaveLength(1);
    expect(hasil.pengguna[0].lastSeenAt).not.toBeNull();
  });
});

describe("paginasi pengguna", () => {
  it("membatasi per halaman & menghitung total; halaman 2 melanjutkan", async () => {
    const db = testDb();
    // buat 25 pengguna
    for (let i = 0; i < 25; i++) await buatPengguna(`Massal${i}`);

    const h1 = await cariPengguna(db, undefined, 1);
    expect(h1.total).toBe(25);
    expect(h1.pengguna).toHaveLength(20); // PENGGUNA_PER_HALAMAN
    expect(h1.totalHalaman).toBe(2);
    expect(h1.halaman).toBe(1);

    const h2 = await cariPengguna(db, undefined, 2);
    expect(h2.pengguna).toHaveLength(5);
    expect(h2.halaman).toBe(2);

    // tidak ada tumpang tindih antar halaman
    const idH1 = new Set(h1.pengguna.map((p) => p.id));
    expect(h2.pengguna.every((p) => !idH1.has(p.id))).toBe(true);
  });

  it("daftarSoal terpaginasi dengan total dari seed", async () => {
    const db = testDb();
    const h1 = await daftarSoal(db, "TWK", undefined, 1);
    expect(h1.total).toBeGreaterThan(30);
    expect(h1.soal).toHaveLength(30); // SOAL_PER_HALAMAN
    expect(h1.totalHalaman).toBe(Math.ceil(h1.total / 30));

    const h2 = await daftarSoal(db, "TWK", undefined, 2);
    const idH1 = new Set(h1.soal.map((s) => s.id));
    expect(h2.soal.every((s) => !idH1.has(s.id))).toBe(true);
  });
});
