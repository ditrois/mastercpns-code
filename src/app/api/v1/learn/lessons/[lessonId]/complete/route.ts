import { z } from "zod";
import { getDb } from "@/db";
import { ApiError, KODE } from "@/server/api/errors";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { selesaikanPelajaran } from "@/server/services/lesson-session";

export const dynamic = "force-dynamic";

const skema = z.object({
  benarPercobaanPertama: z.number().int().min(0).max(5),
});

export const POST = route({
  auth: true,
  schema: skema,
  limit: {
    prefix: "api-selesai",
    max: 120,
    windowMs: 15 * 60 * 1000,
    window: "15 m",
  },
  handler: async (c) => {
    const lessonId = z.uuid().safeParse(c.params.lessonId);
    if (!lessonId.success) {
      throw new ApiError(KODE.VALIDASI_GAGAL, "lessonId tidak valid.", 400);
    }
    const { benarPercobaanPertama } = c.body as z.infer<typeof skema>;
    return ok(
      await selesaikanPelajaran(
        getDb(),
        userDari(c).id,
        lessonId.data,
        benarPercobaanPertama,
      ),
    );
  },
});
