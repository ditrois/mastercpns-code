"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/server/auth/current-user";

export type LengkapiState = { error: string | null };

const skema = z.object({
  // Aturan sama dengan form daftar lama (nama panggilan).
  displayName: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(50, "Nama maksimal 50 karakter"),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp minimal 8 digit")
    .max(20, "Nomor WhatsApp terlalu panjang")
    .regex(/^[0-9+\-\s()]+$/, "Nomor WhatsApp hanya boleh mengandung angka"),
});

export async function lengkapiDataAction(
  _state: LengkapiState,
  formData: FormData,
): Promise<LengkapiState> {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  const hasil = skema.safeParse({
    displayName: formData.get("displayName"),
    whatsappNumber: formData.get("whatsappNumber"),
  });
  if (!hasil.success) return { error: hasil.error.issues[0].message };
  await getDb()
    .update(users)
    .set({
      displayName: hasil.data.displayName,
      whatsappNumber: hasil.data.whatsappNumber,
    })
    .where(eq(users.id, user.id));
  redirect("/belajar");
}
