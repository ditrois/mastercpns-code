import { beforeEach, describe, expect, it } from "vitest";
import { asc, eq } from "drizzle-orm";
import {
  lessonProgress,
  lessons,
  tryoutAttempts,
  users,
  xpEvents,
} from "@/db/schema";
import {
  papanPeringkat,
  papanUntukTampil,
} from "@/server/services/leaderboard";
import { statistikProfil } from "@/server/services/profil";
import { testDb, truncateMutableTables } from "./helpers";

// Jumat 2026-07-03 17:00 WIB; awal bulan = 1 Juli 00:00 WIB (30 Jun 17:00 UTC)
const NOW = new Date("2026-07-03T10:00:00Z");
const BULAN_INI = new Date("2026-07-01T10:00:00Z");
const BULAN_LALU = new Date("2026-06-25T10:00:00Z");

async function buatPengguna(nama: string) {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `${nama}-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: nama,
    })
    .returning();
  return user;
}

async function beriXp(userId: string, amount: number, createdAt: Date) {
  await testDb()
    .insert(xpEvents)
    .values({ userId, amount, source: "practice", createdAt });
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("papan peringkat bulanan", () => {
  it("hanya menghitung XP sejak tanggal 1 pukul 00:00 WIB", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    const b = await buatPengguna("Budi");

    await beriXp(a.id, 100, BULAN_INI);
    await beriXp(b.id, 50, BULAN_INI);
    await beriXp(b.id, 500, BULAN_LALU); // bulan lalu — tidak dihitung

    const papan = await papanPeringkat(db, a.id, "bulanan", NOW);
    expect(papan.top.map((t) => [t.displayName, t.xp, t.peringkat])).toEqual([
      ["Ani", 100, 1],
      ["Budi", 50, 2],
    ]);
  });

  it("XP sama → peringkat sama (RANK)", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    const b = await buatPengguna("Budi");
    const c = await buatPengguna("Citra");
    await beriXp(a.id, 50, BULAN_INI);
    await beriXp(b.id, 50, BULAN_INI);
    await beriXp(c.id, 10, BULAN_INI);

    const papan = await papanPeringkat(db, c.id, "bulanan", NOW);
    expect(papan.top.filter((t) => t.peringkat === 1)).toHaveLength(2);
    expect(papan.saya?.peringkat).toBe(3);
  });

  it("pengguna di luar top 20 tetap mendapat baris peringkatnya", async () => {
    const db = testDb();
    const saya = await buatPengguna("Saya");
    await beriXp(saya.id, 1, BULAN_INI);
    for (let i = 0; i < 21; i++) {
      const u = await buatPengguna(`Peserta${i}`);
      await beriXp(u.id, 100 + i, BULAN_INI);
    }

    const papan = await papanPeringkat(db, saya.id, "bulanan", NOW);
    expect(papan.top).toHaveLength(20);
    expect(papan.top.some((t) => t.userId === saya.id)).toBe(false);
    expect(papan.saya?.peringkat).toBe(22);
  });
});

describe("papan sepanjang masa", () => {
  it("menghitung seluruh XP lintas bulan", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    const b = await buatPengguna("Budi");

    await beriXp(a.id, 100, BULAN_INI);
    await beriXp(b.id, 50, BULAN_INI);
    await beriXp(b.id, 500, BULAN_LALU);

    const papan = await papanPeringkat(db, a.id, "sepanjang-masa", NOW);
    expect(papan.top.map((t) => [t.displayName, t.xp])).toEqual([
      ["Budi", 550],
      ["Ani", 100],
    ]);
  });
});

describe("papan untuk tampil (fallback)", () => {
  it("bulanan kosong → jatuh ke sepanjang masa dengan penanda", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    await beriXp(a.id, 75, BULAN_LALU); // hanya XP bulan lalu

    const tampil = await papanUntukTampil(db, a.id, "bulanan", NOW);
    expect(tampil.fallback).toBe(true);
    expect(tampil.jenis).toBe("sepanjang-masa");
    expect(tampil.papan.top[0].xp).toBe(75);
  });

  it("bulanan berisi → tidak fallback", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    await beriXp(a.id, 10, BULAN_INI);

    const tampil = await papanUntukTampil(db, a.id, "bulanan", NOW);
    expect(tampil.fallback).toBe(false);
    expect(tampil.jenis).toBe("bulanan");
  });

  it("diminta sepanjang masa → langsung tanpa fallback", async () => {
    const db = testDb();
    const a = await buatPengguna("Ani");
    const tampil = await papanUntukTampil(db, a.id, "sepanjang-masa", NOW);
    expect(tampil.fallback).toBe(false);
    expect(tampil.jenis).toBe("sepanjang-masa");
  });
});

describe("statistik profil", () => {
  it("mengagregasi XP, runtun, pelajaran, dan riwayat tryout", async () => {
    const db = testDb();
    const user = await buatPengguna("Dewi");

    await db
      .update(users)
      .set({ currentStreak: 3, longestStreak: 9 })
      .where(eq(users.id, user.id));

    await beriXp(user.id, 25, BULAN_INI);
    await beriXp(user.id, 40, BULAN_LALU);

    const duaPelajaran = await db
      .select({ id: lessons.id })
      .from(lessons)
      .orderBy(asc(lessons.id))
      .limit(2);
    for (const p of duaPelajaran) {
      await db.insert(lessonProgress).values({
        userId: user.id,
        lessonId: p.id,
        bestScore: 80,
      });
    }

    await db.insert(tryoutAttempts).values({
      userId: user.id,
      startedAt: BULAN_INI,
      endsAt: new Date(BULAN_INI.getTime() + 100 * 60 * 1000),
      submittedAt: new Date(BULAN_INI.getTime() + 90 * 60 * 1000),
      scoreTwk: 70,
      scoreTiu: 90,
      scoreTkp: 170,
      scoreTotal: 330,
      passed: true,
    });

    const stat = await statistikProfil(db, user.id);
    expect(stat.displayName).toBe("Dewi");
    expect(stat.totalXp).toBe(65); // lintas bulan: total, bukan bulanan
    expect(stat.runtunSaatIni).toBe(3);
    expect(stat.runtunTerbaik).toBe(9);
    expect(stat.pelajaranSelesai).toBe(2);
    expect(stat.riwayat).toHaveLength(1);
    expect(stat.riwayat[0].passed).toBe(true);
  });
});
