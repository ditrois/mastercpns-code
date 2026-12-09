import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { users } from "@/db/schema";

/**
 * Catat kunjungan pengguna. Update dilakukan lazily dengan guard SQL:
 * hanya update jika last_seen_at lebih lama dari 1 jam atau NULL.
 */
export async function catatKunjungan(db: Db, userId: string): Promise<void> {
  await db
    .update(users)
    .set({ lastSeenAt: sql`NOW()` })
    .where(
      sql`${users.id} = ${userId} AND (${users.lastSeenAt} IS NULL OR ${users.lastSeenAt} < NOW() - INTERVAL '1 hour')`,
    );
}
