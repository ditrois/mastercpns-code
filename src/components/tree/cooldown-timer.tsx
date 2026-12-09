"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function formatSisa(detik: number): string {
  if (detik <= 0) return "00:00";
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CooldownTimer({ sampai }: { sampai: Date }) {
  const router = useRouter();
  const [sisa, setSisa] = useState(() =>
    Math.max(0, Math.floor((sampai.getTime() - Date.now()) / 1000)),
  );

  useEffect(() => {
    if (sisa <= 0) {
      router.refresh();
      return;
    }
    const id = setInterval(() => {
      setSisa((s) => {
        if (s <= 1) {
          clearInterval(id);
          router.refresh();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sisa, router]);

  return (
    <span className="text-2xl font-black tabular-nums text-duo-orange">
      {formatSisa(sisa)}
    </span>
  );
}
