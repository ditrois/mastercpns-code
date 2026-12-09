"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconSparkle } from "@/components/icons";
import { QuizSession } from "@/components/quiz/quiz-session";
import type { SoalTampil } from "@/server/services/lesson-session";

/**
 * Mengunci daftar soal pada mount pertama: router.refresh() setelah sesi
 * selesai (kesalahan terhapus) tidak boleh melempar pengguna ke state kosong
 * sebelum ia melihat layar penyelesaian.
 */
export function LatihanClient({
  soal,
  hatiAwal,
  premium = false,
}: {
  soal: SoalTampil[];
  hatiAwal: number;
  premium?: boolean;
}) {
  const [soalAwal] = useState(() => soal);

  if (soalAwal.length === 0) {
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-testid="latihan-kosong"
      >
        <IconSparkle className="h-16 w-16 text-duo-yellow" />
        <h1 className="text-2xl font-black">Tidak ada kesalahan!</h1>
        <p className="max-w-sm text-duo-muted">
          Soal yang kamu jawab salah akan muncul di sini untuk dilatih ulang
          tanpa mengurangi hati.
        </p>
        <Link href="/belajar">
          <Button>Ke Jalur Belajar</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-sm font-bold uppercase tracking-wide text-duo-muted">
        Latihan Kesalahan · {soalAwal.length} soal · tanpa mengurangi hati
      </p>
      <QuizSession
        mode="latihan"
        soal={soalAwal}
        hatiAwal={hatiAwal}
        premium={premium}
      />
    </div>
  );
}
