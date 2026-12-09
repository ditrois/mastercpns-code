import { randomInt } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import type { Db } from "@/db";
import { affiliates, payments, users } from "@/db/schema";
import { PAKET, type JenisPaket } from "@/lib/harga";
import { catatKomisi } from "./affiliate";
import { tambahMasaPremium } from "./premium";

export type Pembayaran = typeof payments.$inferSelect;

/**
 * Buat pembayaran pending — idempoten: bila masih ada pembayaran pending,
 * kembalikan yang lama (mencegah tagihan ganda).
 */
export async function buatPembayaran(
  db: Db,
  userId: string,
  paket: JenisPaket,
): Promise<{ pembayaran: Pembayaran; baru: boolean }> {
  const pending = await pembayaranPending(db, userId);
  if (pending) return { pembayaran: pending, baru: false };

  const kodeUnik = randomInt(100, 1000);
  const [baris] = await db
    .insert(payments)
    .values({ userId, paket, amount: PAKET[paket].harga, kodeUnik })
    .returning();
  return { pembayaran: baris, baru: true };
}

export async function pembayaranPending(
  db: Db,
  userId: string,
): Promise<Pembayaran | null> {
  const [baris] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.userId, userId), eq(payments.status, "pending")))
    .orderBy(desc(payments.createdAt))
    .limit(1);
  return baris ?? null;
}

/**
 * Setujui pembayaran: tandai approved lalu tambah masa premium sesuai paket.
 * UPDATE ber-guard status — persetujuan ganda tidak menggandakan premium.
 */
export async function setujuiPembayaran(
  db: Db,
  paymentId: string,
  adminId: string,
  now = new Date(),
): Promise<{ ok: boolean }> {
  const diperbarui = await db
    .update(payments)
    .set({ status: "approved", verifiedAt: now, verifiedBy: adminId })
    .where(and(eq(payments.id, paymentId), eq(payments.status, "pending")))
    .returning({
      userId: payments.userId,
      paket: payments.paket,
      amount: payments.amount,
    });

  if (diperbarui.length === 0) return { ok: false };

  const { userId, paket, amount } = diperbarui[0];
  const hari = paket in PAKET ? PAKET[paket as keyof typeof PAKET].hari : PAKET.tahunan.hari;
  await tambahMasaPremium(db, userId, hari, now);

  // Catat komisi afiliasi bila pengguna didaftarkan via link referral
  const [userRow] = await db
    .select({ referredByAffiliateId: users.referredByAffiliateId })
    .from(users)
    .where(eq(users.id, userId));

  if (userRow?.referredByAffiliateId) {
    const [aff] = await db
      .select({ rate: affiliates.rate })
      .from(affiliates)
      .where(eq(affiliates.id, userRow.referredByAffiliateId));
    if (aff) {
      const komisi = Math.round(amount * Number(aff.rate));
      await catatKomisi(db, userRow.referredByAffiliateId, komisi, paymentId);
    }
  }

  return { ok: true };
}

export async function tolakPembayaran(
  db: Db,
  paymentId: string,
  adminId: string,
  now = new Date(),
): Promise<{ ok: boolean }> {
  const diperbarui = await db
    .update(payments)
    .set({ status: "rejected", verifiedAt: now, verifiedBy: adminId })
    .where(and(eq(payments.id, paymentId), eq(payments.status, "pending")))
    .returning({ id: payments.id });
  return { ok: diperbarui.length > 0 };
}
