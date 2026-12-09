import { describe, expect, it } from "vitest";
import { SKD } from "@/lib/constants";
import { soalTiu } from "@/db/seed-data/tiu";
import { soalTiuBaru } from "@/db/seed-data/tiu-baru";
import { soalTkp } from "@/db/seed-data/tkp";
import { soalTkpBaru } from "@/db/seed-data/tkp-baru";
import { soalTwk } from "@/db/seed-data/twk";
import { soalTwkBaru } from "@/db/seed-data/twk-baru";
import { TOPIK } from "@/db/seed-data/topics";
import { validasiBankSoal } from "@/db/seed-data/validate";

const bankTwk = [...soalTwk, ...soalTwkBaru];
const bankTiu = [...soalTiu, ...soalTiuBaru];
const bankTkp = [...soalTkp, ...soalTkpBaru];

describe("bank soal seed", () => {
  it("TWK: bank gabungan valid", () => {
    expect(validasiBankSoal("TWK", bankTwk)).toEqual([]);
  });

  it("TIU: bank gabungan valid", () => {
    expect(validasiBankSoal("TIU", bankTiu)).toEqual([]);
  });

  it("TKP: bank gabungan valid", () => {
    expect(validasiBankSoal("TKP", bankTkp)).toEqual([]);
  });

  it("code unik lintas kategori", () => {
    const semua = [...bankTwk, ...bankTiu, ...bankTkp].map((s) => s.code);
    expect(new Set(semua).size).toBe(semua.length);
  });

  it("setiap kategori bisa memenuhi undian tryout", () => {
    expect(bankTwk.length).toBeGreaterThanOrEqual(SKD.TWK.jumlahSoal);
    expect(bankTiu.length).toBeGreaterThanOrEqual(SKD.TIU.jumlahSoal);
    expect(bankTkp.length).toBeGreaterThanOrEqual(SKD.TKP.jumlahSoal);
  });

  it("jumlah soal tiap topik kelipatan 5 (pelajaran utuh)", () => {
    for (const daftar of Object.values(TOPIK)) {
      for (const topik of daftar) {
        expect(topik.jumlahSoal % 5).toBe(0);
      }
    }
  });
});
