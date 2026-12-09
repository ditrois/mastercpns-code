import { eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { xpEvents } from "@/db/schema";

export const XP = {
  pelajaranSelesai: 10,
  bonusSempurna: 5,
  pelajaranUlang: 5,
  tryoutSubmit: 40,
  bonusLulus: 20,
  runtun7Hari: 10,
  runtun30Hari: 30,
} as const;

export type SumberXp = "lesson" | "tryout" | "streak_bonus" | "practice";

export async function tambahXp(
  db: Db,
  userId: string,
  amount: number,
  source: SumberXp,
  refId?: string,
) {
  await db.insert(xpEvents).values({ userId, amount, source, refId });
}

export async function totalXp(db: Db, userId: string): Promise<number> {
  const [baris] = await db
    .select({ total: sql<number>`COALESCE(SUM(amount), 0)::int` })
    .from(xpEvents)
    .where(eq(xpEvents.userId, userId));
  return baris.total;
}
