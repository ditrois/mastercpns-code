"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/server/auth/current-user";
import {
  hapusPembayaran,
  hapusPengguna,
  jadikanAdmin,
  perbaruiSoal,
  skemaEditSoal,
  ubahKataSandiPengguna,
} from "@/server/services/admin";
import {
  setujuiPembayaran,
  tolakPembayaran,
} from "@/server/services/payments";
import {
  setujuiPesananBorongan,
  tolakPesananBorongan,
} from "@/server/services/bulk-purchase";
import { cabutPremium, tambahMasaPremium } from "@/server/services/premium";

async function wajibAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Hanya admin yang boleh melakukan ini");
  }
  return user;
}

export async function setujuiPembayaranAction(formData: FormData) {
  const admin = await wajibAdmin();
  const id = z.uuid().parse(formData.get("paymentId"));
  await setujuiPembayaran(getDb(), id, admin.id);
  revalidatePath("/admin/pembayaran");
}

export async function hapusPembayaranAction(formData: FormData) {
  await wajibAdmin();
  const id = z.uuid().parse(formData.get("paymentId"));
  await hapusPembayaran(getDb(), id);
  revalidatePath("/admin/pembayaran");
}

export async function tolakPembayaranAction(formData: FormData) {
  const admin = await wajibAdmin();
  const id = z.uuid().parse(formData.get("paymentId"));
  await tolakPembayaran(getDb(), id, admin.id);
  revalidatePath("/admin/pembayaran");
}

export async function setujuiBoronganAction(formData: FormData) {
  const admin = await wajibAdmin();
  const id = z.uuid().parse(formData.get("id"));
  await setujuiPesananBorongan(getDb(), id, admin.id);
  revalidatePath("/admin/borongan");
}

export async function tolakBoronganAction(formData: FormData) {
  const admin = await wajibAdmin();
  const id = z.uuid().parse(formData.get("id"));
  await tolakPesananBorongan(getDb(), id, admin.id);
  revalidatePath("/admin/borongan");
}

export async function beriPremiumAction(formData: FormData) {
  await wajibAdmin();
  const userId = z.uuid().parse(formData.get("userId"));
  const hari = z.coerce.number().int().min(1).max(3650).parse(
    formData.get("hari") ?? 30,
  );
  await tambahMasaPremium(getDb(), userId, hari);
  revalidatePath("/admin/pengguna");
}

export async function cabutPremiumAction(formData: FormData) {
  await wajibAdmin();
  const userId = z.uuid().parse(formData.get("userId"));
  await cabutPremium(getDb(), userId);
  revalidatePath("/admin/pengguna");
}

export async function jadikanAdminAction(formData: FormData) {
  await wajibAdmin();
  const userId = z.uuid().parse(formData.get("userId"));
  await jadikanAdmin(getDb(), userId);
  revalidatePath("/admin/pengguna");
}

export type HasilUbahSandi = { ok: boolean; error: string | null } | null;

export async function ubahKataSandiPenggunaAction(
  _state: HasilUbahSandi,
  formData: FormData,
): Promise<HasilUbahSandi> {
  await wajibAdmin();
  const userId = z.uuid().parse(formData.get("userId"));
  const sandi = z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .safeParse(formData.get("kataSandi"));
  if (!sandi.success) {
    return { ok: false, error: sandi.error.issues[0].message };
  }
  await ubahKataSandiPengguna(getDb(), userId, sandi.data);
  return { ok: true, error: null };
}

export async function hapusPenggunaAction(formData: FormData) {
  const admin = await wajibAdmin();
  const userId = z.uuid().parse(formData.get("userId"));
  if (userId === admin.id) throw new Error("Tidak bisa menghapus akun sendiri");
  const db = getDb();
  const [target] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId));
  if (target?.role === "admin") throw new Error("Tidak bisa menghapus akun admin lain");
  await hapusPengguna(db, userId);
  revalidatePath("/admin/pengguna");
}

export type HasilEditSoal = { ok: boolean; error: string | null };

export async function perbaruiSoalAction(
  _state: HasilEditSoal,
  formData: FormData,
): Promise<HasilEditSoal> {
  await wajibAdmin();

  const category = formData.get("category") as "TWK" | "TIU" | "TKP";
  const mcq = category !== "TKP";
  const kunci = formData.get("kunci"); // id opsi benar (MCQ)

  const options = [0, 1, 2, 3, 4].map((i) => ({
    id: String(formData.get(`opsi-${i}-id`) ?? ""),
    content: String(formData.get(`opsi-${i}-content`) ?? ""),
    isCorrect: mcq ? formData.get(`opsi-${i}-id`) === kunci : null,
    weight: mcq ? null : Number(formData.get(`opsi-${i}-weight`) ?? 0),
  }));

  const hasil = skemaEditSoal.safeParse({
    questionId: formData.get("questionId"),
    category,
    prompt: formData.get("prompt"),
    explanation: formData.get("explanation"),
    options,
  });
  if (!hasil.success) {
    return { ok: false, error: hasil.error.issues[0].message };
  }

  await perbaruiSoal(getDb(), hasil.data);
  revalidatePath("/admin/soal");
  return { ok: true, error: null };
}
