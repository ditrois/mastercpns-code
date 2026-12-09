"use server";

import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import {
  papanUntukTampil,
  type JenisPapan,
} from "@/server/services/leaderboard";

const KETERANGAN: Record<JenisPapan, string> = {
  bulanan: "XP bulan ini · reset tanggal 1 pukul 00.00 WIB",
  "sepanjang-masa": "Total XP sejak bergabung",
};

const DUMMY_NAMES = [
  "Andi Pratama", "Siti", "Budi Santoso", "Dewi", "Rizky",
  "Nurul Hidayah", "Agus", "Fitria", "Hendra Kusuma", "Rini",
  "Fajar", "Wulan Sari", "Bagas", "Ayu", "Dimas Eka",
  "Tari", "Gilang", "Nisa Aulia", "Reza", "Dini",
];
const DUMMY_XP = [
  520, 480, 440, 400, 370, 340, 310, 280, 250, 220,
  195, 170, 150, 130, 110, 95, 80, 65, 50, 35,
];

export type BarisPapan = {
  userId: string;
  displayName: string;
  xp: number;
  peringkat: number;
};

export type PapanView = {
  jenis: JenisPapan;
  keterangan: string;
  fallback: boolean;
  meId: string;
  top: BarisPapan[];
  saya: { peringkat: number; xp: number } | null;
};

/** View-model papan peringkat (dummy padding + resort + rank sendiri). */
export async function ambilPapanAction(
  diminta: JenisPapan,
): Promise<PapanView> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const { jenis, papan, fallback } = await papanUntukTampil(
    getDb(),
    user.id,
    diminta,
  );

  const nyata = papan.top;
  const perluDummy = Math.max(0, 20 - nyata.length);
  const dummy = Array.from({ length: perluDummy }, (_, i) => ({
    userId: `dummy-${i}`,
    displayName: DUMMY_NAMES[i % DUMMY_NAMES.length],
    xp: DUMMY_XP[i % DUMMY_XP.length],
    peringkat: 0,
  }));

  const gabungan = [...nyata, ...dummy].sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    const aDummy = a.userId.startsWith("dummy-") ? 1 : 0;
    const bDummy = b.userId.startsWith("dummy-") ? 1 : 0;
    return aDummy - bDummy;
  });

  const top = gabungan.slice(0, 20).map((b, i) => ({ ...b, peringkat: i + 1 }));

  const idx = gabungan.findIndex((b) => b.userId === user.id);
  const saya =
    idx >= 0
      ? { peringkat: idx + 1, xp: gabungan[idx].xp }
      : papan.saya
        ? { peringkat: papan.saya.peringkat, xp: papan.saya.xp }
        : null;

  return { jenis, keterangan: KETERANGAN[jenis], fallback, meId: user.id, top, saya };
}
