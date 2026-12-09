"use client";
import { useEffect } from "react";
import { subscribeAction } from "@/server/actions/push";

const FLAG = "notif-permission-asked";

function isPushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function NotificationOnboarder() {
  useEffect(() => {
    if (!isPushSupported()) return;
    if (localStorage.getItem(FLAG)) return;
    if (Notification.permission !== "default") {
      // Already decided — mark as done and possibly subscribe if granted
      localStorage.setItem(FLAG, "1");
      if (Notification.permission === "granted") subscribeIfNeeded();
      return;
    }

    // Short delay so the page finishes rendering before the native prompt appears
    const t = setTimeout(async () => {
      localStorage.setItem(FLAG, "1");
      const permission = await Notification.requestPermission();
      if (permission === "granted") subscribeIfNeeded();
    }, 1500);

    return () => clearTimeout(t);
  }, []);

  return null;
}

async function subscribeIfNeeded() {
  try {
    const reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("SW timeout")), 8000),
      ),
    ]);
    const existing = await reg.pushManager.getSubscription();
    if (existing) return;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
    });
    const json = sub.toJSON();
    await subscribeAction({
      endpoint: sub.endpoint,
      p256dh: json.keys!.p256dh,
      auth: json.keys!.auth,
    });
  } catch {
    // Silent fail — user can still toggle from profil page
  }
}
