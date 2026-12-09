import webpush from "web-push";
import { and, eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { pushDevices, pushSubscriptions, xpEvents } from "@/db/schema";
import { hariIniWib } from "@/lib/wib";
import { kirimExpoKeUser } from "./push-expo";

function getVapidConfig() {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return null;
  return { pub, priv };
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
};

/** Simpan langganan push baru; tidak-op bila endpoint sudah ada. */
export async function tambahLangganan(
  db: Db,
  userId: string,
  sub: { endpoint: string; p256dh: string; auth: string },
): Promise<void> {
  await db
    .insert(pushSubscriptions)
    .values({ userId, ...sub })
    .onConflictDoNothing();
}

/** Hapus langganan berdasarkan endpoint (user keluar atau unsubscribe). */
export async function hapusLangganan(
  db: Db,
  userId: string,
  endpoint: string,
): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, endpoint),
      ),
    );
}

/** Hapus semua langganan milik pengguna. */
export async function hapusSemuaLangganan(
  db: Db,
  userId: string,
): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));
}

/** Ambil semua langganan aktif milik pengguna. */
export async function getLanggananUser(
  db: Db,
  userId: string,
): Promise<{ endpoint: string; p256dh: string; auth: string }[]> {
  return db
    .select({
      endpoint: pushSubscriptions.endpoint,
      p256dh: pushSubscriptions.p256dh,
      auth: pushSubscriptions.auth,
    })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));
}

/** Kirim satu push ke satu endpoint; hapus bila expired/invalid. */
async function kirimSatu(
  db: Db,
  sub: { endpoint: string; p256dh: string; auth: string },
  payload: PushPayload,
): Promise<void> {
  const vapid = getVapidConfig();
  if (!vapid) return; // no VAPID keys configured — silently skip

  webpush.setVapidDetails(
    "mailto:admin@mastercpns.com",
    vapid.pub,
    vapid.priv,
  );

  try {
    await webpush.sendNotification(
      {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth },
      },
      JSON.stringify(payload),
    );
  } catch (err: unknown) {
    const status = (err as { statusCode?: number }).statusCode;
    // 404 / 410 = endpoint gone — remove it
    if (status === 404 || status === 410) {
      await db
        .delete(pushSubscriptions)
        .where(eq(pushSubscriptions.endpoint, sub.endpoint));
    }
  }
}

/**
 * Kirim push ke semua kanal pengguna: langganan Web Push (browser) DAN
 * perangkat Expo (seluler). Kegagalan satu kanal tidak boleh menggagalkan
 * kanal lain — pengingat harian memanggil ini untuk banyak pengguna.
 */
export async function kirimPushKeUser(
  db: Db,
  userId: string,
  payload: PushPayload,
): Promise<void> {
  const subs = await getLanggananUser(db, userId);
  await Promise.all(subs.map((s) => kirimSatu(db, s, payload)));

  try {
    await kirimExpoKeUser(db, userId, payload);
  } catch {
    /* diabaikan — jalur web-push sudah dijalankan */
  }
}

/**
 * Pengingat harian: kirim ke pengguna yang belum belajar hari ini (WIB).
 * Dipanggil oleh cron job — aman dijalankan berkali-kali (idempoten).
 */
export async function kirimReminderHarian(
  db: Db,
  now = new Date(),
): Promise<{ dikirim: number }> {
  const hariIni = hariIniWib(now);
  const besok = new Date(hariIni.getTime() + 24 * 60 * 60 * 1000);

  // Pengguna dengan kanal push mana pun (browser ATAU perangkat seluler)
  // yang belum punya xp hari ini. UNION penting: pengguna khusus seluler
  // tidak punya baris di push_subscriptions dan akan terlewat tanpa ini.
  const belumBelajar = await db.execute<{ userId: string }>(sql`
    SELECT DISTINCT "user_id" AS "userId" FROM (
      SELECT ${pushSubscriptions.userId} AS "user_id" FROM ${pushSubscriptions}
      UNION
      SELECT ${pushDevices.userId} AS "user_id" FROM ${pushDevices}
    ) AS kanal
    WHERE "user_id" NOT IN (
      SELECT DISTINCT ${xpEvents.userId}
      FROM ${xpEvents}
      WHERE ${xpEvents.createdAt} >= ${hariIni.toISOString()}::timestamptz
        AND ${xpEvents.createdAt} < ${besok.toISOString()}::timestamptz
    )
  `);

  const payload: PushPayload = {
    title: "MasterCPNS — Jangan putus runtunmu! 🔥",
    body: "Kamu belum belajar hari ini. Luangkan 5 menit untuk latihan SKD sekarang.",
    url: "/belajar",
  };

  await Promise.all(
    belumBelajar.map(({ userId }) => kirimPushKeUser(db, userId, payload)),
  );

  return { dikirim: belumBelajar.length };
}
