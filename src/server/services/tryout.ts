import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db";
import {
  questionOptions,
  questions,
  tryoutAnswers,
  tryoutAttempts,
  tryoutQuestions,
} from "@/db/schema";
import { SKD, type KategoriSkd } from "@/lib/constants";
import { catatAktivitas } from "./streak";
import { skorTryout, type SkorSkd } from "./skoring";
import { tambahXp, XP } from "./xp";

export const DURASI_MS = SKD.durasiMenit * 60 * 1000;
/** Toleransi jaringan setelah ends_at sebelum jawaban ditolak. */
export const GRACE_MS = 5000;

export type Attempt = typeof tryoutAttempts.$inferSelect;

/**
 * Mulai tryout baru — atau lanjutkan percobaan aktif (guard double-start).
 * Mengundi 30/35/45 soal per kategori dan mem-snapshot urutannya.
 */
export async function mulaiTryout(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<Attempt> {
  const aktif = await db
    .select()
    .from(tryoutAttempts)
    .where(
      and(
        eq(tryoutAttempts.userId, userId),
        isNull(tryoutAttempts.submittedAt),
      ),
    )
    .orderBy(desc(tryoutAttempts.startedAt))
    .limit(1);

  if (aktif[0] && aktif[0].endsAt.getTime() > now.getTime()) {
    return aktif[0];
  }
  // Percobaan aktif yang sudah lewat waktu: finalisasi dulu
  if (aktif[0]) await submitTryout(db, userId, aktif[0].id, now);

  const [attempt] = await db
    .insert(tryoutAttempts)
    .values({
      userId,
      startedAt: now,
      endsAt: new Date(now.getTime() + DURASI_MS),
    })
    .returning();

  const undian: { kategori: KategoriSkd; jumlah: number }[] = [
    { kategori: "TWK", jumlah: SKD.TWK.jumlahSoal },
    { kategori: "TIU", jumlah: SKD.TIU.jumlahSoal },
    { kategori: "TKP", jumlah: SKD.TKP.jumlahSoal },
  ];

  let orderIndex = 0;
  for (const { kategori, jumlah } of undian) {
    const terpilih = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.category, kategori))
      .orderBy(sql`random()`)
      .limit(jumlah);
    if (terpilih.length < jumlah) {
      throw new Error(`Bank soal ${kategori} kurang dari ${jumlah}`);
    }
    await db.insert(tryoutQuestions).values(
      terpilih.map((t) => ({
        attemptId: attempt.id,
        questionId: t.id,
        orderIndex: orderIndex++,
      })),
    );
  }

  return attempt;
}

async function attemptMilik(db: Db, userId: string, attemptId: string) {
  const [attempt] = await db
    .select()
    .from(tryoutAttempts)
    .where(
      and(
        eq(tryoutAttempts.id, attemptId),
        eq(tryoutAttempts.userId, userId),
      ),
    );
  if (!attempt) throw new Error("Percobaan tryout tidak ditemukan");
  return attempt;
}

/** Payload aman: soal + opsi tanpa kunci/bobot/pembahasan. */
export type SoalTryout = {
  nomor: number;
  questionId: string;
  category: KategoriSkd;
  prompt: string;
  options: { id: string; label: string; content: string }[];
  selectedOptionId: string | null;
};

export async function getSoalTryout(
  db: Db,
  userId: string,
  attemptId: string,
): Promise<{ attempt: Attempt; soal: SoalTryout[] }> {
  const attempt = await attemptMilik(db, userId, attemptId);

  const baris = await db
    .select({
      orderIndex: tryoutQuestions.orderIndex,
      questionId: questions.id,
      category: questions.category,
      prompt: questions.prompt,
      optionId: questionOptions.id,
      optionLabel: questionOptions.label,
      optionContent: questionOptions.content,
      selectedOptionId: tryoutAnswers.selectedOptionId,
    })
    .from(tryoutQuestions)
    .innerJoin(questions, eq(tryoutQuestions.questionId, questions.id))
    .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .leftJoin(
      tryoutAnswers,
      and(
        eq(tryoutAnswers.attemptId, tryoutQuestions.attemptId),
        eq(tryoutAnswers.questionId, tryoutQuestions.questionId),
      ),
    )
    .where(eq(tryoutQuestions.attemptId, attemptId))
    .orderBy(asc(tryoutQuestions.orderIndex), asc(questionOptions.label));

  const soal: SoalTryout[] = [];
  for (const b of baris) {
    let s = soal.at(-1);
    if (!s || s.questionId !== b.questionId) {
      s = {
        nomor: b.orderIndex + 1,
        questionId: b.questionId,
        category: b.category,
        prompt: b.prompt,
        options: [],
        selectedOptionId: b.selectedOptionId,
      };
      soal.push(s);
    }
    s.options.push({
      id: b.optionId,
      label: b.optionLabel,
      content: b.optionContent,
    });
  }

  return { attempt, soal };
}

