import { asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db";
import {
  payments,
  questionOptions,
  questions,
  tryoutAttempts,
  users,
} from "@/db/schema";
import type { KategoriSkd } from "@/lib/constants";
import { hashPassword } from "@/server/auth/password";

// ---------- Ringkasan ----------

export type StatistikAdmin = {
  totalPengguna: number;
  premiumAktif: number;
  pembayaranPending: number;
  pendapatan: number;
  soalPerKategori: Record<KategoriSkd, number>;
  penggunaBaru7Hari: number;
  totalTryout: number;
  tryoutLulus: number;
  aktif24Jam: number;
  aktif7Hari: number;
  aktif30Hari: number;
};

export async function statistikAdmin(
  db: Db,
  now = new Date(),
): Promise<StatistikAdmin> {
  const nowSql = sql`${now.toISOString()}::timestamptz`;
  const tujuhHariLalu = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const tujuhHariLaluSql = sql`${tujuhHariLalu.toISOString()}::timestamptz`;

  const duaPuluhEmpatJamLalu = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const tigaPuluhHariLalu = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const duaPuluhEmpatJamLaluSql = sql`${duaPuluhEmpatJamLalu.toISOString()}::timestamptz`;
  const tigaPuluhHariLaluSql = sql`${tigaPuluhHariLalu.toISOString()}::timestamptz`;

  const [[pengguna], [bayar], perKategori, [tryout]] = await Promise.all([
    db.execute<{ total: number; premium: number; baru7hari: number; aktif24jam: number; aktif7hari: number; aktif30hari: number }>(sql`
      SELECT count(*)::int AS total,
             count(*) FILTER (WHERE premium_until > ${nowSql})::int AS premium,
             count(*) FILTER (WHERE created_at > ${tujuhHariLaluSql})::int AS baru7hari,
             count(*) FILTER (WHERE last_seen_at > ${duaPuluhEmpatJamLaluSql})::int AS aktif24jam,
             count(*) FILTER (WHERE last_seen_at > ${tujuhHariLaluSql})::int AS aktif7hari,
             count(*) FILTER (WHERE last_seen_at > ${tigaPuluhHariLaluSql})::int AS aktif30hari
      FROM users
    `),
    db.execute<{ pending: number; pendapatan: number }>(sql`
      SELECT count(*) FILTER (WHERE status = 'pending')::int AS pending,
             COALESCE(SUM(amount) FILTER (WHERE status = 'approved'), 0)::int AS pendapatan
      FROM payments
    `),
    db
      .select({ category: questions.category, n: sql<number>`count(*)::int` })
      .from(questions)
      .groupBy(questions.category),
    db.execute<{ total: number; lulus: number }>(sql`
      SELECT count(*)::int AS total,
             count(*) FILTER (WHERE passed = true)::int AS lulus
      FROM tryout_attempts
      WHERE submitted_at IS NOT NULL
    `),
  ]);

  const soalPerKategori = { TWK: 0, TIU: 0, TKP: 0 };
  for (const b of perKategori) soalPerKategori[b.category] = b.n;

  return {
    totalPengguna: pengguna.total,
    premiumAktif: pengguna.premium,
    pembayaranPending: bayar.pending,
    pendapatan: bayar.pendapatan,
    soalPerKategori,
    penggunaBaru7Hari: pengguna.baru7hari,
    totalTryout: tryout.total,
    tryoutLulus: tryout.lulus,
    aktif24Jam: pengguna.aktif24jam,
    aktif7Hari: pengguna.aktif7hari,
    aktif30Hari: pengguna.aktif30hari,
  };
}

// ---------- Pembayaran ----------

export async function daftarPembayaran(db: Db) {
  const baris = await db
    .select({
      id: payments.id,
      paket: payments.paket,
      amount: payments.amount,
      kodeUnik: payments.kodeUnik,
      status: payments.status,
      createdAt: payments.createdAt,
      verifiedAt: payments.verifiedAt,
      email: users.email,
      displayName: users.displayName,
    })
    .from(payments)
    .innerJoin(users, eq(payments.userId, users.id))
    .orderBy(desc(payments.createdAt))
    .limit(100);

  return {
    pending: baris.filter((b) => b.status === "pending"),
    riwayat: baris.filter((b) => b.status !== "pending").slice(0, 20),
  };
}

/**
 * Hapus satu baris pembayaran secara permanen.
 * Komisi afiliasi terkait tetap ada (payment_id di-set null via FK), premium
 * yang sudah diberikan tidak dicabut — ini hanya menghapus catatan pembayaran.
 */
export async function hapusPembayaran(db: Db, paymentId: string) {
  await db.delete(payments).where(eq(payments.id, paymentId));
}

// ---------- Pengguna ----------

export const PENGGUNA_PER_HALAMAN = 20;

export async function cariPengguna(
  db: Db,
  kueri: string | undefined,
  halaman = 1,
  now = new Date(),
) {
  const q = kueri?.trim();
  const kondisi = q
    ? or(ilike(users.email, `%${q}%`), ilike(users.displayName, `%${q}%`))
    : undefined;
  const hal = Math.max(1, Math.floor(halaman) || 1);
  const offset = (hal - 1) * PENGGUNA_PER_HALAMAN;

  const [baris, [agg]] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        whatsappNumber: users.whatsappNumber,
        role: users.role,
        premiumUntil: users.premiumUntil,
        createdAt: users.createdAt,
        lastSeenAt: users.lastSeenAt,
      })
      .from(users)
      .where(kondisi)
      .orderBy(desc(users.createdAt))
      .limit(PENGGUNA_PER_HALAMAN)
      .offset(offset),
    db.select({ total: count() }).from(users).where(kondisi),
  ]);

  const total = agg?.total ?? 0;
  return {
    pengguna: baris.map((b) => ({
      ...b,
      premiumAktif:
        b.premiumUntil !== null && b.premiumUntil.getTime() > now.getTime(),
    })),
    total,
    halaman: hal,
    totalHalaman: Math.max(1, Math.ceil(total / PENGGUNA_PER_HALAMAN)),
  };
}

