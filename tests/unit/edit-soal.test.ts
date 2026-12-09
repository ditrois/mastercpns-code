import { describe, expect, it } from "vitest";
import { skemaEditSoal } from "@/server/services/admin";

const opsi = (
  i: number,
  ekstra: Partial<{ isCorrect: boolean | null; weight: number | null }> = {},
) => ({
  id: `00000000-0000-4000-8000-00000000000${i}`,
  content: `Opsi ${i}`,
  isCorrect: null as boolean | null,
  weight: null as number | null,
  ...ekstra,
});

const dasar = {
  questionId: "00000000-0000-4000-8000-000000000009",
  prompt: "Soal percobaan yang cukup panjang?",
  explanation: "Pembahasan yang cukup panjang juga.",
};

describe("validasi edit soal (admin)", () => {
  it("MCQ valid: tepat satu kunci", () => {
    const hasil = skemaEditSoal.safeParse({
      ...dasar,
      category: "TWK",
      options: [
        opsi(1, { isCorrect: true }),
        opsi(2, { isCorrect: false }),
        opsi(3, { isCorrect: false }),
        opsi(4, { isCorrect: false }),
        opsi(5, { isCorrect: false }),
      ],
    });
    expect(hasil.success).toBe(true);
  });

  it("MCQ tanpa kunci ditolak", () => {
    const hasil = skemaEditSoal.safeParse({
      ...dasar,
      category: "TIU",
      options: [1, 2, 3, 4, 5].map((i) => opsi(i, { isCorrect: false })),
    });
    expect(hasil.success).toBe(false);
  });

  it("TKP valid: bobot permutasi 1–5", () => {
    const hasil = skemaEditSoal.safeParse({
      ...dasar,
      category: "TKP",
      options: [1, 2, 3, 4, 5].map((i) => opsi(i, { weight: i })),
    });
    expect(hasil.success).toBe(true);
  });

  it("TKP bobot ganda ditolak", () => {
    const hasil = skemaEditSoal.safeParse({
      ...dasar,
      category: "TKP",
      options: [
        opsi(1, { weight: 5 }),
        opsi(2, { weight: 5 }),
        opsi(3, { weight: 3 }),
        opsi(4, { weight: 2 }),
        opsi(5, { weight: 1 }),
      ],
    });
    expect(hasil.success).toBe(false);
  });

  it("opsi kosong ditolak", () => {
    const hasil = skemaEditSoal.safeParse({
      ...dasar,
      category: "TWK",
      options: [
        { ...opsi(1, { isCorrect: true }), content: "  " },
        opsi(2, { isCorrect: false }),
        opsi(3, { isCorrect: false }),
        opsi(4, { isCorrect: false }),
        opsi(5, { isCorrect: false }),
      ],
    });
    expect(hasil.success).toBe(false);
  });
});
