import { getDb } from "@/db";
import { ambilBearerToken } from "@/server/api/auth";
import { route } from "@/server/api/handler";
import { ok } from "@/server/api/respond";
import { invalidateSession } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export const POST = route({
  auth: true,
  handler: async (c) => {
    const token = ambilBearerToken(c.req);
    if (token) await invalidateSession(getDb(), token);
    return ok({ keluar: true });
  },
});
