import { getDb } from "@/db";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { getHati } from "@/server/services/hearts";

export const dynamic = "force-dynamic";

export const GET = route({
  auth: true,
  handler: async (c) => ok(await getHati(getDb(), userDari(c).id)),
});
