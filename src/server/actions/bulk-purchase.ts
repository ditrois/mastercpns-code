"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { bulkOrders } from "@/db/schema";
import type { JenisPaket } from "@/lib/harga";
import { getCurrentUser } from "@/server/auth/current-user";
import { buatPesananBorongan, type ItemInput } from "@/server/services/bulk-purchase";

export type BoronganState = { error: string | null };

export async function buatPesananBoronganAction(
  _prev: BoronganState,
  formData: FormData,
): Promise<BoronganState> {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  // Field berpasangan: email[] dan paket[] dari baris form.
  const emails = formData.getAll("email").map(String);
  const pakets = formData.getAll("paket").map(String);
  const items: ItemInput[] = emails
    .map((email, i) => ({ recipientEmail: email, paket: (pakets[i] ?? "tahunan") as JenisPaket }))
    .filter((it) => it.recipientEmail.trim().length > 0);

  if (items.length === 0) return { error: "Tambahkan minimal satu email penerima" };

  const hasil = await buatPesananBorongan(getDb(), { id: user.id, email: user.email }, items);
  if (!hasil.ok) return { error: hasil.error };
  redirect(`/premium/borongan/bayar?order=${hasil.orderId}`);
}

export async function boronganSudahBayarAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  const orderId = String(formData.get("orderId"));
  // Hanya stamp order yang spesifik — jaga kepemilikan buyer + status pending.
  await getDb()
    .update(bulkOrders)
    .set({ submittedAt: new Date() })
    .where(
      and(
        eq(bulkOrders.id, orderId),
        eq(bulkOrders.buyerUserId, user.id),
        eq(bulkOrders.status, "pending"),
      ),
    );
  redirect(`/premium/borongan/terima-kasih?order=${orderId}`);
}