export async function jawabTryout(
  db: Db,
  userId: string,
  attemptId: string,
  questionId: string,
  selectedOptionId: string,
  now = new Date(),
): Promise<{ ok: true } | { ok: false; alasan: string }> {
  const attempt = await attemptMilik(db, userId, attemptId);

  if (attempt.submittedAt) {
    return { ok: false, alasan: "Tryout sudah dikumpulkan" };
  }
  if (now.getTime() > attempt.endsAt.getTime() + GRACE_MS) {
    await submitTryout(db, userId, attemptId, now);
    return { ok: false, alasan: "Waktu habis — jawaban otomatis dikumpulkan" };
  }

  // Soal harus bagian dari snapshot percobaan ini
  const [adaSoal] = await db
    .select({ questionId: tryoutQuestions.questionId })
    .from(tryoutQuestions)
    .where(
      and(
        eq(tryoutQuestions.attemptId, attemptId),
        eq(tryoutQuestions.questionId, questionId),
      ),
    );
  if (!adaSoal) return { ok: false, alasan: "Soal bukan bagian tryout ini" };

  await db
    .insert(tryoutAnswers)
    .values({ attemptId, questionId, selectedOptionId, answeredAt: now })
    .onConflictDoUpdate({
      target: [tryoutAnswers.attemptId, tryoutAnswers.questionId],
      set: { selectedOptionId, answeredAt: now },
    });

  return { ok: true };
}

export async function submitTryout(
  db: Db,
  userId: string,
  attemptId: string,
  now = new Date(),
): Promise<SkorSkd> {
  const attempt = await attemptMilik(db, userId, attemptId);
  if (attempt.submittedAt) {
    return skorDariAttempt(attempt);
  }

  // Nilai semua soal snapshot dalam satu pass
  const baris = await db
    .select({
      category: questions.category,
      isCorrect: questionOptions.isCorrect,
      weight: questionOptions.weight,
    })
    .from(tryoutQuestions)
    .innerJoin(questions, eq(tryoutQuestions.questionId, questions.id))
    .leftJoin(
      tryoutAnswers,
      and(
        eq(tryoutAnswers.attemptId, tryoutQuestions.attemptId),
        eq(tryoutAnswers.questionId, tryoutQuestions.questionId),
      ),
    )
    .leftJoin(
      questionOptions,
      eq(questionOptions.id, tryoutAnswers.selectedOptionId),
    )
    .where(eq(tryoutQuestions.attemptId, attemptId));

  const skor = skorTryout(
    baris.map((b) => ({
      category: b.category,
      isCorrect: b.isCorrect,
      weight: b.weight,
    })),
  );

  // Guard submit ganda: hanya satu pemenang yang menulis skor + XP
  const diperbarui = await db
    .update(tryoutAttempts)
    .set({
      submittedAt: now,
      scoreTwk: skor.twk,
      scoreTiu: skor.tiu,
      scoreTkp: skor.tkp,
      scoreTotal: skor.total,
      passed: skor.lulus,
    })
    .where(
      and(
        eq(tryoutAttempts.id, attemptId),
        isNull(tryoutAttempts.submittedAt),
      ),
    )
    .returning({ id: tryoutAttempts.id });

  if (diperbarui.length > 0) {
    const xp = XP.tryoutSubmit + (skor.lulus ? XP.bonusLulus : 0);
    await tambahXp(db, userId, xp, "tryout", attemptId);
    await catatAktivitas(db, userId, now);
  }

  return skor;
}

