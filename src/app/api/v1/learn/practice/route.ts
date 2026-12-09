import { getDb } from "@/db";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { getSoalLatihan, jumlahKesalahan } from "@/server/services/latihan";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => {
    const db = getDb();
    const userId = userDari(c).id;
    const [soal, total] = await Promise.all([
      getSoalLatihan(db, userId),
      jumlahKesalahan(db, userId),
    ]);
    return ok({ soal, total });
  },
});
