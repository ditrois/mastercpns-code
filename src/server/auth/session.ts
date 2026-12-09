import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { sessions, users } from "@/db/schema";

export const SESSION_COOKIE = "sesi";
const MASA_BERLAKU_MS = 1000 * 60 * 60 * 24 * 30; // 30 hari
const AMBANG_PERPANJANG_MS = MASA_BERLAKU_MS / 2; // perpanjang jika sisa < 15 hari

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

// Hanya hash token yang disimpan — token asli tak pernah menyentuh basis data
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function shouldRenewSession(expiresAt: Date, now: Date): boolean {
  return expiresAt.getTime() - now.getTime() < AMBANG_PERPANJANG_MS;
}

export function sessionExpiryFrom(now: Date): Date {
  return new Date(now.getTime() + MASA_BERLAKU_MS);
}

/**
 * `client` menandai asal sesi ('web' | 'mobile'). Dibiarkan null bila tidak
 * diberikan agar sesi web lama tetap konsisten dengan baris yang sudah ada.
 */
export async function createSession(
  db: Db,
  token: string,
  userId: string,
  client?: "web" | "mobile",
) {
  const now = new Date();
  const [sesi] = await db
    .insert(sessions)
    .values({
      id: hashSessionToken(token),
      userId,
      expiresAt: sessionExpiryFrom(now),
      client: client ?? null,
      lastSeenAt: client ? now : null,
    })
    .returning();
  return sesi;
}

export type SessionUser = {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "admin";
};

export async function validateSessionToken(
  db: Db,
  token: string,
): Promise<SessionUser | null> {
  const id = hashSessionToken(token);
  const now = new Date();

  const baris = await db
    .select({
      sesi: sessions,
      pengguna: {
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
      },
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, id));

  if (baris.length === 0) return null;
  const { sesi, pengguna } = baris[0];

  if (sesi.expiresAt.getTime() <= now.getTime()) {
    await db.delete(sessions).where(eq(sessions.id, id));
    return null;
  }

  // Masa berlaku geser: perpanjang saat sudah melewati setengah umur
  if (shouldRenewSession(sesi.expiresAt, now)) {
    await db
      .update(sessions)
      .set({ expiresAt: sessionExpiryFrom(now) })
      .where(eq(sessions.id, id));
  }

  return pengguna;
}

export async function invalidateSession(db: Db, token: string) {
  await db.delete(sessions).where(eq(sessions.id, hashSessionToken(token)));
}
