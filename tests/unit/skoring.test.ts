import { describe, expect, it } from "vitest";
import { SKD, type KategoriSkd } from "@/lib/constants";
import { skorTryout, type JawabanDinilai } from "@/server/services/skoring";

/** Bangun jawaban sintetis: n benar untuk MCQ / bobot untuk TKP. */
function jawaban(
  category: KategoriSkd,
  benar: number,
  total: number,
  bobotTkp?: number[],
): JawabanDinilai[] {
  if (category === "TKP") {
    return (bobotTkp ?? []).map((w) => ({
      category,
      isCorrect: null,
      weight: w,
    }));
  }
  return Array.from({ length: total }, (_, i) => ({
    category,
    isCorrect: i < benar,
    weight: null,
  }));
}

const tkpSemua5 = Array.from({ length: SKD.TKP.jumlahSoal }, () => 5);
const tkpSemua1 = Array.from({ length: SKD.TKP.jumlahSoal }, () => 1);

describe("skor tryout SKD", () => {
  it("skor maksimum 550: semua benar + TKP bobot 5", () => {
    const skor = skorTryout([
      ...jawaban("TWK", 30, 30),
      ...jawaban("TIU", 35, 35),
      ...jawaban("TKP", 0, 0, tkpSemua5),
    ]);
    expect(skor.total).toBe(550);
    expect(skor).toMatchObject({ twk: 150, tiu: 175, tkp: 225, lulus: true });
  });

  it("kosong semua → 0 dan tidak lulus", () => {
    const skor = skorTryout([
      ...jawaban("TWK", 0, 30),
      ...jawaban("TIU", 0, 35),
    ]);
    expect(skor.total).toBe(0);
    expect(skor.lulus).toBe(false);
  });

  it("tepat di ambang → lulus (>=, bukan >)", () => {
    const skor = skorTryout([
      ...jawaban("TWK", 13, 30), // 65
      ...jawaban("TIU", 16, 35), // 80
      // TKP tepat 166: 31 opsi bobot 4 + 14 bobot 3 = 124 + 42 = 166
      ...jawaban("TKP", 0, 0, [
        ...Array.from({ length: 31 }, () => 4),
        ...Array.from({ length: 14 }, () => 3),
      ]),
    ]);
    expect(skor.twk).toBe(65);
    expect(skor.tiu).toBe(80);
    expect(skor.tkp).toBe(166);
    expect(skor.lulus).toBe(true);
  });

  it("satu poin di bawah ambang salah satu kategori → tidak lulus", () => {
    const dasar = {
      twk: jawaban("TWK", 13, 30),
      tiu: jawaban("TIU", 16, 35),
      tkp: jawaban("TKP", 0, 0, [
        ...Array.from({ length: 31 }, () => 4),
        ...Array.from({ length: 14 }, () => 3),
      ]),
    };

    const gagalTwk = skorTryout([
      ...jawaban("TWK", 12, 30), // 60 < 65
      ...dasar.tiu,
      ...dasar.tkp,
    ]);
    expect(gagalTwk.lulusTwk).toBe(false);
    expect(gagalTwk.lulus).toBe(false);

    const gagalTiu = skorTryout([
      ...dasar.twk,
      ...jawaban("TIU", 15, 35), // 75 < 80
      ...dasar.tkp,
    ]);
    expect(gagalTiu.lulusTiu).toBe(false);
    expect(gagalTiu.lulus).toBe(false);

    const gagalTkp = skorTryout([
      ...dasar.twk,
      ...dasar.tiu,
      ...jawaban("TKP", 0, 0, [
        ...Array.from({ length: 30 }, () => 4),
        ...Array.from({ length: 15 }, () => 3),
      ]), // 165 < 166
    ]);
    expect(gagalTkp.lulusTkp).toBe(false);
    expect(gagalTkp.lulus).toBe(false);
  });

  it("nilai tinggi di satu kategori tidak menutup kegagalan kategori lain", () => {
    const skor = skorTryout([
      ...jawaban("TWK", 30, 30), // 150
      ...jawaban("TIU", 10, 35), // 50 < 80
      ...jawaban("TKP", 0, 0, tkpSemua5), // 225
    ]);
    expect(skor.total).toBe(425);
    expect(skor.lulus).toBe(false);
  });

  it("TKP semua bobot 1 → 45, jauh di bawah ambang", () => {
    const skor = skorTryout(jawaban("TKP", 0, 0, tkpSemua1));
    expect(skor.tkp).toBe(45);
    expect(skor.lulusTkp).toBe(false);
  });

  it("soal tak dijawab (isCorrect/weight null) bernilai 0", () => {
    const skor = skorTryout([
      { category: "TWK", isCorrect: null, weight: null },
      { category: "TKP", isCorrect: null, weight: null },
    ]);
    expect(skor.total).toBe(0);
  });
});
