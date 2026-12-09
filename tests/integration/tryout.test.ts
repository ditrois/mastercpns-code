import { and, eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import {
  questionOptions,
  questions,
  tryoutAttempts,
  tryoutQuestions,
  users,
  xpEvents,
} from "@/db/schema";
import { SKD } from "@/lib/constants";
import {
  getSoalTryout,
  jawabTryout,
  mulaiTryout,
  reviewTryout,
  submitTryout,
} from "@/server/services/tryout";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna() {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `tryout-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: "Tryout",
    })
    .returning();
  return user;
}

beforeEach(async () => {
  // konten sudah di-seed di global setup; cukup bersihkan data pengguna
  await truncateMutableTables(testDb());
});

describe("siklus hidup tryout", () => {
  it("mulai: snapshot 110 soal (30/35/45) berurutan", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const attempt = await mulaiTryout(db, user.id);
    expect(attempt.endsAt.getTime() - attempt.startedAt.getTime()).toBe(
      SKD.durasiMenit * 60 * 1000,
    );

    const snapshot = await db
      .select({ category: questions.category })
      .from(tryoutQuestions)
      .innerJoin(questions, eq(tryoutQuestions.questionId, questions.id))
      .where(eq(tryoutQuestions.attemptId, attempt.id));
    expect(snapshot).toHaveLength(110);
    expect(snapshot.filter((s) => s.category === "TWK")).toHaveLength(30);
    expect(snapshot.filter((s) => s.category === "TIU")).toHaveLength(35);
    expect(snapshot.filter((s) => s.category === "TKP")).toHaveLength(45);
  });

  it("double-start mengembalikan percobaan aktif yang sama", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const pertama = await mulaiTryout(db, user.id);
    const kedua = await mulaiTryout(db, user.id);
    expect(kedua.id).toBe(pertama.id);
  });

  it("jawab lalu submit: skor tercatat + XP", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const attempt = await mulaiTryout(db, user.id);
    const { soal } = await getSoalTryout(db, user.id, attempt.id);

    // Jawab 10 soal TWK pertama dengan kunci yang benar
    const targetTwk = soal.filter((s) => s.category === "TWK").slice(0, 10);
    for (const s of targetTwk) {
      const [kunci] = await db
        .select({ id: questionOptions.id })
        .from(questionOptions)
        .where(
          and(
            eq(questionOptions.questionId, s.questionId),
            eq(questionOptions.isCorrect, true),
          ),
        );
      const hasil = await jawabTryout(
        db,
        user.id,
        attempt.id,
        s.questionId,
        kunci.id,
      );
      expect(hasil.ok).toBe(true);
    }

    const skor = await submitTryout(db, user.id, attempt.id);
    expect(skor.twk).toBe(50); // 10 × 5
    expect(skor.lulus).toBe(false);

    const xp = await db
      .select()
      .from(xpEvents)
      .where(eq(xpEvents.userId, user.id));
    expect(xp).toHaveLength(1);
    expect(xp[0].amount).toBe(40); // tanpa bonus lulus
    expect(xp[0].source).toBe("tryout");
  });

  it("submit ganda tidak menggandakan XP", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const attempt = await mulaiTryout(db, user.id);

    await submitTryout(db, user.id, attempt.id);
    await submitTryout(db, user.id, attempt.id);

    const xp = await db
      .select()
      .from(xpEvents)
      .where(eq(xpEvents.userId, user.id));
    expect(xp).toHaveLength(1);
  });

  it("jawaban melewati ends_at + 5 detik ditolak dan difinalisasi", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const attempt = await mulaiTryout(db, user.id);
    const { soal } = await getSoalTryout(db, user.id, attempt.id);

    const telat = new Date(attempt.endsAt.getTime() + 6000);
    const hasil = await jawabTryout(
      db,
      user.id,
      attempt.id,
      soal[0].questionId,
      soal[0].options[0].id,
      telat,
    );
    expect(hasil.ok).toBe(false);

    const [setelah] = await db
      .select()
      .from(tryoutAttempts)
      .where(eq(tryoutAttempts.id, attempt.id));
    expect(setelah.submittedAt).not.toBeNull();
  });

  it("jawaban di dalam masa tenggang 5 detik masih diterima", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const attempt = await mulaiTryout(db, user.id);
    const { soal } = await getSoalTryout(db, user.id, attempt.id);

    const mepet = new Date(attempt.endsAt.getTime() + 3000);
    const hasil = await jawabTryout(
      db,
      user.id,
      attempt.id,
      soal[0].questionId,
      soal[0].options[0].id,
      mepet,
    );
    expect(hasil.ok).toBe(true);
  });

  it("review ditolak sebelum submit, tersedia sesudahnya", async () => {
    const db = testDb();
    const user = await buatPengguna();
    const attempt = await mulaiTryout(db, user.id);

    await expect(reviewTryout(db, user.id, attempt.id)).rejects.toThrow();

    await submitTryout(db, user.id, attempt.id);
    const review = await reviewTryout(db, user.id, attempt.id);
    expect(review).toHaveLength(110);
    expect(review[0].explanation.length).toBeGreaterThan(0);
  });

  it("pengguna lain tidak bisa mengakses percobaan orang", async () => {
    const db = testDb();
    const pemilik = await buatPengguna();
    const penyusup = await buatPengguna();
    const attempt = await mulaiTryout(db, pemilik.id);

    await expect(
      getSoalTryout(db, penyusup.id, attempt.id),
    ).rejects.toThrow();
  });
});
