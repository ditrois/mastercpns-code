import { and, count, desc, eq, gte, ne, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { affiliateCommissions, affiliates, affiliateWithdrawals, users } from "@/db/schema";

export type Afiliasi = typeof affiliates.$inferSelect;
export type PenarikanAfiliasi = typeof affiliateWithdrawals.$inferSelect;

/** Ambil data afiliasi milik pengguna (null bila belum mendaftar). */
export async function getAfiliasi(
  db: Db,
  userId: string,
): Promise<Afiliasi | null> {
  const [baris] = await db
    .select()
    .from(affiliates)
    .where(eq(affiliates.userId, userId));
  return baris ?? null;
}

function generateKodeAfiliasi(affiliateId: string): string {
  return affiliateId.replace(/-/g, "").slice(0, 8).toUpperCase();
}

/** Pengguna bergabung program afiliasi — langsung disetujui tanpa perlu admin. */
export async function daftarSebagaiAfiliasi(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<Afiliasi> {
  const sudah = await getAfiliasi(db, userId);
  if (sudah) return sudah;
  const code = generateKodeAfiliasi(crypto.randomUUID());
  const [baris] = await db
    .insert(affiliates)
    .values({ userId, code, approvedAt: now })
    .returning();
  return baris;
}

/** Admin menyetujui afiliasi. */
export async function setujuiAfiliasi(
  db: Db,
  affiliateId: string,
  now = new Date(),
): Promise<void> {
  await db
    .update(affiliates)
    .set({ approvedAt: now })
    .where(eq(affiliates.id, affiliateId));
}

/** Catat komisi penjualan ke saldo afiliasi dan log per-transaksi. */
export async function catatKomisi(
  db: Db,
  affiliateId: string,
  amount: number,
  paymentId?: string,
): Promise<void> {
  await Promise.all([
    db
      .update(affiliates)
      .set({ totalEarned: sql`${affiliates.totalEarned} + ${amount}` })
      .where(eq(affiliates.id, affiliateId)),
    db.insert(affiliateCommissions).values({
      affiliateId,
      paymentId: paymentId ?? null,
      amount,
    }),
  ]);
}

/**
 * Ajukan penarikan komisi. Ditolak bila saldo (earned - withdrawn) kurang.
 * total_withdrawn langsung dinaikkan agar tidak bisa ditarik ganda.
 */
export async function ajukanPenarikan(
  db: Db,
  affiliateId: string,
  input: {
    amount: number;
    bankName: string;
    accountNumber: string;
    accountName: string;
  },
): Promise<{ ok: boolean; pesanError?: string }> {
  if (input.amount <= 0) {
    return { ok: false, pesanError: "Jumlah penarikan tidak valid" };
  }

  const diperbarui = await db
    .update(affiliates)
    .set({
      totalWithdrawn: sql`${affiliates.totalWithdrawn} + ${input.amount}`,
    })
    .where(
      sql`${affiliates.id} = ${affiliateId}
        AND ${affiliates.totalEarned} - ${affiliates.totalWithdrawn} >= ${input.amount}`,
    )
    .returning({ id: affiliates.id });

  if (diperbarui.length === 0) {
    return { ok: false, pesanError: "Saldo tidak cukup" };
  }

  await db.insert(affiliateWithdrawals).values({
    affiliateId,
    amount: input.amount,
    bankName: input.bankName,
    accountNumber: input.accountNumber,
    accountName: input.accountName,
  });
  return { ok: true };
}

export type SaldoAfiliasi = {
  totalEarned: number;
  totalWithdrawn: number;
  saldo: number;
};

export async function saldoAfiliasi(
  db: Db,
  userId: string,
): Promise<SaldoAfiliasi> {
  const a = await getAfiliasi(db, userId);
  const totalEarned = a?.totalEarned ?? 0;
  const totalWithdrawn = a?.totalWithdrawn ?? 0;
  return { totalEarned, totalWithdrawn, saldo: totalEarned - totalWithdrawn };
}

export type AfiliasiDenganNama = Afiliasi & {
  displayName: string;
  email: string;
  totalReferral: number;
};

/** Daftar semua afiliasi + nama pengguna + jumlah referral — untuk admin. */
export async function daftarAfiliasi(db: Db): Promise<AfiliasiDenganNama[]> {
  const referredUsers = db
    .select({
      affiliateId: users.referredByAffiliateId,
      total: count().as("total"),
    })
    .from(users)
    .where(sql`${users.referredByAffiliateId} IS NOT NULL`)
    .groupBy(users.referredByAffiliateId)
    .as("referred");

  const baris = await db
    .select({
      afiliasi: affiliates,
      displayName: users.displayName,
      email: users.email,
      totalReferral: sql<number>`COALESCE(${referredUsers.total}, 0)`,
    })
    .from(affiliates)
    .innerJoin(users, eq(users.id, affiliates.userId))
    .leftJoin(referredUsers, eq(referredUsers.affiliateId, affiliates.id))
    .orderBy(desc(affiliates.createdAt));
  return baris.map((b) => ({
    ...b.afiliasi,
    displayName: b.displayName,
    email: b.email,
    totalReferral: Number(b.totalReferral),
  }));
}

export type PenarikanDenganNama = PenarikanAfiliasi & {
  displayName: string;
};

/** Daftar semua permintaan penarikan — untuk admin. */
export async function daftarPenarikan(
  db: Db,
): Promise<PenarikanDenganNama[]> {
  const baris = await db
    .select({
      penarikan: affiliateWithdrawals,
      displayName: users.displayName,
    })
    .from(affiliateWithdrawals)
    .innerJoin(
      affiliates,
      eq(affiliates.id, affiliateWithdrawals.affiliateId),
    )
    .innerJoin(users, eq(users.id, affiliates.userId))
    .orderBy(desc(affiliateWithdrawals.createdAt));
  return baris.map((b) => ({ ...b.penarikan, displayName: b.displayName }));
}

export type KomisiPeriode = {
  hariIni: number;
  mingguIni: number;
};

/** Komisi yang diterima hari ini dan 7 hari terakhir berdasarkan log transaksi. */
export async function komisiPeriode(
  db: Db,
  affiliateId: string,
): Promise<KomisiPeriode> {
  const now = new Date();
  const startHariIni = new Date(now);
  startHariIni.setHours(0, 0, 0, 0);
  const startMingguIni = new Date(now);
  startMingguIni.setDate(now.getDate() - 6);
  startMingguIni.setHours(0, 0, 0, 0);

  const [rows] = await db
    .select({
      hariIni: sql<number>`COALESCE(SUM(CASE WHEN ${affiliateCommissions.createdAt} >= ${startHariIni.toISOString()} THEN ${affiliateCommissions.amount} ELSE 0 END), 0)`,
      mingguIni: sql<number>`COALESCE(SUM(CASE WHEN ${affiliateCommissions.createdAt} >= ${startMingguIni.toISOString()} THEN ${affiliateCommissions.amount} ELSE 0 END), 0)`,
    })
    .from(affiliateCommissions)
    .where(
      and(
        eq(affiliateCommissions.affiliateId, affiliateId),
        gte(affiliateCommissions.createdAt, startMingguIni),
      ),
    );

  return {
    hariIni: Number(rows?.hariIni ?? 0),
    mingguIni: Number(rows?.mingguIni ?? 0),
  };
}

/**
 * Ubah kode afiliasi — cek duplikat, update atomik.
 * Kode harus 4–10 karakter alfanumerik.
 */
export async function ubahKodeAfiliasi(
  db: Db,
  affiliateId: string,
  kodeBaru: string,
): Promise<{ ok: boolean; pesanError?: string }> {
  const kode = kodeBaru.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,10}$/.test(kode)) {
    return { ok: false, pesanError: "Kode harus 4–10 karakter huruf atau angka" };
  }
  const [existing] = await db
    .select({ id: affiliates.id })
    .from(affiliates)
    .where(and(eq(affiliates.code, kode), ne(affiliates.id, affiliateId)));
  if (existing) return { ok: false, pesanError: "Kode sudah dipakai afiliasi lain" };
  await db.update(affiliates).set({ code: kode }).where(eq(affiliates.id, affiliateId));
  return { ok: true };
}

