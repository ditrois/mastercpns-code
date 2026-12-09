import { MIN_BUILD } from "@/lib/app-version";
import { route } from "@/server/api/handler";
import { ok } from "@/server/api/respond";

export const dynamic = "force-dynamic";

export const GET = route({
  handler: async () => ok({ minBuild: MIN_BUILD, apiVersion: "v1" }),
});
