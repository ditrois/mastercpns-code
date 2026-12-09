import { asc, eq } from "drizzle-orm";
import type { Db } from "@/db";
import { questionOptions, questions } from "@/db/schema";
import { AMBANG_TKP_BENAR, nilaiJawaban, type OpsiKunci } from "@/lib/grading";

// Re-ekspor logika murni (kini di @/lib/grading agar bisa dipakai klien juga).
export { AMBANG_TKP_BENAR, nilaiJawaban };
export type { OpsiKunci };

export type HasilPenilaian = ReturnType<typeof nilaiJawaban> & {
  pembahasan: string;
};

export async function nilaiJawabanSoal(
  db: Db,
  questionId: string,
  selectedOptionId: string,
): Promise<HasilPenilaian> {
  const [soal] = await db
    .select({ category: questions.category, explanation: questions.explanation })
    .from(questions)
    .where(eq(questions.id, questionId));
  if (!soal) throw new Error("Soal tidak ditemukan");

  const opsi = await db
    .select({
      id: questionOptions.id,
      label: questionOptions.label,
      isCorrect: questionOptions.isCorrect,
      weight: questionOptions.weight,
    })
    .from(questionOptions)
    .where(eq(questionOptions.questionId, questionId))
    .orderBy(asc(questionOptions.label));

  return {
    ...nilaiJawaban(soal.category, opsi, selectedOptionId),
    pembahasan: soal.explanation,
  };
}
