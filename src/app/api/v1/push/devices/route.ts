import { z } from "zod";
import { getDb } from "@/db";
import { ApiError, KODE } from "@/server/api/errors";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import {
  daftarkanPerangkat,
  tokenExpoValid,
} from "@/server/services/push-expo";

export const dynamic = "force-dynamic";

const skema = z.object({
  expoToken: z.string().min(1, "expoToken wajib diisi"),
  platform: z.enum(["ios", "android"]),
});

export const POST = route({
  auth: true,
  schema: skema,
  handler: async (c) => {
    const { expoToken, platform } = c.body as z.infer<typeof skema>;
    if (!tokenExpoValid(expoToken)) {
      throw new ApiError(
        KODE.VALIDASI_GAGAL,
        "Format token Expo tidak valid.",
        400,
      );
    }
    await daftarkanPerangkat(getDb(), userDari(c).id, expoToken, platform);
    return ok({ terdaftar: true }, { status: 201 });
  },
});
