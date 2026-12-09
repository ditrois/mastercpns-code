"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  jawabTryoutAction,
  submitTryoutAction,
} from "@/server/actions/tryout";
import type { SoalTryout } from "@/server/services/tryout";

function formatSisa(ms: number | null): string {
  if (ms === null) return "--:--:--";
  const total = Math.max(0, Math.floor(ms / 1000));
  const j = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const d = total % 60;
  return [j, m, d].map((n) => String(n).padStart(2, "0")).join(":");
}

export function ExamSession({
  attemptId,
  endsAtMs,
  soalAwal,
}: {
  attemptId: string;
  endsAtMs: number;
  soalAwal: SoalTryout[];
}) {
  const [soalList, setSoalList] = useState(soalAwal);
  const [aktif, setAktif] = useState(0);
  const [ragu, setRagu] = useState<Set<string>>(new Set());
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [sisaMs, setSisaMs] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  // Timer kosmetik — keputusan waktu tetap di server
  useEffect(() => {
    const tick = () => {
      const sisa = endsAtMs - Date.now();
      setSisaMs(sisa);
      if (sisa <= 0) {
        clearInterval(id);
        startTransition(() => submitTryoutAction({ attemptId }));
      }
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [endsAtMs, attemptId]);

  const soal = soalList[aktif];
  const terjawab = useMemo(
    () => new Set(soalList.filter((s) => s.selectedOptionId).map((s) => s.questionId)),
    [soalList],
  );

  function pilih(optionId: string) {
    setSoalList((prev) =>
      prev.map((s, i) =>
        i === aktif ? { ...s, selectedOptionId: optionId } : s,
      ),
    );
    startTransition(async () => {
      await jawabTryoutAction({
        attemptId,
        questionId: soal.questionId,
        optionId,
      });
    });
  }

  function toggleRagu() {
    setRagu((prev) => {
      const baru = new Set(prev);
      if (baru.has(soal.questionId)) baru.delete(soal.questionId);
      else baru.add(soal.questionId);
      return baru;
    });
  }

  // Jaga-jaga bila snapshot soal kosong (data tak konsisten): tanpa ini
  // komponen crash di `soal.nomor` sehingga hanya judul halaman yang tampil.
  if (soalList.length === 0 || !soal) {
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-testid="tryout-soal-kosong"
      >
        <h2 className="text-xl font-black">Soal gagal dimuat</h2>
        <p className="max-w-sm text-duo-muted">
          Tryout ini tidak memiliki soal. Coba mulai tryout baru. Jika masih
          bermasalah, hubungi admin.
        </p>
        <Link href="/tryout">
          <Button>Kembali ke Tryout</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      {/* Palet nomor ala CAT BKN */}
      <aside className="lg:w-72">
        <div
          className="rounded-2xl border-2 border-duo-gray p-3 font-mono text-lg font-black"
          data-testid="timer"
        >
          ⏱ {formatSisa(sisaMs)}
        </div>
        <div
          className="mt-3 grid grid-cols-10 gap-1 lg:grid-cols-8"
          aria-label="Palet nomor soal"
        >
          {soalList.map((s, i) => (
            <button
              key={s.questionId}
              type="button"
              onClick={() => setAktif(i)}
              data-testid={`palet-${s.nomor}`}
              className={cn(
                "rounded-lg border py-1 text-xs font-bold",
                i === aktif && "ring-2 ring-duo-blue",
                ragu.has(s.questionId)
                  ? "border-duo-yellow bg-duo-yellow/40"
                  : terjawab.has(s.questionId)
                    ? "border-duo-green bg-duo-green/30"
                    : "border-duo-gray",
              )}
            >
              {s.nomor}
            </button>
          ))}
        </div>
        <Button
          variant="danger"
          className="mt-4 w-full"
          onClick={() => setKonfirmasi(true)}
          data-testid="tombol-kumpulkan"
        >
          Kumpulkan
        </Button>
      </aside>

      {/* Soal aktif */}
      <section className="flex-1">
        <p className="text-sm font-bold uppercase tracking-wide text-duo-muted">
          Soal {soal.nomor} / {soalList.length} · {soal.category}
        </p>
        <h2 className="mt-2 text-lg font-extrabold" data-testid="soal-tryout">
          {soal.prompt}
        </h2>
        <div className="mt-4 flex flex-col gap-3" role="radiogroup">
          {soal.options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={soal.selectedOptionId === o.id}
              onClick={() => pilih(o.id)}
              className={cn(
                "rounded-2xl border-2 px-4 py-3 text-left font-semibold transition",
                soal.selectedOptionId === o.id
                  ? "border-duo-blue bg-duo-blue/10"
                  : "border-duo-gray hover:bg-duo-gray/20",
              )}
            >
              <span className="mr-2 font-black">{o.label}.</span>
              {o.content}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Button
            variant="secondary"
            disabled={aktif === 0}
            onClick={() => setAktif((i) => Math.max(0, i - 1))}
            data-testid="tombol-kembali-tryout"
          >
            ← Kembali
          </Button>
          <button
            type="button"
            onClick={toggleRagu}
            className={cn(
              "order-3 col-span-2 rounded-2xl border-2 px-4 py-2 text-sm font-bold sm:order-none sm:col-span-1",
              ragu.has(soal.questionId)
                ? "border-duo-yellow bg-duo-yellow/30"
                : "border-duo-gray",
            )}
          >
            🚩 Ragu-ragu
          </button>
          {aktif === soalList.length - 1 ? (
            <Button
              onClick={() => setKonfirmasi(true)}
              data-testid="tombol-submit-akhir"
            >
              Submit
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={() => setAktif((i) => i + 1)}
              data-testid="tombol-lanjut-tryout"
            >
              {soal.selectedOptionId ? "Selanjutnya" : "Lewati"} →
            </Button>
          )}
        </div>
      </section>

      {/* Dialog konfirmasi submit */}
      {konfirmasi && (
        <div
          className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-6"
          role="dialog"
          aria-label="Konfirmasi kumpulkan"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center">
            <h3 className="text-xl font-black">Kumpulkan jawaban?</h3>
            <p className="mt-2 text-duo-muted">
              {terjawab.size} dari {soalList.length} soal terjawab. Jawaban
              yang dikumpulkan tidak bisa diubah.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Button variant="secondary" onClick={() => setKonfirmasi(false)}>
                Batal
              </Button>
              <Button
                disabled={pending}
                onClick={() =>
                  startTransition(() => submitTryoutAction({ attemptId }))
                }
                data-testid="konfirmasi-kumpulkan"
              >
                {pending ? "Mengumpulkan..." : "Ya, kumpulkan"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
