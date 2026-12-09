"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const STORAGE_KEY = "pwa-install-dismissed";

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari sets this when running as home-screen app
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function isIosSafari() {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) && /webkit/i.test(ua) && !/crios|fxios/i.test(ua);
}

function isDismissed() {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem(STORAGE_KEY);
}

function dismiss() {
  localStorage.setItem(STORAGE_KEY, "1");
}

export function InstallPrompt() {
  const pathname = usePathname();
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [platform, setPlatform] = useState<"android" | "ios" | null>(null);

  useEffect(() => {
    // Only show on /belajar
    if (!pathname.startsWith("/belajar")) return;
    // Already installed or permanently dismissed
    if (isStandalone() || isDismissed()) return;

    if (isIosSafari()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlatform("ios");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShow(true);
      return;
    }

    // Android / Chrome — wait for the native prompt event
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
      setPlatform("android");
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setShow(false));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, [pathname]);

  if (!show) return null;

  function close() {
    dismiss();
    setShow(false);
  }

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === "accepted") setShow(false);
    else close();
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={close}
    >
      {/* Modal — stop click propagation so clicking inside doesn't close */}
      <div
        className="w-full max-w-sm rounded-3xl border-2 border-duo-gray bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-3">
          <img src="/icon-192.png" alt="MasterCPNS" className="h-14 w-14 rounded-2xl shadow" />
          <div>
            <p className="text-lg font-black leading-tight">MasterCPNS</p>
            <p className="text-sm text-duo-muted">Tambah ke layar utama</p>
          </div>
        </div>

        {platform === "ios" ? (
          <div className="mb-5 flex flex-col gap-2 rounded-2xl bg-duo-gray/30 p-4 text-sm">
            <p className="font-bold">Cara pasang di iPhone / iPad:</p>
            <p>1. Ketuk ikon <span className="font-bold">Bagikan</span> <span className="rounded bg-duo-gray px-1">⬆</span> di browser Safari</p>
            <p>2. Gulir lalu pilih <span className="font-bold">&ldquo;Tambahkan ke Layar Utama&rdquo;</span></p>
            <p>3. Ketuk <span className="font-bold">Tambahkan</span> di pojok kanan atas</p>
          </div>
        ) : (
          <p className="mb-5 text-sm text-duo-muted">
            Akses MasterCPNS langsung dari layar utamamu — tanpa buka browser.
          </p>
        )}

        <div className="flex flex-col gap-2">
          {platform === "android" && (
            <button
              onClick={install}
              className="w-full rounded-2xl bg-duo-green px-6 py-3 font-black uppercase tracking-wide text-white shadow-[0_4px_0_var(--color-duo-green-dark)] transition active:translate-y-1 active:shadow-none"
            >
              Pasang Sekarang
            </button>
          )}
          <button
            onClick={close}
            className="w-full rounded-2xl border-2 border-duo-gray px-6 py-3 text-sm font-black uppercase tracking-wide text-duo-muted transition hover:border-duo-blue hover:text-duo-blue"
          >
            {platform === "ios" ? "Oke, Mengerti" : "Nanti Saja"}
          </button>
        </div>
      </div>
    </div>
  );
}
