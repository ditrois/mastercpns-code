"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import {
  buatLisensiGrup,
  hapusLisensiGrup,
  tebusLisensiGrup,
} from "@/server/services/group-license";

export type HasilTebusKode = { error: string | null };

export async function tebusKodeGrupAction(
  _state: HasilTebusKode,
  formData: FormData,
): Promise<HasilTebusKode> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!code) return { error: "Kode tidak boleh kosong" };

  const hasil = await tebusLisensiGrup(getDb(), user.id, code, new Date());
  if (!hasil.ok) {
    return { error: hasil.pesanError ?? "Kode tidak valid" };
  }
  redirect("/premium");
}

export async function hapusLisensiGrupAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Hanya admin yang boleh melakukan ini");
  }
  const id = z.uuid().parse(formData.get("id"));
  const hasil = await hapusLisensiGrup(getDb(), id);
  if (!hasil.ok) throw new Error(hasil.pesanError);
  revalidatePath("/admin/lisensi-grup");
}

export async function buatLisensiGrupAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    throw new Error("Hanya admin yang boleh melakukan ini");
  }

  const data = z
    .object({
      code: z.string().trim().min(1).transform((s) => s.toUpperCase()),
      slots: z.coerce.number().int().min(1).max(10000),
      validDays: z.coerce.number().int().min(1).max(3650),
      notes: z.string().trim().optional(),
    })
    .parse({
      code: formData.get("code"),
      slots: formData.get("slots"),
      validDays: formData.get("validDays"),
      notes: formData.get("notes") ?? undefined,
    });

  await buatLisensiGrup(getDb(), {
    code: data.code,
    slots: data.slots,
    validDays: data.validDays,
    notes: data.notes || undefined,
    createdBy: user.id,
  });
  revalidatePath("/admin/lisensi-grup");
}
