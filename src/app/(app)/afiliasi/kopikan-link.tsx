"use client";
import { useState } from "react";

export function KopikanLink({ link, kode }: { link: string; kode: string }) {
  const [disalin, setDisalin] = useState(false);

  async function salin() {
    try {
      await navigator.clipboard.writeText(link);
      setDisalin(true);
      setTimeout(() => setDisalin(false), 2000);
    } catch {
      // fallback: select the text
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 rounded-xl border border-duo-gray bg-white px-3 py-2 text-sm">
        <span className="flex-1 truncate font-mono text-xs text-duo-muted">{link}</span>
        <button
          onClick={salin}
          className="shrink-0 rounded-lg bg-duo-blue px-3 py-1 text-xs font-black text-white transition hover:opacity-90 active:opacity-70"
        >
          {disalin ? "Disalin!" : "Salin"}
        </button>
      </div>
      <p className="text-xs text-duo-muted">
        Kode afiliasimu: <strong className="font-black text-duo-text">{kode}</strong>
      </p>
    </div>
  );
}