export async function jadikanAdmin(db: Db, userId: string) {
  await db.update(users).set({ role: "admin" }).where(eq(users.id, userId));
}

/** Admin mengganti kata sandi pengguna (mis. membantu yang lupa sandi). */
export async function ubahKataSandiPengguna(
  db: Db,
  userId: string,
  kataSandiBaru: string,
) {
  const passwordHash = await hashPassword(kataSandiBaru);
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

export async function hapusPengguna(db: Db, userId: string) {
  await db.delete(users).where(eq(users.id, userId));
}

export type PenggunaPremiumInfo = {
  id: string;
  email: string;
  displayName: string;
  whatsappNumber: string | null;
  premiumUntil: Date;
};

/** Pengguna premium yang akan berakhir dalam `hariKedepan` hari. */
export async function premiumAkanBerakhir(
  db: Db,
  hariKedepan = 7,
  now = new Date(),
): Promise<PenggunaPremiumInfo[]> {
  const batas = new Date(now.getTime() + hariKedepan * 24 * 60 * 60 * 1000);
  return db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      whatsappNumber: users.whatsappNumber,
      premiumUntil: users.premiumUntil,
    })
    .from(users)
    .where(
      sql`premium_until > ${now.toISOString()}::timestamptz AND premium_until <= ${batas.toISOString()}::timestamptz`,
    )
    .orderBy(asc(users.premiumUntil)) as Promise<PenggunaPremiumInfo[]>;
}

