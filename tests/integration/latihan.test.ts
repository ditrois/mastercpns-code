import { asc, eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { mistakes, questions, users, xpEvents } from "@/db/schema";
import {
  catatKesalahan,
  getSoalLatihan,
  hapusKesalahan,
  jumlahKesalahan,
  selesaikanLatihan,
} from "@/server/services/latihan";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(hearts = 5) {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `latihan-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: "Latihan",
      hearts,
    })
    .returning();
  return user;
}

async function ambilSoal(n: number) {
  return testDb()
    .select({ id: questions.id })
    .from(questions)
    .orderBy(asc(questions.code))
    .limit(n);
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("daftar kesalahan", () => {
  it("mencatat, menghitung, dan menghapus kesalahan", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const [soal] = await ambilSoal(1);

    await catatKesalahan(db, user.id, soal.id);
    expect(await jumlahKesalahan(db, user.id)).toBe(1);

    // salah lagi pada soal yang sama → tetap satu baris (upsert)
    await catatKesalahan(db, user.id, soal.id);
    expect(await jumlahKesalahan(db, user.id)).toBe(1);

    await hapusKesalahan(db, user.id, soal.id);
    expect(await jumlahKesalahan(db, user.id)).toBe(0);
  });

  it("pool latihan maksimal 5 soal, terbaru dulu, membawa kunci untuk nilai lokal", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const soal = await ambilSoal(7);

    for (const [i, s] of soal.entries()) {
      await catatKesalahan(
        db,
        user.id,
        s.id,
        new Date(Date.now() + i * 1000),
      );
    }

    const pool = await getSoalLatihan(db, user.id);
    expect(pool).toHaveLength(5);
    // yang terakhir dicatat muncul pertama
    expect(pool[0].id).toBe(soal[6].id);
    // payload kini menyertakan kunci + pembahasan agar klien menilai instan
    for (const p of pool) {
      expect(p.options).toHaveLength(5);
      expect(typeof p.pembahasan).toBe("string");
      const adaKunci =
        p.options.some((o) => o.isCorrect === true) ||
        p.options.some((o) => o.weight !== null);
      expect(adaKunci).toBe(true);
    }
  });
});

describe("selesaikan latihan", () => {
  it("memberi 5 XP practice + runtun — TANPA memulihkan hati", async () => {
    const db = testDb();
    const user = await buatPengguna(0);

    const hasil = await selesaikanLatihan(db, user.id);
    expect(hasil.xp).toBe(5);
    expect(hasil.runtun.runtun).toBe(1);

    const xp = await db
      .select()
      .from(xpEvents)
      .where(eq(xpEvents.userId, user.id));
    expect(xp).toHaveLength(1);
    expect(xp[0].source).toBe("practice");

    // hati tetap 0 — hanya menunggu regen yang memulihkan
    const [u] = await db.select().from(users).where(eq(users.id, user.id));
    expect(u.hearts).toBe(0);
  });

  it("menghapus pengguna ikut menghapus kesalahannya (cascade)", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const [soal] = await ambilSoal(1);
    await catatKesalahan(db, user.id, soal.id);

    await db.delete(users).where(eq(users.id, user.id));
    const sisa = await db.select().from(mistakes);
    expect(sisa).toHaveLength(0);
  });
});
