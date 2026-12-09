import { z } from "zod";
import { getDb } from "@/db";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { nilaiJawabanSoal } from "@/server/services/grading";
import { getHati, kurangiHati } from "@/server/services/hearts";
import { catatKesalahan, hapusKesalahan } from "@/server/services/latihan";

export const dynamic = "force-dynamic";

const skema = z.object({
  questionId: z.uuid("questionId tidak valid"),
  optionId: z.uuid("optionId tidak valid"),
  mode: z.enum(["pelajaran", "latihan"]).default("pelajaran"),
});

/**
 * Persist di latar belakang — klien SUDAH menilai secara lokal dari kunci yang
 * ada di payload pelajaran. Endpoint ini mencatat kesalahan, mengurangi hati,
 * dan mengembalikan hati otoritatif untuk rekonsiliasi. Logikanya sengaja
 * identik dengan jawabSoalAction agar web dan seluler tidak pernah berbeda.
 */
export const POST = route({
  auth: true,
  schema: skema,
  limit: {
    prefix: "api-jawab",
    max: 300,
    windowMs: 15 * 60 * 1000,
    window: "15 m",
  },
  handler: async (c) => {
    const { questionId, optionId, mode } = c.body as z.infer<typeof skema>;
    const user = userDari(c);
    const db = getDb();

    const hasil = await nilaiJawabanSoal(db, questionId, optionId);

    let premium: boolean;
    let hati: number;
    if (hasil.benar) {
      if (mode === "latihan") await hapusKesalahan(db, user.id, questionId);
      const status = await getHati(db, user.id);
      premium = status.premium;
      hati = status.hati;
    } else if (mode === "latihan") {
      // Latihan tidak menghukum: hati tetap, kesalahan tetap tercatat
      const status = await getHati(db, user.id);
      premium = status.premium;
      hati = status.hati;
    } else {
      await catatKesalahan(db, user.id, questionId);
      const dikurangi = await kurangiHati(db, user.id);
      premium = dikurangi.premium;
      hati = dikurangi.hati ?? 0;
    }

    return ok({
      benar: hasil.benar,
      kunciOptionId: hasil.kunciOptionId,
      kunciLabel: hasil.kunciLabel,
      bobot: hasil.bobot,
      pembahasan: hasil.pembahasan,
      premium,
      hati,
    });
  },
});
