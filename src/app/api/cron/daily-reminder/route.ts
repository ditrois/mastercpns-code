import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { kirimReminderHarian } from "@/server/services/push";

export const dynamic = "force-dynamic";

export async function GET(req: Request): Promise<Response> {
  const auth = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await kirimReminderHarian(getDb());
  return NextResponse.json(result);
}
