"use client";

import { useEffect, useRef, useState } from "react";

// Local-first data hook: render dari cache localStorage SECARA INSTAN, lalu
// revalidasi di latar (stale-while-revalidate). Navigasi berulang terasa instan
// karena paint pertama tidak menunggu jaringan.
//
// Dipakai hanya di subtree client-only (di belakang Suspense/useSearchParams),
// jadi membaca localStorage saat render aman (tanpa mismatch hidrasi).

function baca<T>(key: string, revive?: (raw: unknown) => T): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return revive ? revive(parsed) : (parsed as T);
  } catch {
    return null;
  }
}

function tulis(key: string, data: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // kuota penuh / mode privat — abaikan
  }
}

export function useLocalFirst<T>(
  key: string,
  fetcher: () => Promise<T>,
  opts?: { revive?: (raw: unknown) => T },
): { data: T | null; memuat: boolean } {
  const revive = opts?.revive;
  // Hasil fetch per-key; hanya diperbarui dari callback async (bukan sinkron di effect).
  const [fetched, setFetched] = useState<{ key: string; data: T } | null>(null);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let hidup = true;
    fetcherRef
      .current()
      .then((fresh) => {
        if (!hidup) return;
        setFetched({ key, data: fresh });
        tulis(key, fresh);
      })
      .catch(() => {
        /* biarkan data cache saat jaringan gagal */
      });
    return () => {
      hidup = false;
    };
  }, [key]);

  // Tampilkan hasil fetch untuk key ini bila ada; kalau tidak, baca cache instan.
  const data = fetched && fetched.key === key ? fetched.data : baca<T>(key, revive);
  return { data, memuat: data === null };
}
