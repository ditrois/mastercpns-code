import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import type { Db } from "@/db";
import {
  lessonQuestions,
  lessons,
  questionOptions,
  questions,
  units,
} from "@/db/schema";
import type { KategoriSkd } from "@/lib/constants";
import { soalTiu } from "./seed-data/tiu";
import { soalTiuBaru } from "./seed-data/tiu-baru";
import { soalTkp } from "./seed-data/tkp";
import { soalTkpBaru } from "./seed-data/tkp-baru";
import { soalTwk } from "./seed-data/twk";
import { soalTwkBaru } from "./seed-data/twk-baru";
import { SOAL_PER_PELAJARAN, TOPIK } from "./seed-data/topics";
import type { QuestionSeed } from "./seed-data/types";
import { validasiBankSoal } from "./seed-data/validate";

const BANK: Record<KategoriSkd, QuestionSeed[]> = {
  TWK: [...soalTwk, ...soalTwkBaru],
  TIU: [...soalTiu, ...soalTiuBaru],
  TKP: [...soalTkp, ...soalTkpBaru],
};

// Maksimal pelajaran per unit (agar skill tree tidak terlalu panjang)
const PELAJARAN_PER_UNIT = 3;

// Seed konten idempoten: aman dijalankan berulang di semua lingkungan.
export async function seedContent(db: Db) {
  for (const category of ["TWK", "TIU", "TKP"] as const) {
    const masalah = validasiBankSoal(category, BANK[category]);
    if (masalah.length > 0) {
      throw new Error(
        `Bank soal ${category} tidak valid:\n${masalah.join("\n")}`,
      );
    }
  }

  for (const category of ["TWK", "TIU", "TKP"] as const) {
    const soalKategori = BANK[category];

    // ── 1. Bulk upsert semua soal kategori ini ──────────────────────────────
    const allSoal = [...soalKategori].sort((a, b) =>
      a.code.localeCompare(b.code),
    );

    const returnedSoal = await db
      .insert(questions)
      .values(
        allSoal.map((s) => ({
          code: s.code,
          category,
          topic: s.topic,
          prompt: s.prompt,
          explanation: s.explanation,
        })),
      )
      .onConflictDoUpdate({
        target: questions.code,
        set: {
          category: sql`excluded.category`,
          topic: sql`excluded.topic`,
          prompt: sql`excluded.prompt`,
          explanation: sql`excluded.explanation`,
        },
      })
      .returning({ id: questions.id, code: questions.code });

    const codeToId = new Map(returnedSoal.map((r) => [r.code, r.id]));

    // ── 2. Bulk upsert semua opsi kategori ini ──────────────────────────────
    const semuaOpsi = allSoal.flatMap((s) =>
      s.options.map((o) => ({
        questionId: codeToId.get(s.code)!,
        label: o.label,
        content: o.content,
        isCorrect: o.isCorrect ?? null,
        weight: o.weight ?? null,
      })),
    );

    await db
      .insert(questionOptions)
      .values(semuaOpsi)
      .onConflictDoUpdate({
        target: [questionOptions.questionId, questionOptions.label],
        set: {
          content: sql`excluded.content`,
          isCorrect: sql`excluded.is_correct`,
          weight: sql`excluded.weight`,
        },
      });

    // ── 3. Hitung soal & roundtrip per topik ────────────────────────────────
    const topicData = TOPIK[category].map((topik) => {
      const soalTopik = soalKategori
        .filter((s) => s.topic === topik.slug)
        .sort((a, b) => a.code.localeCompare(b.code));
      const idSoal = soalTopik.map((s) => codeToId.get(s.code)!);
      const totalLessons = soalTopik.length / SOAL_PER_PELAJARAN;
      const totalRounds = Math.ceil(totalLessons / PELAJARAN_PER_UNIT);
      return { topik, idSoal, totalLessons, totalRounds };
    });

    const maxRounds = Math.max(...topicData.map((t) => t.totalRounds));

    // ── 4. Hitung slug semua unit yang seharusnya ada ────────────────────────
    // Urutan: semua topik round 0, semua topik round 1, dst.
    const intendedSlugs: string[] = [];
    for (let r = 0; r < maxRounds; r++) {
      for (const { topik, totalRounds } of topicData) {
        if (r < totalRounds) {
          intendedSlugs.push(
            `${topik.slug}-${String(r + 1).padStart(2, "0")}`,
          );
        }
      }
    }

    // ── 5. Hapus unit lama yang sudah tidak sesuai struktur ─────────────────
    if (intendedSlugs.length > 0) {
      await db
        .delete(units)
        .where(
          and(eq(units.category, category), notInArray(units.slug, intendedSlugs)),
        );
    }

    // ── 6. Upsert unit → pelajaran → pemetaan soal, berselang-seling topik ──
    let orderIndex = 0;
    for (let r = 0; r < maxRounds; r++) {
      for (const { topik, idSoal, totalLessons, totalRounds } of topicData) {
        if (r >= totalRounds) continue;

        const slug = `${topik.slug}-${String(r + 1).padStart(2, "0")}`;
        const startLesson = r * PELAJARAN_PER_UNIT;
        const endLesson = Math.min(startLesson + PELAJARAN_PER_UNIT, totalLessons);
        const lessonsInUnit = endLesson - startLesson;

        const [unit] = await db
          .insert(units)
          .values({
            category,
            slug,
            title: topik.judul,
            description: topik.deskripsi,
            orderIndex,
          })
          .onConflictDoUpdate({
            target: units.slug,
            set: {
              title: topik.judul,
              description: topik.deskripsi,
              orderIndex,
            },
          })
          .returning();

        orderIndex++;

        // Bulk upsert pelajaran unit ini
        const returnedLessons = await db
          .insert(lessons)
          .values(
            Array.from({ length: lessonsInUnit }, (_, i) => ({
              unitId: unit.id,
              title: `Pelajaran ${startLesson + i + 1}`,
              orderIndex: i,
            })),
          )
          .onConflictDoUpdate({
            target: [lessons.unitId, lessons.orderIndex],
            set: { title: sql`excluded.title` },
          })
          .returning({ id: lessons.id, orderIndex: lessons.orderIndex });

        returnedLessons.sort((a, b) => a.orderIndex - b.orderIndex);

        // Hapus pemetaan lama → bulk insert pemetaan baru
        const lessonIds = returnedLessons.map((l) => l.id);
        await db
          .delete(lessonQuestions)
          .where(inArray(lessonQuestions.lessonId, lessonIds));

        await db.insert(lessonQuestions).values(
          returnedLessons.flatMap((pelajaran, i) => {
            const lessonOffset = startLesson + i;
            return Array.from({ length: SOAL_PER_PELAJARAN }, (_, q) => ({
              lessonId: pelajaran.id,
              questionId: idSoal[lessonOffset * SOAL_PER_PELAJARAN + q],
              orderIndex: q,
            }));
          }),
        );
      }
    }
  }
}

export async function hitungKonten(db: Db) {
  const [u] = await db.select({ n: sql<number>`count(*)::int` }).from(units);
  const [l] = await db.select({ n: sql<number>`count(*)::int` }).from(lessons);
  const [q] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(questions);
  const [o] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(questionOptions);
  const [lq] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(lessonQuestions);
  return { units: u.n, lessons: l.n, questions: q.n, options: o.n, lessonQuestions: lq.n };
}
