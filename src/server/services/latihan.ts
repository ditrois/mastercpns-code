import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { mistakes, questionOptions, questions } from "@/db/schema";
import type { SoalTampil } from "./lesson-session";
import { catatAktivitas, type HasilRuntun } from "./streak";
import { tambahXp } from "./xp";

export const MAKS_SOAL_LATIHAN = 5;
export const XP_LATIHAN = 5;

export async function catatKesalahan(
  db: Db,
  userId: string,
  questionId: string,
  now = new Date(),
) {
  await db
    .insert(mistakes)
    .values({ userId, questionId, missedAt: now })
    .onConflictDoUpdate({
      target: [mistakes.userId, mistakes.questionId],
      set: { missedAt: now },
    });
}

export async function hapusKesalahan(
  db: Db,
  userId: string,
  questionId: string,
) {
  await db
    .delete(mistakes)
    .where(
      and(eq(mistakes.userId, userId), eq(mistakes.questionId, questionId)),
    );
}

export async function jumlahKesalahan(db: Db, userId: string): Promise<number> {
  const [baris] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(mistakes)
    .where(eq(mistakes.userId, userId));
  return baris.n;
}

/** Maksimal 5 soal yang paling baru salah, sebagai payload aman. */
export async function getSoalLatihan(
  db: Db,
  userId: string,
): Promise<SoalTampil[]> {
  const terbaru = await db
    .select({ questionId: mistakes.questionId })
    .from(mistakes)
    .where(eq(mistakes.userId, userId))
    .orderBy(desc(mistakes.missedAt))
    .limit(MAKS_SOAL_LATIHAN);
  if (terbaru.length === 0) return [];

  const ids = terbaru.map((t) => t.questionId);
  const baris = await db
    .select({
      id: questions.id,
      prompt: questions.prompt,
      category: questions.category,
      pembahasan: questions.explanation,
      optionId: questionOptions.id,
      optionLabel: questionOptions.label,
      optionContent: questionOptions.content,
      optionIsCorrect: questionOptions.isCorrect,
      optionWeight: questionOptions.weight,
    })
    .from(questions)
    .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .where(sql`${questions.id} IN ${ids}`)
    .orderBy(asc(questions.id), asc(questionOptions.label));

  const perSoal = new Map<string, SoalTampil>();
  for (const b of baris) {
    let s = perSoal.get(b.id);
    if (!s) {
      s = {
        id: b.id,
        prompt: b.prompt,
        category: b.category,
        pembahasan: b.pembahasan,
        options: [],
      };
      perSoal.set(b.id, s);
    }
    s.options.push({
      id: b.optionId,
      label: b.optionLabel,
      content: b.optionContent,
      isCorrect: b.optionIsCorrect,
      weight: b.optionWeight,
    });
  }
  // pertahankan urutan terbaru-dulu dari daftar kesalahan
  return ids
    .map((id) => perSoal.get(id))
    .filter((s): s is SoalTampil => s !== undefined);
}

export type HasilLatihan = {
  xp: number;
  runtun: HasilRuntun;
};

/**
 * Selesai latihan: +5 XP (practice) + catat runtun. TIDAK memulihkan hati —
 * pengguna gratis hanya mendapat hati dengan menunggu regen.
 */
export async function selesaikanLatihan(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<HasilLatihan> {
  await tambahXp(db, userId, XP_LATIHAN, "practice");
  const runtun = await catatAktivitas(db, userId, now);
  return { xp: XP_LATIHAN, runtun };
}
