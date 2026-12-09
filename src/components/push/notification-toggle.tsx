"use client";
import { useEffect, useRef, useState } from "react";
import { urlBase64ToUint8Array } from "@/lib/push";
import { jalankanToggle } from "@/lib/toggle-langganan";
import { subscribeAction, unsubscribeAction } from "@/server/actions/push";

function isPushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

function swReady(timeoutMs = 8000): Promise<ServiceWorkerRegistration> {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Service worker timeout")), timeoutMs),
    ),
  ]);
}

/** Aktifkan langganan. Kembalikan true bila berhasil berlangganan,
 *  false bila pengguna menolak izin notifikasi. */
async function doSubscribe(
  setPermission: (v: NotificationPermission) => void,
): Promise<boolean> {
  const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapid) {
    throw new Error(
      "Notifikasi belum dikonfigurasi (VAPID key kosong). Hubungi admin.",
    );
  }

  // Minta izin dulu bila belum diberikan
  const izin = await Notification.requestPermission();
  setPermission(izin);
  if (izin !== "granted") return false;

  const reg = await swReady();
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    // Chrome butuh Uint8Array, bukan string base64 mentah
    applicationServerKey: urlBase64ToUint8Array(vapid),
  });
  const json = sub.toJSON();
  await subscribeAction({
    endpoint: sub.endpoint,
    p256dh: json.keys!.p256dh,
    auth: json.keys!.auth,
  });
  return true;
}

export function NotificationToggle() {
  const supported = isPushSupported();
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : "default",
  );
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checked = useRef(false);
  // Cegah aksi tumpang tindih tanpa menonaktifkan tombol (biar tetap responsif).
  const berjalan = useRef(false);

  useEffect(() => {
    if (!supported || checked.current) return;
    checked.current = true;

    const perm = Notification.permission;
    setPermission(perm);
    if (perm === "granted") {
      swReady()
        .then((reg) => reg.pushManager.getSubscription())
        .then((s) => setSubscribed(!!s))
        .catch(() => {});
    }
  }, [supported]);

  if (!supported) return null;

  if (permission === "denied") {
    return (
      <div className="rounded-2xl border-2 border-duo-gray p-4">
        <p className="font-black">Pengingat Belajar</p>
        <p className="mt-1 text-sm text-duo-muted">
          Notifikasi diblokir — aktifkan di pengaturan browser.
        </p>
      </div>
    );
  }

  async function toggle() {
    if (berjalan.current) return;
    berjalan.current = true;
    setError(null);
    try {
      await jalankanToggle({
        subscribed,
        setOptimistik: setSubscribed,
        aktifkan: () => doSubscribe(setPermission),
        matikan: async () => {
          const reg = await swReady();
          const sub = await reg.pushManager.getSubscription();
          if (sub) {
            await unsubscribeAction(sub.endpoint);
            await sub.unsubscribe();
          }
        },
        onError: (e) => {
          setPermission(Notification.permission);
          setError(
            e instanceof Error ? e.message : "Gagal mengaktifkan notifikasi.",
          );
        },
      });
    } finally {
      berjalan.current = false;
    }
  }

  return (
    <div className="rounded-2xl border-2 border-duo-gray p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-black">Pengingat Belajar</p>
          <p className="text-sm text-duo-muted">Notifikasi harian jika belum belajar</p>
        </div>
        <button
          onClick={toggle}
          aria-label={subscribed ? "Matikan notifikasi" : "Aktifkan notifikasi"}
          aria-pressed={subscribed}
          className={`relative h-7 w-12 rounded-full transition-colors ${
            subscribed ? "bg-duo-green" : "bg-duo-gray"
          }`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
              subscribed ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm font-bold text-duo-red" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
