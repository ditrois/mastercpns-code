import { getDb } from "@/db";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { statistikProfil } from "@/server/services/profil";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => {
    const statistik = await statistikProfil(getDb(), userDari(c).id);
    return ok({
      displayName: statistik.displayName,
      email: statistik.email,
      bergabung: statistik.bergabung.toISOString(),
      totalXp: statistik.totalXp,
      runtunSaatIni: statistik.runtunSaatIni,
      runtunTerbaik: statistik.runtunTerbaik,
      pelajaranSelesai: statistik.pelajaranSelesai,
      // `riwayat` (riwayat tryout) sengaja tidak disertakan — tryout di luar
      // cakupan v1, dan daftar putih ini mencegahnya bocor bila layanan berubah.
    });
  },
});
