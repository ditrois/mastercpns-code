import { beforeEach, describe, expect, it } from "vitest";
import { users } from "@/db/schema";
import {
  ajukanPenarikan,
  catatKomisi,
  daftarAfiliasi,
  daftarPenarikan,
  daftarSebagaiAfiliasi,
  getAfiliasi,
  komisiPeriode,
  prosesPenarikan,
  saldoAfiliasi,
  setujuiAfiliasi,
  ubahRateAfiliasi,
} from "@/server/services/affiliate";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(nama = "Pengguna") {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `afiliasi-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: nama,
    })
    .returning();
  return user;
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("pendaftaran afiliasi", () => {
  it("daftar afiliasi baru → langsung disetujui (approvedAt terisi)", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const sebelum = new Date();

    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);
    expect(afiliasi.userId).toBe(user.id);
    expect(afiliasi.approvedAt).not.toBeNull();
    expect(afiliasi.approvedAt!.getTime()).toBeGreaterThanOrEqual(sebelum.getTime());
  });

  it("daftar mengisi code unik 8 karakter uppercase", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);
    expect(afiliasi.code).toBeTruthy();
    expect(afiliasi.code.length).toBeGreaterThanOrEqual(6);
    expect(afiliasi.code).toBe(afiliasi.code.toUpperCase());
  });

  it("dua pengguna berbeda mendapat code berbeda", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    const b = await buatPengguna("Budi");

    const af1 = await daftarSebagaiAfiliasi(db, a.id);
    const af2 = await daftarSebagaiAfiliasi(db, b.id);
    expect(af1.code).not.toBe(af2.code);
  });

  it("daftar dua kali mengembalikan data yang sama (idempoten)", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const pertama = await daftarSebagaiAfiliasi(db, user.id);
    const kedua = await daftarSebagaiAfiliasi(db, user.id);
    expect(kedua.id).toBe(pertama.id);
    expect(kedua.code).toBe(pertama.code);
  });

  it("getAfiliasi null bila belum daftar", async () => {
    const db = testDb();
    const user = await buatPengguna();
    expect(await getAfiliasi(db, user.id)).toBeNull();
  });

  it("admin menyetujui afiliasi mengisi approvedAt", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const now = new Date();

    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);
    await setujuiAfiliasi(db, afiliasi.id, now);

    const setelah = await getAfiliasi(db, user.id);
    expect(setelah?.approvedAt?.getTime()).toBe(now.getTime());
  });
});

describe("saldo dan komisi", () => {
  it("saldo awal nol", async () => {
    const db = testDb();
    const user = await buatPengguna();
    await daftarSebagaiAfiliasi(db, user.id);

    const saldo = await saldoAfiliasi(db, user.id);
    expect(saldo.totalEarned).toBe(0);
    expect(saldo.saldo).toBe(0);
  });

  it("catat komisi menambah totalEarned", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);
    await catatKomisi(db, afiliasi.id, 50_000);

    const saldo = await saldoAfiliasi(db, user.id);
    expect(saldo.totalEarned).toBe(50_000);
    expect(saldo.saldo).toBe(50_000);
  });

  it("beberapa komisi dijumlahkan dengan benar", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);

    await catatKomisi(db, afiliasi.id, 99_800);
    await catatKomisi(db, afiliasi.id, 99_800);

    const saldo = await saldoAfiliasi(db, user.id);
    expect(saldo.totalEarned).toBe(199_600);
  });

  it("pengguna tanpa afiliasi → saldo nol", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const saldo = await saldoAfiliasi(db, user.id);
    expect(saldo.saldo).toBe(0);
  });
});

describe("komisi periode (hari ini / minggu ini)", () => {
  it("komisi hari ini dan minggu ini nol bila belum ada transaksi", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);

    const periode = await komisiPeriode(db, afiliasi.id);
    expect(periode.hariIni).toBe(0);
    expect(periode.mingguIni).toBe(0);
  });

  it("komisi yang baru dicatat muncul di hariIni dan mingguIni", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);

    await catatKomisi(db, afiliasi.id, 99_800);

    const periode = await komisiPeriode(db, afiliasi.id);
    expect(periode.hariIni).toBe(99_800);
    expect(periode.mingguIni).toBe(99_800);
  });

  it("beberapa komisi hari ini dijumlah semua", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);

    await catatKomisi(db, afiliasi.id, 99_800);
    await catatKomisi(db, afiliasi.id, 50_000);

    const periode = await komisiPeriode(db, afiliasi.id);
    expect(periode.hariIni).toBe(149_800);
    expect(periode.mingguIni).toBe(149_800);
  });

  it("komisi afiliasi lain tidak tercampur", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    const b = await buatPengguna("Budi");
    const afA = await daftarSebagaiAfiliasi(db, a.id);
    const afB = await daftarSebagaiAfiliasi(db, b.id);

    await catatKomisi(db, afA.id, 99_800);

    const periodeA = await komisiPeriode(db, afA.id);
    const periodeB = await komisiPeriode(db, afB.id);
    expect(periodeA.hariIni).toBe(99_800);
    expect(periodeB.hariIni).toBe(0);
  });
});

describe("penarikan komisi", () => {
  it("ajukan penarikan dengan saldo cukup → sukses", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);
    await catatKomisi(db, afiliasi.id, 100_000);

    const hasil = await ajukanPenarikan(db, afiliasi.id, {
      amount: 80_000,
      bankName: "BCA",
      accountNumber: "1234567890",
      accountName: "Pengguna",
    });
    expect(hasil.ok).toBe(true);

    const saldo = await saldoAfiliasi(db, user.id);
    expect(saldo.saldo).toBe(20_000);
  });

  it("ajukan penarikan melebihi saldo → gagal", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);
    await catatKomisi(db, afiliasi.id, 10_000);

    const hasil = await ajukanPenarikan(db, afiliasi.id, {
      amount: 50_000,
      bankName: "BCA",
      accountNumber: "1234567890",
      accountName: "Pengguna",
    });
    expect(hasil.ok).toBe(false);
    expect(hasil.pesanError).toBeDefined();
  });

  it("jumlah nol atau negatif → gagal", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);

    const hasil = await ajukanPenarikan(db, afiliasi.id, {
      amount: 0,
      bankName: "BCA",
      accountNumber: "1234567890",
      accountName: "Pengguna",
    });
    expect(hasil.ok).toBe(false);
  });

  it("admin proses penarikan mengisi processedAt", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const afiliasi = await daftarSebagaiAfiliasi(db, user.id);
    await catatKomisi(db, afiliasi.id, 100_000);
    const now = new Date();

    await ajukanPenarikan(db, afiliasi.id, {
      amount: 100_000,
      bankName: "BCA",
      accountNumber: "1234567890",
      accountName: "Pengguna",
    });

    const semua = await daftarPenarikan(db);
    expect(semua).toHaveLength(1);
    expect(semua[0].processedAt).toBeNull();

    await prosesPenarikan(db, semua[0].id, now);
    const setelah = await daftarPenarikan(db);
    expect(setelah[0].processedAt?.getTime()).toBe(now.getTime());
  });
});

describe("daftar afiliasi (admin)", () => {
  it("daftar semua afiliasi dengan nama pengguna", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    const b = await buatPengguna("Budi");

    await daftarSebagaiAfiliasi(db, a.id);
    await daftarSebagaiAfiliasi(db, b.id);

    const daftar = await daftarAfiliasi(db);
    expect(daftar).toHaveLength(2);
    const names = daftar.map((d) => d.displayName);
    expect(names).toContain("Ani");
    expect(names).toContain("Budi");
  });

  it("setiap afiliasi di daftar admin memiliki code", async () => {
    const db = testDb();
    const user = await buatPengguna("Citra");
    await daftarSebagaiAfiliasi(db, user.id);

    const daftar = await daftarAfiliasi(db);
    expect(daftar[0].code).toBeTruthy();
  });
});

describe("ubah rate afiliasi (admin)", () => {
  it("mengubah rate ke nilai baru (0.25)", async () => {
    const db = testDb();
    const user = await buatPengguna("Dewi");
    const af = await daftarSebagaiAfiliasi(db, user.id);

    const hasil = await ubahRateAfiliasi(db, af.id, 0.25);
    expect(hasil.ok).toBe(true);

    const setelah = await getAfiliasi(db, user.id);
    expect(Number(setelah!.rate)).toBeCloseTo(0.25, 4);
  });

  it("menolak rate di luar rentang 0–1", async () => {
    const db = testDb();
    const user = await buatPengguna("Eka");
    const af = await daftarSebagaiAfiliasi(db, user.id);

    expect((await ubahRateAfiliasi(db, af.id, 1.5)).ok).toBe(false);
    expect((await ubahRateAfiliasi(db, af.id, -0.1)).ok).toBe(false);

    // rate tetap default 0.20
    const setelah = await getAfiliasi(db, user.id);
    expect(Number(setelah!.rate)).toBeCloseTo(0.2, 4);
  });
});
