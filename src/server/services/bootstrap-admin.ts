import { sql } from "drizzle-orm";
import type { Db } from "@/db";

/**
 * Promosi admin tanpa akses basis data langsung: bila email pengguna sama
 * dengan env ADMIN_EMAIL, angkat menjadi admin saat masuk/daftar.
 * Idempoten — UPDATE ber-guard role.
 */
export async function bootstrapAdmin(db: Db, email: string): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || email.toLowerCase() !== adminEmail) return false;

  const baris = await db.execute<{ id: string }>(sql`
    UPDATE users SET role = 'admin'
    WHERE lower(email) = ${adminEmail} AND role <> 'admin'
    RETURNING id
  `);
  return baris.length > 0;
}
