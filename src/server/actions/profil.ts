"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { SKD } from "@/lib/constants";
import { fiturTryoutAktif } from "@/lib/flags";
import { getCurrentUser } from "@/server/auth/current-user";
import {
  kesalahanPerTopik,
  penguasaanPerTopik,
  trenXp7Hari,
  type KesalahanTopik,
  type PenguasaanTopik,
  type TrenHari,
} from "@/server/services/analitik";
import { getStatusPremium } from "@/server/services/premium";
import { statistikProfil } from "@/server/services/profil";

export type ProfilView = {
  displayName: string;
  email: string;
  bergabungText: string;
  totalXp: number;
  runtunSaatIni: number;
  runtunTerbaik: number;
  pelajaranSelesai: number;
  premium: boolean;
  tryoutAktif: boolean;
  skorMaksimum: number;
  terhubungGoogle: boolean;
  googleEmail: string | null;
  analitik: {
    penguasaan: PenguasaanTopik[];
    kesalahan: KesalahanTopik[];
    tren: TrenHari[];
  } | null;
  riwayat: {
    id: string;
    tanggalText: string;
    scoreTotal: number | null;
    passed: boolean | null;
  }[];
};

/** View-model profil, JSON-safe (tanggal sudah diformat) untuk cache lokal. */
export async function ambilProfilAction(): Promise<ProfilView> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const db = getDb();
  const [stat, { premium }, [pengguna]] = await Promise.all([
    statistikProfil(db, user.id),
    getStatusPremium(db, user.id),
    db
      .select({ googleId: users.googleId, googleEmail: users.googleEmail })
      .from(users)
      .where(eq(users.id, user.id)),
  ]);

  const analitik = premium
    ? await Promise.all([
        penguasaanPerTopik(db, user.id),
        kesalahanPerTopik(db, user.id),
        trenXp7Hari(db, user.id),
      ]).then(([penguasaan, kesalahan, tren]) => ({
        penguasaan,
        kesalahan,
        tren,
      }))
    : null;

  return {
    displayName: stat.displayName,
    email: stat.email,
    bergabungText: stat.bergabung.toLocaleDateString("id-ID", {
      dateStyle: "long",
    }),
    totalXp: stat.totalXp,
    runtunSaatIni: stat.runtunSaatIni,
    runtunTerbaik: stat.runtunTerbaik,
    pelajaranSelesai: stat.pelajaranSelesai,
    premium,
    tryoutAktif: fiturTryoutAktif(),
    skorMaksimum: SKD.skorMaksimum,
    terhubungGoogle: pengguna?.googleId != null,
    googleEmail: pengguna?.googleEmail ?? null,
    analitik,
    riwayat: stat.riwayat.slice(0, 10).map((r) => ({
      id: r.id,
      tanggalText: r.submittedAt!.toLocaleDateString("id-ID", {
        dateStyle: "medium",
      }),
      scoreTotal: r.scoreTotal,
      passed: r.passed,
    })),
  };
}
