import { z } from "zod";
import { getDb } from "@/db";
import { ApiError, KODE } from "@/server/api/errors";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { papanUntukTampil } from "@/server/services/leaderboard";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => {
    const parsed = z
      .enum(["bulanan", "sepanjang-masa"])
      .default("bulanan")
      .safeParse(c.query.get("jenis") ?? undefined);
    if (!parsed.success) {
      throw new ApiError(KODE.VALIDASI_GAGAL, "jenis papan tidak valid.", 400);
    }
    return ok(await papanUntukTampil(getDb(), userDari(c).id, parsed.data));
  },
});
