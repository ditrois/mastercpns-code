import { getDb } from "@/db";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { selesaikanLatihan } from "@/server/services/latihan";

export const dynamic = "force-dynamic";

export const POST = route({
  auth: true,
  limit: {
    prefix: "api-latihan",
    max: 120,
    windowMs: 15 * 60 * 1000,
    window: "15 m",
  },
  handler: async (c) => ok(await selesaikanLatihan(getDb(), userDari(c).id)),
});
