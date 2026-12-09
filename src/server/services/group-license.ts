import { and, desc, eq, gt, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { groupLicenses } from "@/db/schema";
import { tambahMasaPremium } from "./premium";

export type LisensiGrup = typeof groupLicenses.$inferSelect;

const HARI_MS = 24 * 60 * 60 * 1000;

/** Buat lisensi grup baru — melempar error bila kode sudah dipakai. */
export async function buatLisensiGrup(
  db: Db,
  input: {
    code: string;
    slots: number;
    validDays: number;
    notes?: string;
    createdBy: string;
  },
  now = new Date(),
): Promise<LisensiGrup> {
  const validUntil = new Date(now.getTime() + input.validDays * HARI_MS);
  try {
    const [baris] = await db
      .insert(groupLicenses)
      .values({
        code: input.code,
        slots: input.slots,
        validUntil,
        notes: input.notes ?? null,
        createdBy: input.createdBy,
      })
      .returning();
    return baris;
  } catch {
    throw new Error("Kode lisensi sudah dipakai");
  }
}

/**
 * Tukarkan kode lisensi grup: slot bertambah 1, pengguna mendapat premium
 * sampai masa berlaku lisensi. UPDATE ber-guard slot & masa berlaku —
 * aman dari balapan.
 */
export async function tebusLisensiGrup(
  db: Db,
  userId: string,
  code: string,
  now = new Date(),
): Promise<{ ok: boolean; pesanError?: string }> {
  const diperbarui = await db
    .update(groupLicenses)
    .set({ used: sql`${groupLicenses.used} + 1` })
    .where(
      and(
        eq(groupLicenses.code, code),
        sql`${groupLicenses.used} < ${groupLicenses.slots}`,
        gt(groupLicenses.validUntil, now),
      ),
    )
    .returning({ validUntil: groupLicenses.validUntil });

  if (diperbarui.length === 0) {
    return {
      ok: false,
      pesanError: "Kode tidak ditemukan, sudah penuh, atau kedaluwarsa",
    };
  }

  const daysRemaining = Math.ceil(
    (diperbarui[0].validUntil.getTime() - now.getTime()) / HARI_MS,
  );
  await tambahMasaPremium(db, userId, daysRemaining, now);
  return { ok: true };
}

/** Daftar semua lisensi grup — untuk admin. */
export async function daftarLisensiGrup(db: Db): Promise<LisensiGrup[]> {
  return db
    .select()
    .from(groupLicenses)
    .orderBy(desc(groupLicenses.createdAt));
}

/** Hapus lisensi grup — hanya yang belum terpakai yang boleh dihapus. */
export async function hapusLisensiGrup(
  db: Db,
  id: string,
): Promise<{ ok: boolean; pesanError?: string }> {
  const [baris] = await db
    .select({ used: groupLicenses.used })
    .from(groupLicenses)
    .where(eq(groupLicenses.id, id));
  if (!baris) return { ok: false, pesanError: "Lisensi tidak ditemukan" };
  if (baris.used > 0) return { ok: false, pesanError: "Lisensi sudah dipakai, tidak bisa dihapus" };
  await db.delete(groupLicenses).where(eq(groupLicenses.id, id));
  return { ok: true };
}
