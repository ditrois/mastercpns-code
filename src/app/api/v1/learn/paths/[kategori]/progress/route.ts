import { z } from "zod";
import { getDb } from "@/db";
import { ApiError, KODE } from "@/server/api/errors";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { resetProgresJalur } from "@/server/services/progress-reset";

export const dynamic = "force-dynamic";

export const DELETE = route({
  auth: true,
  handler: async (c) => {
    const parsed = z.enum(["TWK", "TIU", "TKP"]).safeParse(c.params.kategori);
    if (!parsed.success) {
      throw new ApiError(KODE.VALIDASI_GAGAL, "Kategori tidak valid.", 400);
    }
    const dihapus = await resetProgresJalur(
      getDb(),
      userDari(c).id,
      parsed.data,
    );
    return ok({ dihapus });
  },
});
