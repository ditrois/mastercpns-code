"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center font-sans">
        <span className="text-5xl">😕</span>
        <h1 className="text-2xl font-black">Terjadi kesalahan</h1>
        <p className="text-gray-500">
          Kami sudah dicatat dan akan segera diperbaiki.
        </p>
        <button
          onClick={reset}
          className="rounded-2xl border-2 border-gray-200 px-5 py-2 text-sm font-bold"
        >
          Coba lagi
        </button>
      </body>
    </html>
  );
}
