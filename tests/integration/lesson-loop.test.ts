import { asc, eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { lessonProgress, lessons, users, xpEvents } from "@/db/schema";
import { kurangiHati, getHati } from "@/server/services/hearts";
import { selesaikanPelajaran } from "@/server/services/lesson-session";
import { catatAktivitas } from "@/server/services/streak";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(hearts = 1, premiumUntil: Date | null = null) {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `loop-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: "Loop",
      hearts,
      premiumUntil,
    })
    .returning();
  return user;
}

async function pelajaranPertama() {
  const db = testDb();
  const [baris] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .orderBy(asc(lessons.id))
    .limit(1);
  return baris.id;
}

beforeEach(async () => {
  // konten sudah di-seed di global setup; cukup bersihkan data pengguna
  await truncateMutableTables(testDb());
});

describe("selesaikan pelajaran", () => {
  it("pertama kali sempurna: 15 XP + progres 100", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const lessonId = await pelajaranPertama();

    const hasil = await selesaikanPelajaran(db, user.id, lessonId, 5);
    expect(hasil).toMatchObject({
      xp: 15,
      bonusSempurna: true,
      ulangan: false,
      akurasi: 100,
    });
    expect(hasil.runtun.runtun).toBe(1);

    const [progres] = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, user.id));
    expect(progres.bestScore).toBe(100);
  });

  it("pertama kali 3/5: 10 XP tanpa bonus", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const hasil = await selesaikanPelajaran(
      db,
      user.id,
      await pelajaranPertama(),
      3,
    );
    expect(hasil.xp).toBe(10);
    expect(hasil.bonusSempurna).toBe(false);
    expect(hasil.akurasi).toBe(60);
  });

  it("ulangan: 5 XP dan bestScore memakai nilai tertinggi", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const lessonId = await pelajaranPertama();

    await selesaikanPelajaran(db, user.id, lessonId, 5);
    const ulang = await selesaikanPelajaran(db, user.id, lessonId, 3);

    expect(ulang.ulangan).toBe(true);
    expect(ulang.xp).toBe(5);

    const [progres] = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, user.id));
    expect(progres.bestScore).toBe(100); // GREATEST(100, 60)
  });
});

describe("runtun harian (batas hari WIB)", () => {
  // 10:00 UTC = 17:00 WIB — aman di tengah hari WIB
  const hari1 = new Date("2026-07-01T10:00:00Z");
  const hari1Malam = new Date("2026-07-01T16:30:00Z"); // 23:30 WIB hari yang sama
  const hari2Dini = new Date("2026-07-01T17:30:00Z"); // 00:30 WIB hari berikutnya!
  // 2026-07-04 17:00 WIB — melompati 2026-07-03 (bolong sehari)
  const hariKe4 = new Date("2026-07-04T10:00:00Z");

  it("aktivitas pertama → runtun 1; hari yang sama tidak menambah", async () => {
    const db = testDb();
    const user = await buatPengguna();

    expect((await catatAktivitas(db, user.id, hari1)).runtun).toBe(1);
    const lagi = await catatAktivitas(db, user.id, hari1Malam);
    expect(lagi.runtun).toBe(1);
    expect(lagi.bertambah).toBe(false);
  });

  it("lewat tengah malam WIB (masih hari yang sama UTC) → runtun 2", async () => {
    const db = testDb();
    const user = await buatPengguna();

    await catatAktivitas(db, user.id, hari1Malam);
    const besok = await catatAktivitas(db, user.id, hari2Dini);
    expect(besok.runtun).toBe(2);
    expect(besok.bertambah).toBe(true);
  });

  it("bolong sehari → runtun kembali ke 1, longest tersimpan", async () => {
    const db = testDb();
    const user = await buatPengguna();

    await catatAktivitas(db, user.id, hari1);
    await catatAktivitas(db, user.id, hari2Dini);
    const setelahBolong = await catatAktivitas(db, user.id, hariKe4);
    expect(setelahBolong.runtun).toBe(1);

    const [u] = await db.select().from(users).where(eq(users.id, user.id));
    expect(u.longestStreak).toBe(2);
  });

  it("hari ke-7 memberi bonus 10 XP", async () => {
    const db = testDb();
    const user = await buatPengguna();

    for (let d = 1; d <= 7; d++) {
      const tanggal = new Date(
        `2026-07-${String(d).padStart(2, "0")}T10:00:00Z`,
      );
      await catatAktivitas(db, user.id, tanggal);
    }

    const bonus = await db
      .select()
      .from(xpEvents)
      .where(
        sql`${xpEvents.userId} = ${user.id} AND ${xpEvents.source} = 'streak_bonus'`,
      );
    expect(bonus).toHaveLength(1);
    expect(bonus[0].amount).toBe(10);
  });
});

describe("hati (gratis: maks 3, regen 1 jam)", () => {
  it("pengguna baru mulai dengan 3 hati (default skema)", async () => {
    const db = testDb();
    // buatPengguna tanpa argumen menggunakan default DB yaitu 3
    const user = await buatPengguna(3);
    const status = await getHati(db, user.id);
    expect(status.premium).toBe(false);
    expect(status.hati).toBe(3);
  });

  it("kurangi dari 3 → 2", async () => {
    const db = testDb();
    const user = await buatPengguna(3);
    expect(await kurangiHati(db, user.id)).toEqual({
      premium: false,
      hati: 2,
    });
  });

  it("kurangi dari 1 → 0", async () => {
    const db = testDb();
    const user = await buatPengguna(1);
    expect(await kurangiHati(db, user.id)).toEqual({
      premium: false,
      hati: 0,
    });
  });

  it("hati 0 tanpa regen → habis (hati null)", async () => {
    const db = testDb();
    const user = await buatPengguna(0);
    expect(await kurangiHati(db, user.id)).toEqual({
      premium: false,
      hati: null,
    });
  });

  it("regen malas: 0 hati + 61 menit → efektif 1 → kurangi → 0", async () => {
    const db = testDb();
    const user = await buatPengguna(0);
    const dulu = new Date(Date.now() - 61 * 60 * 1000);
    await db
      .update(users)
      .set({ heartsUpdatedAt: dulu })
      .where(eq(users.id, user.id));

    expect((await getHati(db, user.id)).hati).toBe(1);
    expect(await kurangiHati(db, user.id)).toEqual({
      premium: false,
      hati: 0,
    });
  });

  it("regen malas: 0 hati + 3 jam → efektif 3 (penuh, cap)", async () => {
    const db = testDb();
    const user = await buatPengguna(0);
    const dulu = new Date(Date.now() - 3 * 60 * 60 * 1000);
    await db
      .update(users)
      .set({ heartsUpdatedAt: dulu })
      .where(eq(users.id, user.id));

    expect((await getHati(db, user.id)).hati).toBe(3);
  });

  it("race: tiga pengurangan bersamaan pada 3 hati → tepat tiga berhasil, habis", async () => {
    const db = testDb();
    const user = await buatPengguna(3);

    const [a, b, c] = await Promise.all([
      kurangiHati(db, user.id),
      kurangiHati(db, user.id),
      kurangiHati(db, user.id),
    ]);

    const hasilNilai = [a.hati, b.hati, c.hati]
      .filter((h) => h !== null)
      .sort((x, y) => (x as number) - (y as number));
    // semua tiga berhasil dikurangi, hasil akhir 0
    expect(hasilNilai).toEqual([0, 1, 2]);

    const [u] = await db.select().from(users).where(eq(users.id, user.id));
    expect(u.hearts).toBe(0);
  });

  it("premium tidak pernah kehilangan hati", async () => {
    const db = testDb();
    const besok = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const user = await buatPengguna(3, besok);

    const hasil = await kurangiHati(db, user.id);
    expect(hasil.premium).toBe(true);

    const [u] = await db.select().from(users).where(eq(users.id, user.id));
    expect(u.hearts).toBe(3); // baris tak tersentuh

    const status = await getHati(db, user.id);
    expect(status.premium).toBe(true);
    expect(status.detikMenujuRegen).toBeNull();
  });

  it("premium kedaluwarsa kembali mengikuti aturan gratis", async () => {
    const db = testDb();
    const kemarin = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const user = await buatPengguna(1, kemarin);

    expect((await getHati(db, user.id)).premium).toBe(false);
    expect(await kurangiHati(db, user.id)).toEqual({
      premium: false,
      hati: 0,
    });
  });
});