function skorDariAttempt(attempt: Attempt): SkorSkd {
  const twk = attempt.scoreTwk ?? 0;
  const tiu = attempt.scoreTiu ?? 0;
  const tkp = attempt.scoreTkp ?? 0;
  return {
    twk,
    tiu,
    tkp,
    total: attempt.scoreTotal ?? twk + tiu + tkp,
    lulusTwk: twk >= SKD.TWK.ambangLulus,
    lulusTiu: tiu >= SKD.TIU.ambangLulus,
    lulusTkp: tkp >= SKD.TKP.ambangLulus,
    lulus: attempt.passed ?? false,
  };
}

export async function riwayatTryout(db: Db, userId: string) {
  return db
    .select()
    .from(tryoutAttempts)
    .where(eq(tryoutAttempts.userId, userId))
    .orderBy(desc(tryoutAttempts.startedAt));
}

export async function ringkasanTryout(db: Db, userId: string, now = new Date()) {
  const riwayat = await riwayatTryout(db, userId);
  return {
    riwayat,
    adaAktif: riwayat.some(
      (r) => !r.submittedAt && r.endsAt.getTime() > now.getTime(),
    ),
  };
}

export type TryoutBerjalan =
  | { status: "aktif"; attempt: Attempt; soal: SoalTryout[] }
  | { status: "selesai" };

/** Ambil soal untuk dikerjakan; finalisasi otomatis bila waktu habis. */
export async function getTryoutUntukDikerjakan(
  db: Db,
  userId: string,
  attemptId: string,
  now = new Date(),
): Promise<TryoutBerjalan> {
  const { attempt, soal } = await getSoalTryout(db, userId, attemptId);
  if (attempt.submittedAt) return { status: "selesai" };
  if (attempt.endsAt.getTime() <= now.getTime()) {
    await submitTryout(db, userId, attemptId, now);
    return { status: "selesai" };
  }
  return { status: "aktif", attempt, soal };
}

/** Review pasca-submit: jawaban pengguna + kunci + pembahasan. */
export type SoalReview = {
  nomor: number;
  category: KategoriSkd;
  prompt: string;
  explanation: string;
  options: {
    id: string;
    label: string;
    content: string;
    isCorrect: boolean | null;
    weight: number | null;
    dipilih: boolean;
  }[];
};

export async function reviewTryout(
  db: Db,
  userId: string,
  attemptId: string,
): Promise<SoalReview[]> {
  const attempt = await attemptMilik(db, userId, attemptId);
  if (!attempt.submittedAt) {
    throw new Error("Review hanya tersedia setelah tryout dikumpulkan");
  }

  const baris = await db
    .select({
      orderIndex: tryoutQuestions.orderIndex,
      questionId: questions.id,
      category: questions.category,
      prompt: questions.prompt,
      explanation: questions.explanation,
      optionId: questionOptions.id,
      optionLabel: questionOptions.label,
      optionContent: questionOptions.content,
      isCorrect: questionOptions.isCorrect,
      weight: questionOptions.weight,
      selectedOptionId: tryoutAnswers.selectedOptionId,
    })
    .from(tryoutQuestions)
    .innerJoin(questions, eq(tryoutQuestions.questionId, questions.id))
    .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .leftJoin(
      tryoutAnswers,
      and(
        eq(tryoutAnswers.attemptId, tryoutQuestions.attemptId),
        eq(tryoutAnswers.questionId, tryoutQuestions.questionId),
      ),
    )
    .where(eq(tryoutQuestions.attemptId, attemptId))
    .orderBy(asc(tryoutQuestions.orderIndex), asc(questionOptions.label));

  const hasil: SoalReview[] = [];
  for (const b of baris) {
    let s = hasil.at(-1);
    if (!s || s.nomor !== b.orderIndex + 1) {
      s = {
        nomor: b.orderIndex + 1,
        category: b.category,
        prompt: b.prompt,
        explanation: b.explanation,
        options: [],
      };
      hasil.push(s);
    }
    s.options.push({
      id: b.optionId,
      label: b.optionLabel,
      content: b.optionContent,
      isCorrect: b.isCorrect,
      weight: b.weight,
      dipilih: b.selectedOptionId === b.optionId,
    });
  }
  return hasil;
}
