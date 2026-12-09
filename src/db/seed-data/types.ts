import type { KategoriSkd } from "@/lib/constants";

export type LabelOpsi = "A" | "B" | "C" | "D" | "E";

export type OpsiSeed = {
  label: LabelOpsi;
  content: string;
  /** MCQ (TWK/TIU): tepat satu opsi bernilai true. TKP: tidak dipakai. */
  isCorrect?: boolean;
  /** TKP: bobot 1–5, permutasi lengkap di kelima opsi. MCQ: tidak dipakai. */
  weight?: 1 | 2 | 3 | 4 | 5;
};

export type QuestionSeed = {
  /** Kunci upsert idempoten, mis. "twk-pancasila-001" */
  code: string;
  category: KategoriSkd;
  /** Slug topik — harus terdaftar di topics.ts */
  topic: string;
  prompt: string;
  /** Pembahasan yang ditampilkan setelah menjawab */
  explanation: string;
  /** Tepat 5 opsi berlabel A–E berurutan */
  options: OpsiSeed[];
};
