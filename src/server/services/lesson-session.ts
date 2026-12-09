import { asc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import {
  lessonProgress,
  lessonQuestions,
  lessons,
  questionOptions,
  questions,
  units,
} from "@/db/schema";
import type { KategoriSkd } from "@/lib/constants";
import { SOAL_PER_PELAJARAN } from "@/db/seed-data/topics";
import { catatAktivitas, type HasilRuntun } from "./streak";
import { tambahXp, XP } from "./xp";

/**
 * Payload soal untuk mode pelajaran & latihan. Menyertakan kunci (isCorrect/
 * weight) dan pembahasan agar klien bisa menilai jawaban SECARA INSTAN tanpa
 * menunggu jaringan. Aman untuk latihan/pelajaran (XP sudah dihitung server dari
 * akurasi yang dilaporkan klien); tryout memakai jalur terpisah tanpa kunci.
 */
export type SoalTampil = {
  id: string;
  prompt: string;
  category: KategoriSkd;
  pembahasan: string;
  options: {
    id: string;
    label: string;
    content: string;
    isCorrect: boolean | null;
    weight: number | null;
  }[];
};

export type PelajaranTampil = {
  id: string;
  title: string;
  unitTitle: string;
  category: KategoriSkd;
  soal: SoalTampil[];
};

export async function getPelajaranUntukDikerjakan(
  db: Db,
  lessonId: string,
): Promise<PelajaranTampil | null> {
  const [pelajaran] = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      unitTitle: units.title,
      category: units.category,
    })
    .from(lessons)
    .innerJoin(units, eq(lessons.unitId, units.id))
    .where(eq(lessons.id, lessonId));
  if (!pelajaran) return null;

  const barisSoal = await db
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
    .from(lessonQuestions)
    .innerJoin(questions, eq(lessonQuestions.questionId, questions.id))
    .innerJoin(
      questionOptions,
      eq(questionOptions.questionId, questions.id),
    )
    .where(eq(lessonQuestions.lessonId, lessonId))
    .orderBy(asc(lessonQuestions.orderIndex), asc(questionOptions.label));

  const soal: SoalTampil[] = [];
  for (const b of barisSoal) {
    let s = soal.at(-1);
    if (!s || s.id !== b.id) {
      s = {
        id: b.id,
        prompt: b.prompt,
        category: b.category,
        pembahasan: b.pembahasan,
        options: [],
      };
      soal.push(s);
    }
    s.options.push({
      id: b.optionId,
      label: b.optionLabel,
      content: b.optionContent,
      isCorrect: b.optionIsCorrect,
      weight: b.optionWeight,
    });
  }

  return { ...pelajaran, soal };
}

export type HasilPelajaran = {
  xp: number;
  bonusSempurna: boolean;
  ulangan: boolean;
  akurasi: number;
  runtun: HasilRuntun;
};

export async function selesaikanPelajaran(
  db: Db,
  userId: string,
  lessonId: string,
  benarPercobaanPertama: number,
  now = new Date(),
): Promise<HasilPelajaran> {
  const jumlah = Math.max(
    0,
    Math.min(SOAL_PER_PELAJARAN, Math.floor(benarPercobaanPertama)),
  );
  const akurasi = Math.round((jumlah / SOAL_PER_PELAJARAN) * 100);

  const sudahAda = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(
      sql`${lessonProgress.userId} = ${userId} AND ${lessonProgress.lessonId} = ${lessonId}`,
    );
  const ulangan = sudahAda.length > 0;

  await db
    .insert(lessonProgress)
    .values({ userId, lessonId, bestScore: akurasi, completedAt: now })
    .onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.lessonId],
      set: {
        bestScore: sql`GREATEST(${lessonProgress.bestScore}, ${akurasi})`,
        completedAt: now,
      },
    });

  const bonusSempurna = !ulangan && akurasi === 100;
  const xp = ulangan
    ? XP.pelajaranUlang
    : XP.pelajaranSelesai + (bonusSempurna ? XP.bonusSempurna : 0);

  await tambahXp(db, userId, xp, "lesson", lessonId);
  const runtun = await catatAktivitas(db, userId, now);

  return { xp, bonusSempurna, ulangan, akurasi, runtun };
}
