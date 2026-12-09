"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import {
  ajukanPenarikan,
  daftarSebagaiAfiliasi,
  getAfiliasi,
  prosesPenarikan,
  setujuiAfiliasi,
  ubahKodeAfiliasi,
  ubahRateAfiliasi,
} from "@/server/services/affiliate";

async function wajibAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Hanya admin yang boleh melakukan ini");
  }
  return user;
}

export async function daftarAfiliasiAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  await daftarSebagaiAfiliasi(getDb(), user.id);
  redirect("/afiliasi");
}

export type HasilUbahRate = { ok: boolean; error: string | null } | null;

/** Admin mengubah rate komisi (persen) seorang afiliasi. */
export async function ubahRateAfiliasiAction(
  _state: HasilUbahRate,
  formData: FormData,
): Promise<HasilUbahRate> {
  await wajibAdmin();
  const affiliateId = z.uuid().parse(formData.get("affiliateId"));
  const persen = z.coerce
    .number()
    .min(0, "Rate minimal 0%")
    .max(100, "Rate maksimal 100%")
    .safeParse(formData.get("ratePersen"));
  if (!persen.success) {
    return { ok: false, error: persen.error.issues[0].message };
  }
  const hasil = await ubahRateAfiliasi(getDb(), affiliateId, persen.data / 100);
  if (!hasil.ok) {
    return { ok: false, error: hasil.pesanError ?? "Gagal mengubah rate" };
  }
  revalidatePath("/admin/afiliasi");
  return { ok: true, error: null };
}

export type HasilPenarikan = { error: string | null };

export async function ajukanPenarikanAction(
  _state: HasilPenarikan,
  formData: FormData,
): Promise<HasilPenarikan> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const hasil = z
    .object({
      amount: z.coerce.number().int().min(1),
      bankName: z.string().trim().min(1, "Nama bank wajib diisi"),
      accountNumber: z.string().trim().min(1, "Nomor rekening wajib diisi"),
      accountName: z.string().trim().min(1, "Nama pemilik rekening wajib diisi"),
    })
    .safeParse({
      amount: formData.get("amount"),
      bankName: formData.get("bankName"),
      accountNumber: formData.get("accountNumber"),
      accountName: formData.get("accountName"),
    });
  if (!hasil.success) {
    return { error: hasil.error.issues[0].message };
  }

  const db = getDb();
  const afiliasi = await getAfiliasi(db, user.id);
  if (!afiliasi?.approvedAt) {
    return { error: "Kamu belum menjadi afiliasi yang disetujui" };
  }

  const penarikan = await ajukanPenarikan(db, afiliasi.id, hasil.data);
  if (!penarikan.ok) {
    return { error: penarikan.pesanError ?? "Penarikan gagal" };
  }
  redirect("/afiliasi");
}

export type HasilUbahKode = { error: string | null; success: boolean } | null;

export async function ubahKodeAfiliasiAction(
  _state: HasilUbahKode,
  formData: FormData,
): Promise<HasilUbahKode> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  const db = getDb();
  const afiliasi = await getAfiliasi(db, user.id);
  if (!afiliasi) return { error: "Kamu belum menjadi afiliasi", success: false };
  const kode = String(formData.get("kode") ?? "").trim();
  const hasil = await ubahKodeAfiliasi(db, afiliasi.id, kode);
  if (!hasil.ok) return { error: hasil.pesanError ?? "Gagal mengubah kode", success: false };
  revalidatePath("/afiliasi");
  return { error: null, success: true };
}

export async function setujuiAfiliasiAction(formData: FormData) {
  await wajibAdmin();
  const id = z.uuid().parse(formData.get("affiliateId"));
  await setujuiAfiliasi(getDb(), id);
  revalidatePath("/admin/afiliasi");
}

export async function prosesPenarikanAction(formData: FormData) {
  await wajibAdmin();
  const id = z.uuid().parse(formData.get("withdrawalId"));
  await prosesPenarikan(getDb(), id);
  revalidatePath("/admin/afiliasi");
}
