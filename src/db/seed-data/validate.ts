import { z } from "zod";
import type { KategoriSkd } from "@/lib/constants";
import { TOPIK } from "./topics";
import type { QuestionSeed } from "./types";

const LABEL = ["A", "B", "C", "D", "E"] as const;

const skemaOpsiDasar = z.object({
  label: z.enum(LABEL),
  content: z.string().trim().min(1),
  isCorrect: z.boolean().optional(),
  weight: z.int().min(1).max(5).optional(),
});

const skemaSoal = z
  .object({
    code: z
      .string()
      .regex(/^(twk|tiu|tkp)-[a-z0-9-]+-\d{3}$/, "format code tidak valid"),
    category: z.enum(["TWK", "TIU", "TKP"]),
    topic: z.string(),
    prompt: z.string().trim().min(10),
    explanation: z.string().trim().min(10),
    options: z.array(skemaOpsiDasar).length(5),
  })
  .superRefine((soal, ctx) => {
    // code harus diawali kategori (huruf kecil) dan slug topiknya
    const prefix = `${soal.category.toLowerCase()}-${soal.topic}-`;
    if (!soal.code.startsWith(prefix)) {
      ctx.addIssue({
        code: "custom",
        message: `code "${soal.code}" harus diawali "${prefix}"`,
      });
    }

    // topik harus terdaftar untuk kategorinya
    const topik = TOPIK[soal.category].find((t) => t.slug === soal.topic);
    if (!topik) {
      ctx.addIssue({
        code: "custom",
        message: `topik "${soal.topic}" tidak terdaftar untuk ${soal.category}`,
      });
    }

    // label harus A–E berurutan
    if (!soal.options.every((o, i) => o.label === LABEL[i])) {
      ctx.addIssue({ code: "custom", message: "label opsi harus A–E berurutan" });
    }

    if (soal.category === "TKP") {
      // TKP: bobot permutasi lengkap 1–5, tanpa isCorrect
      const bobot = soal.options
        .map((o) => o.weight)
        .filter((w): w is number => w !== undefined)
        .sort();
      if (bobot.join(",") !== "1,2,3,4,5") {
        ctx.addIssue({
          code: "custom",
          message: "bobot TKP harus permutasi lengkap 1–5",
        });
      }
      if (soal.options.some((o) => o.isCorrect !== undefined)) {
        ctx.addIssue({
          code: "custom",
          message: "soal TKP tidak memakai isCorrect",
        });
      }
    } else {
      // MCQ: tepat satu benar, tanpa bobot
      const benar = soal.options.filter((o) => o.isCorrect === true).length;
      if (benar !== 1) {
        ctx.addIssue({
          code: "custom",
          message: `soal MCQ harus punya tepat 1 jawaban benar (ditemukan ${benar})`,
        });
      }
      if (soal.options.some((o) => o.weight !== undefined)) {
        ctx.addIssue({
          code: "custom",
          message: "soal MCQ tidak memakai weight",
        });
      }
    }
  });

export function validasiBankSoal(
  category: KategoriSkd,
  soal: QuestionSeed[],
): string[] {
  const masalah: string[] = [];

  for (const s of soal) {
    const hasil = skemaSoal.safeParse(s);
    if (!hasil.success) {
      for (const issue of hasil.error.issues) {
        masalah.push(`${s.code ?? "(tanpa code)"}: ${issue.message}`);
      }
    }
    if (s.category !== category) {
      masalah.push(`${s.code}: kategori ${s.category} ≠ ${category}`);
    }
  }

  // code unik
  const terlihat = new Set<string>();
  for (const s of soal) {
    if (terlihat.has(s.code)) masalah.push(`${s.code}: code duplikat`);
    terlihat.add(s.code);
  }

  // jumlah per topik sesuai TOPIK (dan otomatis kelipatan 5)
  for (const topik of TOPIK[category]) {
    const jumlah = soal.filter((s) => s.topic === topik.slug).length;
    if (jumlah !== topik.jumlahSoal) {
      masalah.push(
        `topik ${topik.slug}: ${jumlah} soal, seharusnya ${topik.jumlahSoal}`,
      );
    }
  }

  return masalah;
}
