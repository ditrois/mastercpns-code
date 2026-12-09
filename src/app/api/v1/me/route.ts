import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { route, userDari } from "@/server/api/handler";
import { presentMe } from "@/server/api/presenters";
import { ok } from "@/server/api/respond";
import { hapusAkun, perbaruiProfil } from "@/server/services/account";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => ok(await presentMe(getDb(), userDari(c))),
});

const skemaPatch = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(3, "Nama minimal 3 karakter")
      .max(50, "Nama maksimal 50 karakter")
      .optional(),
    whatsappNumber: z
      .string()
      .trim()
      .min(8, "Nomor WhatsApp minimal 8 digit")
      .max(20, "Nomor WhatsApp terlalu panjang")
      .regex(/^[0-9+\-\s()]+$/, "Nomor WhatsApp hanya boleh mengandung angka")
      .optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Tidak ada perubahan yang dikirim",
  });

export const PATCH = route({
  auth: true,
  schema: skemaPatch,
  handler: async (c) => {
    const db = getDb();
    const user = userDari(c);
    await perbaruiProfil(db, user.id, c.body as z.infer<typeof skemaPatch>);

    // Baca ulang dari basis data agar respons memuat nilai TERSIMPAN, bukan
    // yang dikirim klien (trim/normalisasi sudah diterapkan di layanan).
    const [tersimpan] = await db
      .select({ displayName: users.displayName })
      .from(users)
      .where(eq(users.id, user.id));

    return ok(
      await presentMe(db, { ...user, displayName: tersimpan.displayName }),
    );
  },
});

export const DELETE = route({
  auth: true,
  handler: async (c) => {
    await hapusAkun(getDb(), userDari(c).id);
    return ok({ dihapus: true });
  },
});
