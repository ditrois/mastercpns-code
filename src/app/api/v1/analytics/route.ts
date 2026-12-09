import { getDb } from "@/db";
import { errButuhPremium } from "@/server/api/errors";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import {
  kesalahanPerTopik,
  penguasaanPerTopik,
  trenXp7Hari,
} from "@/server/services/analitik";
import { getStatusPremium } from "@/server/services/premium";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => {
    const db = getDb();
    const userId = userDari(c).id;

    if (!(await getStatusPremium(db, userId)).premium) throw errButuhPremium();

    const [penguasaan, kesalahan, tren] = await Promise.all([
      penguasaanPerTopik(db, userId),
      kesalahanPerTopik(db, userId),
      trenXp7Hari(db, userId),
    ]);
    return ok({ penguasaan, kesalahan, tren });
  },
});
