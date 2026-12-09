import { SKD, type KategoriSkd } from "@/lib/constants";

export type JawabanDinilai = {
  category: KategoriSkd;
  /** Opsi terpilih; null bila soal tidak dijawab */
  isCorrect: boolean | null;
  weight: number | null;
};

export type SkorSkd = {
  twk: number;
  tiu: number;
  tkp: number;
  total: number;
  lulusTwk: boolean;
  lulusTiu: boolean;
  lulusTkp: boolean;
  lulus: boolean;
};

/**
 * Penilaian resmi SKD: TWK/TIU 5 poin per benar (salah/kosong 0);
 * TKP = bobot opsi terpilih 1–5 (kosong 0). Lulus bila ketiga ambang terpenuhi.
 */
export function skorTryout(jawaban: JawabanDinilai[]): SkorSkd {
  let twk = 0;
  let tiu = 0;
  let tkp = 0;

  for (const j of jawaban) {
    if (j.category === "TKP") {
      tkp += j.weight ?? 0;
    } else if (j.isCorrect === true) {
      if (j.category === "TWK") twk += SKD.TWK.poinBenar;
      else tiu += SKD.TIU.poinBenar;
    }
  }

  const lulusTwk = twk >= SKD.TWK.ambangLulus;
  const lulusTiu = tiu >= SKD.TIU.ambangLulus;
  const lulusTkp = tkp >= SKD.TKP.ambangLulus;

  return {
    twk,
    tiu,
    tkp,
    total: twk + tiu + tkp,
    lulusTwk,
    lulusTiu,
    lulusTkp,
    lulus: lulusTwk && lulusTiu && lulusTkp,
  };
}
