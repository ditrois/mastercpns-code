import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import {
  lessonProgress,
  mistakes,
  payments,
  pushDevices,
  pushSubscriptions,
  sessions,
  users,
  xpEvents,
} from "@/db/schema";

export async function perbaruiProfil(
  db: Db,
  userId: string,
  input: { displayName?: string; whatsappNumber?: string },
): Promise<void> {
  const set: Record<string, string> = {};
  if (input.displayName !== undefined) {
    set.displayName = input.displayName.trim();
  }
  if (input.whatsappNumber !== undefined) {
    set.whatsappNumber = input.whatsappNumber.trim();
  }
  if (Object.keys(set).length === 0) return;
  await db.update(users).set(set).where(eq(users.id, userId));
}

/** Ekspor data milik pengguna sendiri. Tidak pernah menyertakan hash kata sandi. */
export async function eksporDataPengguna(
  db: Db,
  userId: string,
): Promise<Record<string, unknown>> {
  const [profil] = await db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      whatsappNumber: users.whatsappNumber,
      currentStreak: users.currentStreak,
      longestStreak: users.longestStreak,
      premiumUntil: users.premiumUntil,
      iapPremiumUntil: users.iapPremiumUntil,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId));

  const [progresPelajaran, riwayatXp, kesalahan, pembayaran] =
    await Promise.all([
      db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId)),
      db.select().from(xpEvents).where(eq(xpEvents.userId, userId)),
      db.select().from(mistakes).where(eq(mistakes.userId, userId)),
      db.select().from(payments).where(eq(payments.userId, userId)),
    ]);

  return {
    profil,
    progresPelajaran,
    xpEvents: riwayatXp,
    kesalahan,
    pembayaran,
  };
}

/**
 * Penghapusan akun = ANONIMISASI, bukan hard delete: payments,
 * affiliate_commissions, dan xp_events punya referensi ke pengguna dan
 * dibutuhkan untuk buku besar afiliasi. Akun dibuat benar-benar tak terpakai.
 * Email diberi nilai batu nisan karena kolomnya NOT NULL UNIQUE.
 */
export async function hapusAkun(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<void> {
  await db
    .update(users)
    .set({
      email: `deleted+${randomUUID()}@invalid`,
      displayName: "Pengguna terhapus",
      whatsappNumber: null,
      googleId: null,
      googleEmail: null,
      passwordHash: null,
      deletedAt: now,
    })
    .where(eq(users.id, userId));

  await db.delete(sessions).where(eq(sessions.userId, userId));
  await db
    .delete(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));
  await db.delete(pushDevices).where(eq(pushDevices.userId, userId));
  await db.delete(mistakes).where(eq(mistakes.userId, userId));
}
