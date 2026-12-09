import { z } from "zod";
import { getDb } from "@/db";
import { ApiError, KODE } from "@/server/api/errors";
import { jsonWithEtag } from "@/server/api/etag";
import { route, userDari } from "@/server/api/handler";
import {
  BATCH_UNIT,
  filterJalur,
  getJalurBelajar,
  hitungWindow,
} from "@/server/services/lessons";
import { getStatusPremium } from "@/server/services/premium";

export const dynamic = "force-dynamic";

const skemaQuery = z.object({
  dari: z.coerce.number().int().min(0).optional(),
  kategori: z.enum(["TWK", "TIU", "TKP"]).default("TWK"),
  pencarian: z.string().trim().max(80).optional(),
});

export const GET = route({
  auth: true,
  handler: async (c) => {
    const parsed = skemaQuery.safeParse({
      dari: c.query.get("dari") ?? undefined,
      kategori: c.query.get("kategori") ?? undefined,
      pencarian: c.query.get("pencarian") ?? undefined,
    });
    if (!parsed.success) {
      throw new ApiError(
        KODE.VALIDASI_GAGAL,
        parsed.error.issues[0].message,
        400,
      );
    }
    const { dari, kategori, pencarian } = parsed.data;

    const db = getDb();
    const user = userDari(c);
    const premium = (await getStatusPremium(db, user.id)).premium;
    const jalur = await getJalurBelajar(db, user.id, kategori, premium);
    const hasilFilter = filterJalur(jalur, kategori, pencarian);
    const { units, dari: dariAktual, total } = hitungWindow(hasilFilter, dari);

    return jsonWithEtag(c.req, {
      units,
      dari: dariAktual,
      total,
      batch: BATCH_UNIT,
      hasAbove: dariAktual > 0,
      hasBelow: dariAktual + BATCH_UNIT < total,
      dariAtas: Math.max(0, dariAktual - BATCH_UNIT),
      dariBawah: dariAktual + BATCH_UNIT,
    });
  },
});
