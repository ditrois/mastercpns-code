import { beforeEach, describe, expect, it } from "vitest";
import { users } from "@/db/schema";
import {
  buatLisensiGrup,
  daftarLisensiGrup,
  tebusLisensiGrup,
} from "@/server/services/group-license";
import { getStatusPremium } from "@/server/services/premium";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(nama = "Pengguna") {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `lisensi-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: nama,
    })
    .returning();
  return user;
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("lisensi grup", () => {
  it("buat lisensi dan daftar mengembalikannya", async () => {
    const db = testDb();
    const admin = await buatPengguna("Admin");
    const now = new Date();

    const lisensi = await buatLisensiGrup(db, {
      code: "BIMBEL2026",
      slots: 10,
      validDays: 30,
      createdBy: admin.id,
    }, now);

    expect(lisensi.code).toBe("BIMBEL2026");
    expect(lisensi.slots).toBe(10);
    expect(lisensi.used).toBe(0);

    const daftar = await daftarLisensiGrup(db);
    expect(daftar).toHaveLength(1);
    expect(daftar[0].code).toBe("BIMBEL2026");
  });

  it("kode duplikat melempar error", async () => {
    const db = testDb();
    const admin = await buatPengguna("Admin");

    await buatLisensiGrup(db, { code: "DUPLIKAT", slots: 5, validDays: 30, createdBy: admin.id });
    await expect(
      buatLisensiGrup(db, { code: "DUPLIKAT", slots: 3, validDays: 30, createdBy: admin.id }),
    ).rejects.toThrow("Kode lisensi sudah dipakai");
  });

  it("tebus kode valid → premium aktif sampai batas lisensi", async () => {
    const db = testDb();
    const admin = await buatPengguna("Admin");
    const pengguna = await buatPengguna("Pengguna");
    const now = new Date();

    await buatLisensiGrup(db, {
      code: "MASUK2026",
      slots: 5,
      validDays: 30,
      createdBy: admin.id,
    }, now);

    const hasil = await tebusLisensiGrup(db, pengguna.id, "MASUK2026", now);
    expect(hasil.ok).toBe(true);

    const status = await getStatusPremium(db, pengguna.id, now);
    expect(status.premium).toBe(true);
  });

  it("tebus kode tidak ada → gagal", async () => {
    const db = testDb();
    const pengguna = await buatPengguna();

    const hasil = await tebusLisensiGrup(db, pengguna.id, "TIDAKADA");
    expect(hasil.ok).toBe(false);
    expect(hasil.pesanError).toBeDefined();
  });

  it("tebus kode kedaluwarsa → gagal", async () => {
    const db = testDb();
    const admin = await buatPengguna("Admin");
    const pengguna = await buatPengguna();
    const kemarin = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const now = new Date();

    await buatLisensiGrup(db, {
      code: "KADALUWARSA",
      slots: 5,
      validDays: 1,
      createdBy: admin.id,
    }, kemarin);

    const hasil = await tebusLisensiGrup(db, pengguna.id, "KADALUWARSA", now);
    expect(hasil.ok).toBe(false);
  });

  it("tebus melebihi slot → gagal", async () => {
    const db = testDb();
    const admin = await buatPengguna("Admin");
    const now = new Date();

    await buatLisensiGrup(db, {
      code: "PENUH",
      slots: 1,
      validDays: 30,
      createdBy: admin.id,
    }, now);

    const a = await buatPengguna("A");
    const b = await buatPengguna("B");

    const pertama = await tebusLisensiGrup(db, a.id, "PENUH", now);
    expect(pertama.ok).toBe(true);

    const kedua = await tebusLisensiGrup(db, b.id, "PENUH", now);
    expect(kedua.ok).toBe(false);
  });
});
