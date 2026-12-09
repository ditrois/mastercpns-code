import { asc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { lessonProgress, lessons, mistakes, questions, units } from "@/db/schema";
import type { KategoriSkd } from "@/lib/constants";
import { tanggalWib } from "@/lib/wib";

export type PenguasaanTopik = {
  category: KategoriSkd;
  topik: string;
  selesai: number;
  totalPelajaran: number;
  /** rata-rata skor terbaik pelajaran yang selesai (null bila belum ada) */
  rataSkor: number | null;
};

export async function penguasaanPerTopik(
  db: Db,
  userId: string,
): Promise<PenguasaanTopik[]> {
  const baris = await db
    .select({
      category: units.category,
      topik: units.title,
      orderIndex: units.orderIndex,
      totalPelajaran: sql<number>`count(${lessons.id})::int`,
      selesai: sql<number>`count(${lessonProgress.lessonId})::int`,
      rataSkor: sql<number | null>`avg(${lessonProgress.bestScore})::int`,
    })
    .from(units)
    .innerJoin(lessons, eq(lessons.unitId, units.id))
    .leftJoin(
      lessonProgress,
      sql`${lessonProgress.lessonId} = ${lessons.id} AND ${lessonProgress.userId} = ${userId}`,
    )
    .groupBy(units.id, units.category, units.title, units.orderIndex)
    .orderBy(asc(units.category), asc(units.orderIndex));

  return baris.map((b) => ({
    category: b.category,
    topik: b.topik,
    selesai: b.selesai,
    totalPelajaran: b.totalPelajaran,
    rataSkor: b.rataSkor,
  }));
}

export type KesalahanTopik = {
  category: KategoriSkd;
  topik: string;
  jumlah: number;
};

export async function kesalahanPerTopik(
  db: Db,
  userId: string,
): Promise<KesalahanTopik[]> {
  const baris = await db
    .select({
      category: questions.category,
      topik: questions.topic,
      jumlah: sql<number>`count(*)::int`,
    })
    .from(mistakes)
    .innerJoin(questions, eq(mistakes.questionId, questions.id))
    .where(eq(mistakes.userId, userId))
    .groupBy(questions.category, questions.topic)
    .orderBy(sql`count(*) DESC`);
  return baris;
}

export type TrenHari = { tanggal: string; xp: number };

/** XP per hari kalender WIB untuk 7 hari terakhir (termasuk hari ini). */
export async function trenXp7Hari(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<TrenHari[]> {
  const HARI_MS = 24 * 60 * 60 * 1000;
  const awal = new Date(now.getTime() - 6 * HARI_MS);

  const baris = await db.execute<{ tanggal: string; xp: number }>(sql`
    SELECT to_char((created_at + INTERVAL '7 hours')::date, 'YYYY-MM-DD') AS tanggal,
           SUM(amount)::int AS xp
    FROM xp_events
    WHERE user_id = ${userId}
      AND (created_at + INTERVAL '7 hours')::date >= ${tanggalWib(awal)}::date
    GROUP BY 1
  `);
  const perTanggal = new Map(baris.map((b) => [b.tanggal, b.xp]));

  const hasil: TrenHari[] = [];
  for (let i = 6; i >= 0; i--) {
    const tanggal = tanggalWib(new Date(now.getTime() - i * HARI_MS));
    hasil.push({ tanggal, xp: perTanggal.get(tanggal) ?? 0 });
  }
  return hasil;
}
