import { getDb } from "@/db";
import { route, userDari } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { hapusPerangkat } from "@/server/services/push-expo";

export const dynamic = "force-dynamic";

export const DELETE = route({
  auth: true,
  handler: async (c) => {
    await hapusPerangkat(
      getDb(),
      userDari(c).id,
      decodeURIComponent(c.params.token ?? ""),
    );
    return ok({ dihapus: true });
  },
});
