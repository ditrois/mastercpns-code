"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { payments } from "@/db/schema";
import { getCurrentUser } from "@/server/auth/current-user";
import { buatPembayaran } from "@/server/services/payments";

export async function sayaSudahBayarAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const db = getDb();
  // Tandai submittedAt agar /bayar bisa redirect ke /terima-kasih jika user kembali
  await db
    .update(payments)
    .set({ submittedAt: new Date() })
    .where(
      and(eq(payments.userId, user.id), eq(payments.status, "pending")),
    );
  redirect("/premium/terima-kasih");
}

export async function batalkanPembayaranAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const db = getDb();
  await db
    .update(payments)
    .set({ status: "rejected" })
    .where(
      and(eq(payments.userId, user.id), eq(payments.status, "pending")),
    );
  redirect("/premium");
}
