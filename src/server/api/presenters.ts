import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import type { SessionUser } from "@/server/auth/session";
import { getHati } from "@/server/services/hearts";
import { getStatusPremium } from "@/server/services/premium";
import { totalXp } from "@/server/services/xp";

export function presentSesi(
  user: SessionUser,
  token: string,
  expiresAt: Date,
) {
  return {
    token,
    expiresAt: expiresAt.toISOString(),
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    },
  };
}

export async function presentMe(db: Db, user: SessionUser) {
  const [premium, hati, xp, runtun] = await Promise.all([
    getStatusPremium(db, user.id),
    getHati(db, user.id),
    totalXp(db, user.id),
    db.execute<{ current_streak: number; longest_streak: number }>(
      sql`SELECT current_streak, longest_streak FROM users WHERE id = ${user.id}`,
    ),
  ]);
  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    },
    premium: {
      aktif: premium.premium,
      sampai: premium.sampai?.toISOString() ?? null,
    },
    hati,
    xp,
    runtun: {
      saatIni: runtun[0]?.current_streak ?? 0,
      terbaik: runtun[0]?.longest_streak ?? 0,
    },
  };
}
