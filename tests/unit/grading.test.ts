import { describe, expect, it } from "vitest";
import { nilaiJawaban, type OpsiKunci } from "@/server/services/grading";

const opsiMcq: OpsiKunci[] = [
  { id: "a", label: "A", isCorrect: false, weight: null },
  { id: "b", label: "B", isCorrect: true, weight: null },
  { id: "c", label: "C", isCorrect: false, weight: null },
  { id: "d", label: "D", isCorrect: false, weight: null },
  { id: "e", label: "E", isCorrect: false, weight: null },
];

const opsiTkp: OpsiKunci[] = [
  { id: "a", label: "A", isCorrect: null, weight: 3 },
  { id: "b", label: "B", isCorrect: null, weight: 5 },
  { id: "c", label: "C", isCorrect: null, weight: 1 },
  { id: "d", label: "D", isCorrect: null, weight: 4 },
  { id: "e", label: "E", isCorrect: null, weight: 2 },
];

describe("penilaian MCQ (TWK/TIU)", () => {
  it("jawaban kunci → benar", () => {
    const hasil = nilaiJawaban("TWK", opsiMcq, "b");
    expect(hasil.benar).toBe(true);
    expect(hasil.kunciOptionId).toBe("b");
    expect(hasil.kunciLabel).toBe("B");
    expect(hasil.bobot).toBeNull();
  });

  it("jawaban lain → salah, kunci tetap ditunjukkan", () => {
    const hasil = nilaiJawaban("TIU", opsiMcq, "d");
    expect(hasil.benar).toBe(false);
    expect(hasil.kunciLabel).toBe("B");
  });

  it("opsi tak dikenal → error", () => {
    expect(() => nilaiJawaban("TWK", opsiMcq, "x")).toThrow();
  });
});

describe("penilaian TKP (bobot 1–5)", () => {
  it("bobot 5 → benar", () => {
    const hasil = nilaiJawaban("TKP", opsiTkp, "b");
    expect(hasil.benar).toBe(true);
    expect(hasil.bobot).toBe(5);
  });

  it("bobot 4 → tetap benar (aturan pelajaran)", () => {
    const hasil = nilaiJawaban("TKP", opsiTkp, "d");
    expect(hasil.benar).toBe(true);
    expect(hasil.bobot).toBe(4);
    // kunci yang ditampilkan tetap opsi terbaik (bobot 5)
    expect(hasil.kunciLabel).toBe("B");
  });

  it("bobot 3 ke bawah → salah untuk hati", () => {
    expect(nilaiJawaban("TKP", opsiTkp, "a").benar).toBe(false);
    expect(nilaiJawaban("TKP", opsiTkp, "c").benar).toBe(false);
    expect(nilaiJawaban("TKP", opsiTkp, "e").benar).toBe(false);
  });
});
