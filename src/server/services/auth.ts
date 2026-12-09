import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { affiliates, users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/server/auth/password";

export type AuthResult =
  | { ok: true; user: { id: string; email: string; displayName: string } }
  | { ok: false; error: string };

/**
 * Resolusi kode referral → affiliate id. Bila tak ada kode/kecocokan,
 * fallback ke afiliasi Jyo (atribusi default). Dipakai oleh pendaftaran
 * password dan pendaftaran Google agar konsisten.
 */
export async function resolveReferralAffiliateId(
  db: Db,
  refCode?: string,
): Promise<string | null> {
  if (refCode) {
    const [aff] = await db
      .select({ id: affiliates.id })
      .from(affiliates)
      .where(eq(affiliates.code, refCode.toUpperCase()));
    if (aff?.id) return aff.id;
  }
  const [fallbackUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, "jyotisa1616@gmail.com"));
  if (fallbackUser) {
    const [fallbackAff] = await db
      .select({ id: affiliates.id })
      .from(affiliates)
      .where(eq(affiliates.userId, fallbackUser.id));
    return fallbackAff?.id ?? null;
  }
  return null;
}

export async function registerUser(
  db: Db,
  input: { email: string; password: string; displayName: string; whatsappNumber?: string; refCode?: string },
): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();

  const sudahAda = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email));
  if (sudahAda.length > 0) {
    return { ok: false, error: "Email sudah terdaftar" };
  }

  const referredByAffiliateId = await resolveReferralAffiliateId(db, input.refCode);

  const [user] = await db
    .insert(users)
    .values({
      email,
      passwordHash: await hashPassword(input.password),
      displayName: input.displayName.trim(),
      whatsappNumber: input.whatsappNumber?.trim() || null,
      referredByAffiliateId,
    })
    .returning({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
    });

  return { ok: true, user };
}

export async function loginUser(
  db: Db,
  input: { email: string; password: string },
): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();

  const baris = await db.select().from(users).where(eq(users.email, email));
  // Pesan sengaja sama untuk email tak dikenal & kata sandi salah
  const GAGAL = { ok: false as const, error: "Email atau kata sandi salah" };

  if (baris.length === 0) return GAGAL;
  const user = baris[0];

  // Akun yang sudah dianonimkan tidak boleh bisa masuk lagi
  if (user.deletedAt) return GAGAL;

  // Akun Google-only tidak punya kata sandi → tidak bisa login via password
  if (!user.passwordHash) return GAGAL;

  const cocok = await verifyPassword(user.passwordHash, input.password);
  if (!cocok) return GAGAL;

  return {
    ok: true,
    user: { id: user.id, email: user.email, displayName: user.displayName },
  };
}
