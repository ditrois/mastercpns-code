import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db";
import { pushDevices } from "@/db/schema";
import type { PushPayload } from "./push";

const EXPO_API = "https://exp.host/--/api/v2/push/send";

/** Token Expo: ExponentPushToken[...] atau ExpoPushToken[...] */
export function tokenExpoValid(token: string): boolean {
  return /^Expo(nent)?PushToken\[[A-Za-z0-9._-]+\]$/.test(token);
}

export async function daftarkanPerangkat(
  db: Db,
  userId: string,
  expoToken: string,
  platform: "ios" | "android",
): Promise<void> {
  // Token bisa berpindah pemilik saat perangkat dipakai akun lain —
  // upsert pada expo_token, bukan onConflictDoNothing.
  await db
    .insert(pushDevices)
    .values({ userId, expoToken, platform })
    .onConflictDoUpdate({
      target: pushDevices.expoToken,
      set: { userId, platform, lastSeenAt: new Date() },
    });
}

export async function hapusPerangkat(
  db: Db,
  userId: string,
  expoToken: string,
): Promise<void> {
  await db
    .delete(pushDevices)
    .where(
      and(eq(pushDevices.userId, userId), eq(pushDevices.expoToken, expoToken)),
    );
}

type TiketExpo = { status: "ok" | "error"; details?: { error?: string } };

/**
 * Kirim ke semua perangkat Expo milik pengguna. Token yang dilaporkan
 * DeviceNotRegistered dihapus — cerminan dari cara jalur web-push memangkas
 * langganan mati. Mengembalikan jumlah pesan yang diterima Expo.
 */
export async function kirimExpoKeUser(
  db: Db,
  userId: string,
  payload: PushPayload,
): Promise<number> {
  const perangkat = await db
    .select({ expoToken: pushDevices.expoToken })
    .from(pushDevices)
    .where(eq(pushDevices.userId, userId));
  if (perangkat.length === 0) return 0;

  const pesan = perangkat.map((p) => ({
    to: p.expoToken,
    title: payload.title,
    body: payload.body,
    data: payload.url ? { url: payload.url } : {},
  }));

  let tiket: TiketExpo[] = [];
  try {
    const res = await fetch(EXPO_API, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(pesan),
    });
    if (!res.ok) return 0;
    tiket = ((await res.json()) as { data?: TiketExpo[] }).data ?? [];
  } catch {
    // Expo tidak tersedia — jangan gagalkan pemanggil (cron pengingat harian)
    return 0;
  }

  const mati = perangkat
    .filter((_, i) => tiket[i]?.details?.error === "DeviceNotRegistered")
    .map((p) => p.expoToken);
  if (mati.length > 0) {
    await db.delete(pushDevices).where(inArray(pushDevices.expoToken, mati));
  }

  return tiket.filter((t) => t.status === "ok").length;
}
