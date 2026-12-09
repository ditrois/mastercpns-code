import { z } from "zod";
import { getDb } from "@/db";
import { ApiError, errTidakDitemukan, KODE } from "@/server/api/errors";
import { jsonWithEtag } from "@/server/api/etag";
import { route } from "@/server/api/handler";
import { getPelajaranUntukDikerjakan } from "@/server/services/lesson-session";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => {
    const parsed = z.uuid().safeParse(c.params.lessonId);
    if (!parsed.success) {
      throw new ApiError(KODE.VALIDASI_GAGAL, "lessonId tidak valid.", 400);
    }
    const pelajaran = await getPelajaranUntukDikerjakan(getDb(), parsed.data);
    if (!pelajaran) throw errTidakDitemukan("Pelajaran");
    // Payload identik dengan web: memuat kunci (isCorrect/weight) agar klien
    // bisa menilai secara instan tanpa jaringan
    return jsonWithEtag(c.req, pelajaran);
  },
});
