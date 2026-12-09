import { getDb } from "@/db";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { eksporDataPengguna } from "@/server/services/account";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => ok(await eksporDataPengguna(getDb(), userDari(c).id)),
});
