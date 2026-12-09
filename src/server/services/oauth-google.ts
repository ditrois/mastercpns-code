import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { users } from "@/db/schema";
import { resolveReferralAffiliateId } from "@/server/services/auth";

export type ProfilGoogle = {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
};

export type HasilGoogle =
  | { ok: true; userId: string; baru: boolean }
  | { ok: false; error: "google_unverified" };

export async function tautkanAtauBuatPenggunaGoogle(
  db: Db,
  profil: ProfilGoogle,
  refCode?: string,
): Promise<HasilGoogle> {
  if (!profil.emailVerified) return { ok: false, error: "google_unverified" };
  const email = profil.email.trim().toLowerCase();

  // Kasus 1: sudah tertaut ke googleId ini
  const [tertaut] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.googleId, profil.sub));
  if (tertaut) return { ok: true, userId: tertaut.id, baru: false };

  // Kasus 2: akun dengan email sama belum tertaut → auto-link
  // Email Google terverifikasi = jangkar kepercayaan; cocok berdasarkan email → (re)tautkan ke sub terkini
  // (menangani kasus akun Google dibuat ulang dengan email sama, sub berbeda).
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email));
  if (existing) {
    await db
      .update(users)
      .set({ googleId: profil.sub, googleEmail: email, emailVerifiedAt: new Date() })
      .where(eq(users.id, existing.id));
    return { ok: true, userId: existing.id, baru: false };
  }

  // Kasus 3: buat user baru (Google-only, tanpa password)
  const referredByAffiliateId = await resolveReferralAffiliateId(db, refCode);
  const [baru] = await db
    .insert(users)
    .values({
      email,
      displayName: profil.name.trim() || email.split("@")[0],
      googleId: profil.sub,
      googleEmail: email,
      emailVerifiedAt: new Date(),
      whatsappNumber: null,
      referredByAffiliateId,
    })
    .returning({ id: users.id });
  return { ok: true, userId: baru.id, baru: true };
}
