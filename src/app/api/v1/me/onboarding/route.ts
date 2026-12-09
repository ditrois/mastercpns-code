import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { perbaruiProfil } from "@/server/services/account";
import { butuhLengkapiData } from "@/server/services/onboarding-gate";

export const dynamic = "force-dynamic";

const skema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp minimal 8 digit")
    .max(20, "Nomor WhatsApp terlalu panjang")
    .regex(/^[0-9+\-\s()]+$/, "Nomor WhatsApp hanya boleh mengandung angka"),
  displayName: z.string().trim().min(3).max(50).optional(),
});

export const POST = route({
  auth: true,
  schema: skema,
  handler: async (c) => {
    const db = getDb();
    const userId = userDari(c).id;
    await perbaruiProfil(db, userId, c.body as z.infer<typeof skema>);

    const [u] = await db
      .select({
        passwordHash: users.passwordHash,
        whatsappNumber: users.whatsappNumber,
      })
      .from(users)
      .where(eq(users.id, userId));

    return ok({ butuhLengkapiData: butuhLengkapiData(u) });
  },
});