/** Hitung jumlah pengguna yang mendaftar via kode afiliasi. */
export async function jumlahReferral(db: Db, affiliateId: string): Promise<number> {
  const [baris] = await db
    .select({ total: count() })
    .from(users)
    .where(eq(users.referredByAffiliateId, affiliateId));
  return baris?.total ?? 0;
}

/** Admin mengubah rate komisi afiliasi (desimal 0–1, mis. 0.25 = 25%). */
export async function ubahRateAfiliasi(
  db: Db,
  affiliateId: string,
  rate: number,
): Promise<{ ok: boolean; pesanError?: string }> {
  if (!Number.isFinite(rate) || rate < 0 || rate > 1) {
    return { ok: false, pesanError: "Rate harus antara 0% dan 100%" };
  }
  await db
    .update(affiliates)
    .set({ rate: rate.toFixed(4) })
    .where(eq(affiliates.id, affiliateId));
  return { ok: true };
}

/** Admin menandai penarikan sudah diproses. */
export async function prosesPenarikan(
  db: Db,
  withdrawalId: string,
  now = new Date(),
): Promise<void> {
  await db
    .update(affiliateWithdrawals)
    .set({ status: "processed", processedAt: now })
    .where(eq(affiliateWithdrawals.id, withdrawalId));
}
