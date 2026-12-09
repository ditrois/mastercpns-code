import { asc, eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import {
  lessonProgress,
  lessons,
  mistakes,
  questions,
  units,
  users,
  xpEvents,
} from "@/db/schema";
import {
  kesalahanPerTopik,
  penguasaanPerTopik,
  trenXp7Hari,
} from "@/server/services/analitik";
import { catatAktivitas } from "@/server/services/streak";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(premiumUntil: Date | null = null) {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `analitik-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: "Analitik",
      premiumUntil,
    })
    .returning();
  return user;
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("analitik belajar", () => {
  it("penguasaan per topik dari lesson_progress", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const [unitPancasila] = await db
      .select()
      .from(units)
      .where(eq(units.slug, "pancasila-01"));
    const pelajaran = await db
      .select()
      .from(lessons)
      .where(eq(lessons.unitId, unitPancasila.id))
      .orderBy(asc(lessons.orderIndex));

    await db.insert(lessonProgress).values([
      { userId: user.id, lessonId: pelajaran[0].id, bestScore: 100 },
      { userId: user.id, lessonId: pelajaran[1].id, bestScore: 60 },
    ]);

    const hasil = await penguasaanPerTopik(db, user.id);
    const pancasila = hasil.find((h) => h.topik === "Pancasila")!;
    expect(pancasila.selesai).toBe(2);
    expect(pancasila.totalPelajaran).toBe(3); // pancasila-01 has 3 lessons
    expect(pancasila.rataSkor).toBe(80);

    // topik lain tanpa progres
    const uud = hasil.find((h) => h.topik === "UUD 1945")!;
    expect(uud.selesai).toBe(0);
    expect(uud.rataSkor).toBeNull();
  });

  it("kesalahan aktif dikelompokkan per topik", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const duaTwk = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.topic, "pancasila"))
      .limit(2);
    for (const s of duaTwk) {
      await db
        .insert(mistakes)
        .values({ userId: user.id, questionId: s.id });
    }

    const hasil = await kesalahanPerTopik(db, user.id);
    expect(hasil).toEqual([
      { category: "TWK", topik: "pancasila", jumlah: 2 },
    ]);
  });

  it("tren XP mengisi 7 hari (yang kosong = 0) pada batas hari WIB", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const now = new Date("2026-07-03T10:00:00Z"); // 17:00 WIB Jumat

    await db.insert(xpEvents).values([
      // hari ini WIB
      { userId: user.id, amount: 15, source: "lesson", createdAt: now },
      // kemarin WIB (2 Juli)
      {
        userId: user.id,
        amount: 10,
        source: "lesson",
        createdAt: new Date("2026-07-02T10:00:00Z"),
      },
      // 8 hari lalu — di luar jendela
      {
        userId: user.id,
        amount: 99,
        source: "lesson",
        createdAt: new Date("2026-06-25T10:00:00Z"),
      },
    ]);

    const tren = await trenXp7Hari(db, user.id, now);
    expect(tren).toHaveLength(7);
    expect(tren[6]).toEqual({ tanggal: "2026-07-03", xp: 15 });
    expect(tren[5]).toEqual({ tanggal: "2026-07-02", xp: 10 });
    expect(tren[0].xp).toBe(0);
    expect(tren.reduce((a, t) => a + t.xp, 0)).toBe(25);
  });
});

describe("streak freeze (premium, 1×/pekan)", () => {
  // Rabu & Jumat pekan yang sama (awal pekan Senin 2026-06-29 WIB)
  const rabu = new Date("2026-07-01T10:00:00Z");
  const jumat = new Date("2026-07-03T10:00:00Z"); // bolong Kamis
  const minggu = new Date("2026-07-05T10:00:00Z"); // bolong Sabtu, pekan sama

  it("premium: bolong tepat 1 hari → runtun lanjut + freeze tercatat", async () => {
    const db = testDb();
    const user = await buatPengguna(new Date("2026-12-31T00:00:00Z"));

    await catatAktivitas(db, user.id, rabu);
    const hasil = await catatAktivitas(db, user.id, jumat);
    expect(hasil.runtun).toBe(2);
    expect(hasil.freezeDipakai).toBe(true);
  });

  it("freeze kedua dalam pekan yang sama tidak berlaku → reset", async () => {
    const db = testDb();
    const user = await buatPengguna(new Date("2026-12-31T00:00:00Z"));

    await catatAktivitas(db, user.id, rabu);
    await catatAktivitas(db, user.id, jumat); // freeze #1
    const hasil = await catatAktivitas(db, user.id, minggu); // bolong Sabtu
    expect(hasil.freezeDipakai).toBe(false);
    expect(hasil.runtun).toBe(1);
  });

  it("non-premium: bolong sehari tetap reset", async () => {
    const db = testDb();
    const user = await buatPengguna(null);

    await catatAktivitas(db, user.id, rabu);
    const hasil = await catatAktivitas(db, user.id, jumat);
    expect(hasil.runtun).toBe(1);
    expect(hasil.freezeDipakai).toBe(false);
  });

  it("premium: bolong 2 hari tetap reset", async () => {
    const db = testDb();
    const user = await buatPengguna(new Date("2026-12-31T00:00:00Z"));

    await catatAktivitas(db, user.id, new Date("2026-06-30T10:00:00Z"));
    const hasil = await catatAktivitas(db, user.id, jumat); // bolong 2 hari
    expect(hasil.runtun).toBe(1);
    expect(hasil.freezeDipakai).toBe(false);
  });
});
