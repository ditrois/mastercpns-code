"use server";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import { hapusLangganan, tambahLangganan } from "@/server/services/push";

export async function subscribeAction(sub: {
  endpoint: string;
  p256dh: string;
  auth: string;
}): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  await tambahLangganan(getDb(), user.id, sub);
}

export async function unsubscribeAction(endpoint: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  await hapusLangganan(getDb(), user.id, endpoint);
}
