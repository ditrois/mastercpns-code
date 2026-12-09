import { z } from "zod";
import { getDb } from "@/db";
import { buatSesiApi } from "@/server/api/auth";
import { ApiError, KODE } from "@/server/api/errors";
import { route } from "@/server/api/handler";
import { presentSesi } from "@/server/api/presenters";
import { ok } from "@/server/api/respond";
import { verifikasiIdTokenGoogle } from "@/server/auth/google-id-token";
import { validateSessionToken } from "@/server/auth/session";
import { bootstrapAdmin } from "@/server/services/bootstrap-admin";
import { klaimGrantTertunda } from "@/server/services/bulk-purchase";
import { tautkanAtauBuatPenggunaGoogle } from "@/server/services/oauth-google";

export const dynamic = "force-dynamic";

const skema = z.object({
  idToken: z.string().min(1, "idToken wajib diisi"),
  refCode: z.string().trim().max(10).optional(),
});

export const POST = route({
  schema: skema,
  limit: {
    prefix: "api-google",
    max: 20,
    windowMs: 15 * 60 * 1000,
    window: "15 m",
  },
  handler: async (c) => {
    const { idToken, refCode } = c.body as z.infer<typeof skema>;
    const db = getDb();

    const profil = await verifikasiIdTokenGoogle(idToken);
    const hasil = await tautkanAtauBuatPenggunaGoogle(db, profil, refCode);
    if (!hasil.ok) {
      throw new ApiError(
        KODE.TIDAK_TERAUTENTIKASI,
        "Email Google kamu belum terverifikasi.",
        401,
      );
    }

    const { token, expiresAt } = await buatSesiApi(db, hasil.userId);
    const user = await validateSessionToken(db, token);
    if (!user) {
      throw new ApiError(KODE.KESALAHAN_SERVER, "Sesi gagal dibuat.", 500);
    }

    await bootstrapAdmin(db, user.email);
    try {
      await klaimGrantTertunda(db, user.id, user.email);
    } catch {
      /* diabaikan */
    }

    return ok(
      { ...presentSesi(user, token, expiresAt), baru: hasil.baru },
      { status: hasil.baru ? 201 : 200 },
    );
  },
});