/** Pengguna yang pernah premium tapi sudah kedaluwarsa. */
export async function premiumSudahBerakhir(
  db: Db,
  now = new Date(),
): Promise<PenggunaPremiumInfo[]> {
  return db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      whatsappNumber: users.whatsappNumber,
      premiumUntil: users.premiumUntil,
    })
    .from(users)
    .where(
      sql`premium_until IS NOT NULL AND premium_until <= ${now.toISOString()}::timestamptz`,
    )
    .orderBy(desc(users.premiumUntil))
    .limit(100) as Promise<PenggunaPremiumInfo[]>;
}

// ---------- Soal ----------

export const SOAL_PER_HALAMAN = 30;

export async function daftarSoal(
  db: Db,
  kategori: KategoriSkd,
  kueri?: string,
  halaman = 1,
) {
  const q = kueri?.trim();
  const kondisi = q
    ? sql`${questions.category} = ${kategori} AND (${ilike(questions.prompt, `%${q}%`)} OR ${ilike(questions.code, `%${q}%`)})`
    : eq(questions.category, kategori);
  const hal = Math.max(1, Math.floor(halaman) || 1);
  const offset = (hal - 1) * SOAL_PER_HALAMAN;

  const [soal, [agg]] = await Promise.all([
    db
      .select({
        id: questions.id,
        code: questions.code,
        topic: questions.topic,
        prompt: questions.prompt,
      })
      .from(questions)
      .where(kondisi)
      .orderBy(asc(questions.code))
      .limit(SOAL_PER_HALAMAN)
      .offset(offset),
    db.select({ total: count() }).from(questions).where(kondisi),
  ]);

  const total = agg?.total ?? 0;
  return {
    soal,
    total,
    halaman: hal,
    totalHalaman: Math.max(1, Math.ceil(total / SOAL_PER_HALAMAN)),
  };
}

export async function getSoalLengkap(db: Db, questionId: string) {
  const [soal] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId));
  if (!soal) return null;
  const options = await db
    .select()
    .from(questionOptions)
    .where(eq(questionOptions.questionId, questionId))
    .orderBy(asc(questionOptions.label));
  return { ...soal, options };
}

const skemaOpsiEdit = z.object({
  id: z.uuid(),
  content: z.string().trim().min(1, "Isi opsi tidak boleh kosong"),
  isCorrect: z.boolean().nullable(),
  weight: z.number().int().min(1).max(5).nullable(),
});

export const skemaEditSoal = z
  .object({
    questionId: z.uuid(),
    category: z.enum(["TWK", "TIU", "TKP"]),
    prompt: z.string().trim().min(10, "Soal minimal 10 karakter"),
    explanation: z.string().trim().min(10, "Pembahasan minimal 10 karakter"),
    options: z.array(skemaOpsiEdit).length(5),
  })
  .superRefine((soal, ctx) => {
    if (soal.category === "TKP") {
      const bobot = soal.options
        .map((o) => o.weight)
        .filter((w): w is number => w !== null)
        .sort();
      if (bobot.join(",") !== "1,2,3,4,5") {
        ctx.addIssue({
          code: "custom",
          message: "Bobot TKP harus permutasi lengkap 1–5",
        });
      }
    } else {
      const benar = soal.options.filter((o) => o.isCorrect === true).length;
      if (benar !== 1) {
        ctx.addIssue({
          code: "custom",
          message: `Soal MCQ harus punya tepat 1 jawaban benar (ditemukan ${benar})`,
        });
      }
    }
  });

export type EditSoal = z.infer<typeof skemaEditSoal>;

/** Perbarui soal + opsinya. Validasi skemaEditSoal wajib lolos dulu. */
export async function perbaruiSoal(db: Db, edit: EditSoal) {
  await db
    .update(questions)
    .set({ prompt: edit.prompt, explanation: edit.explanation })
    .where(eq(questions.id, edit.questionId));

  for (const opsi of edit.options) {
    await db
      .update(questionOptions)
      .set({
        content: opsi.content,
        isCorrect: opsi.isCorrect,
        weight: opsi.weight,
      })
      .where(eq(questionOptions.id, opsi.id));
  }
}
