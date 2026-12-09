import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { emailVerificationTokens, users } from "@/db/schema";

const TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

export function generateVerificationToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashVerificationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Buat token verifikasi sekali-pakai untuk pengguna, mengganti token lama.
 * Mengembalikan token mentah (dikirim via email); DB hanya menyimpan hash-nya.
 */
export async function buatTokenVerifikasi(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<string> {
  const token = generateVerificationToken();
  const id = hashVerificationToken(token);
  const expiresAt = new Date(now.getTime() + TTL_MS);
  await db
    .delete(emailVerificationTokens)
    .where(eq(emailVerificationTokens.userId, userId));
  await db.insert(emailVerificationTokens).values({ id, userId, expiresAt });
  return token;
}

/** Tandai email pengguna sebagai terverifikasi (dipakai juga saat skip). */
export async function tandaiEmailTerverifikasi(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<void> {
  await db
    .update(users)
    .set({ emailVerifiedAt: now })
    .where(eq(users.id, userId));
}

/**
 * Verifikasi email dari token mentah. Token divalidasi lalu dihapus (sekali
 * pakai). Mengembalikan hasil beserta pesan error yang ramah pengguna.
 */
export async function verifikasiEmailDenganToken(
  db: Db,
  token: string,
  now = new Date(),
): Promise<{ ok: boolean; pesanError?: string }> {
  const id = hashVerificationToken(token);
  const [baris] = await db
    .select()
    .from(emailVerificationTokens)
    .where(eq(emailVerificationTokens.id, id));

  if (!baris) return { ok: false, pesanError: "Tautan verifikasi tidak valid." };

  if (baris.expiresAt.getTime() <= now.getTime()) {
    await db
      .delete(emailVerificationTokens)
      .where(eq(emailVerificationTokens.id, id));
    return { ok: false, pesanError: "Tautan verifikasi sudah kedaluwarsa." };
  }

  await tandaiEmailTerverifikasi(db, baris.userId, now);
  await db
    .delete(emailVerificationTokens)
    .where(eq(emailVerificationTokens.id, id));
  return { ok: true };
}
