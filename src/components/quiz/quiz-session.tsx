"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { TombolShare } from "@/components/quiz/tombol-share";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  jawabSoalAction,
  resetProgressAction,
  selesaikanLatihanAction,
  selesaikanPelajaranAction,
} from "@/server/actions/lesson";
import { IconBrokenHeart, IconHeart, IconParty, IconTrophy } from "@/components/icons";
import type { HasilLatihan } from "@/server/services/latihan";
import type {
  HasilPelajaran,
  SoalTampil,
} from "@/server/services/lesson-session";
import type { KategoriSkd } from "@/lib/constants";
import { useHapticSound } from "@/hooks/use-haptic-sound";
import { nilaiJawaban } from "@/lib/grading";
import type { UmpanBalikJawaban } from "@/server/actions/lesson";
import {
  hitungBenarPertama,
  hitungProgres,
  useQuizStore,
  type ModeKuis,
} from "@/stores/quiz-store";

/** Nilai jawaban SECARA LOKAL untuk umpan balik instan (tanpa jaringan). */
function umpanLokal(
  soal: SoalTampil,
  optionId: string,
  mode: ModeKuis,
  premium: boolean,
  hatiSekarang: number,
): UmpanBalikJawaban {
  const hasil = nilaiJawaban(soal.category, soal.options, optionId);
  let hati = hatiSekarang;
  if (mode === "pelajaran" && !premium && !hasil.benar) {
    hati = Math.max(0, hatiSekarang - 1);
  }
  return { ...hasil, pembahasan: soal.pembahasan, premium, hati };
}

type Props = {
  mode: ModeKuis;
  /** wajib saat mode "pelajaran" */
  lessonId?: string;
  soal: SoalTampil[];
  hatiAwal: number;
  premium?: boolean;
  displayName?: string;
  nextLessonId?: string | null;
  isLastLesson?: boolean;
  jalurKategori?: KategoriSkd;
};

export function QuizSession({
  mode,
  lessonId,
  soal: soalProp,
  hatiAwal,
  premium = false,
  displayName = "",
  nextLessonId,
  isLastLesson = false,
  jalurKategori,
}: Props) {
  const router = useRouter();
  const store = useQuizStore();
  const [pending, startTransition] = useTransition();
  const [hasil, setHasil] = useState<HasilPelajaran | null>(null);
  const [hasilLatihan, setHasilLatihan] = useState<HasilLatihan | null>(null);
  const { mainkan } = useHapticSound();
  const jalurHref = jalurKategori
    ? `/belajar?kategori=${jalurKategori}`
    : "/belajar";

  // Inisialisasi sekali per mount — router.refresh() (untuk HUD) mengirim
  // props baru dan tidak boleh mereset sesi yang sedang berjalan.
  const sudahMulai = useRef(false);
  useEffect(() => {
    if (sudahMulai.current) return;
    sudahMulai.current = true;
    useQuizStore.getState().mulai(soalProp, hatiAwal, mode, premium);
  }, [soalProp, hatiAwal, mode, premium]);

  const soal = store.antrean[store.indeks];

  function periksa() {
    if (!store.opsiTerpilih || !soal) return;
    const optionId = store.opsiTerpilih;
    const questionId = soal.id;

    // 1) Umpan balik INSTAN — dinilai lokal, tanpa menunggu jaringan.
    const umpan = umpanLokal(soal, optionId, mode, store.premium, store.hati);
    mainkan(umpan.benar ? "benar" : "salah");
    useQuizStore.getState().terimaUmpanBalik(umpan);

    // 2) Persist di latar (catat kesalahan, kurangi hati) + selaraskan hati.
    startTransition(async () => {
      try {
        const srv = await jawabSoalAction({ questionId, optionId, mode });
        useQuizStore.getState().reconcileHati(srv.hati, srv.premium);
      } catch {
        // Biarkan hasil optimis; server akan konsisten pada aksi berikutnya.
      }
    });
  }

  // Sinkronkan HUD topbar (dirender oleh layout server) saat hati berkurang di
  // tengah sesi — tanpa ini header masih menampilkan nilai lama saat "Hati habis!".
  const hatiSebelumnya = useRef<number | null>(null);
  useEffect(() => {
    if (premium || mode !== "pelajaran") return;
    const prev = hatiSebelumnya.current;
    hatiSebelumnya.current = store.hati;
    if (prev !== null && store.hati < prev) {
      router.refresh();
    }
  }, [store.hati, premium, mode, router]);

  useEffect(() => {
    if (store.fase !== "selesai" || hasil || hasilLatihan) return;
    mainkan("selesai");
    startTransition(async () => {
      if (mode === "pelajaran" && lessonId) {
        const h = await selesaikanPelajaranAction({
          lessonId,
          benarPercobaanPertama: hitungBenarPertama(useQuizStore.getState()),
        });
        setHasil(h);
      } else {
        setHasilLatihan(await selesaikanLatihanAction());
      }
      router.refresh(); // segarkan HUD topbar
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.fase]);

  if (store.fase === "hati-habis") {
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-testid="hati-habis"
      >
        <IconBrokenHeart className="h-16 w-16 text-duo-red" />
        <h2 className="text-2xl font-black">Hati habis!</h2>
        <p className="max-w-sm text-duo-muted">
          Hatimu pulih +1 setiap jam. Tunggu sebentar, atau nikmati hati tanpa
          batas dengan Premium.
        </p>
        <Link href="/premium">
          <Button>Lihat Premium</Button>
        </Link>
      </div>
    );
  }

  if (store.fase === "selesai") {
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-testid={
          mode === "pelajaran" ? "pelajaran-selesai" : "latihan-selesai"
        }
      >
        <IconParty className="h-16 w-16 text-duo-yellow" />
        <h2 className="text-2xl font-black">
          {mode === "pelajaran" ? "Pelajaran selesai!" : "Latihan selesai!"}
        </h2>

        {mode === "pelajaran" &&
          (hasil ? (
            <>
              <div className="flex gap-4">
                <Statistik label="XP" nilai={`+${hasil.xp}`} warna="text-duo-yellow" />
                <Statistik
                  label="Akurasi"
                  nilai={`${hasil.akurasi}%`}
                  warna="text-duo-green"
                />
                <Statistik
                  label="Runtun"
                  nilai={`${hasil.runtun.runtun} hari`}
                  warna="text-duo-orange"
                />
              </div>
              {hasil.bonusSempurna && (
                <p className="font-bold text-duo-yellow">
                  Sempurna! Bonus +5 XP
                </p>
              )}
              {hasil.runtun.bonusXp > 0 && (
                <p className="font-bold text-duo-orange">
                  Bonus runtun +{hasil.runtun.bonusXp} XP!
                </p>
              )}
              <TombolShare
                runtun={hasil.runtun.runtun}
                displayName={displayName}
              />
            </>
          ) : (
            <p className="text-duo-muted">Menghitung hasil…</p>
          ))}

        {mode === "latihan" &&
          (hasilLatihan ? (
            <div className="flex gap-4">
              <Statistik
                label="XP"
                nilai={`+${hasilLatihan.xp}`}
                warna="text-duo-yellow"
              />
              <Statistik
                label="Runtun"
                nilai={`${hasilLatihan.runtun.runtun} hari`}
                warna="text-duo-orange"
              />
            </div>
          ) : (
            <p className="text-duo-muted">Menghitung hasil…</p>
          ))}

        {mode === "pelajaran" && isLastLesson && !nextLessonId ? (
          <SelesaiSemuaPane kategori={jalurKategori} />
        ) : (
          <div className="flex flex-col items-center gap-3 w-full max-w-xs">
            {nextLessonId && mode === "pelajaran" && (
              <Link href={`/pelajaran/${nextLessonId}`} className="w-full">
                <Button className="w-full">Pelajaran Berikutnya →</Button>
              </Link>
            )}
            <Link href={jalurHref} className="w-full">
              <Button variant="secondary" className="w-full">Kembali ke Jalur</Button>
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (!soal) return null;

  const umpan = store.umpanBalik;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link href={jalurHref} aria-label="Keluar dari sesi">
          ✕
        </Link>
        <div
          className="h-4 flex-1 overflow-hidden rounded-full bg-duo-gray"
          role="progressbar"
          aria-valuenow={hitungProgres(store)}
        >
          <div
            className="h-full rounded-full bg-duo-green transition-all"
            style={{ width: `${hitungProgres(store)}%` }}
          />
        </div>
        <span className="flex items-center gap-1 font-black text-duo-red" data-testid="hati-kuis">
          <IconHeart className="h-4 w-4" /> {store.premium ? "∞" : store.hati}
        </span>
      </div>

      <h2 className="text-lg font-extrabold" data-testid="soal-prompt">
        {soal.prompt}
      </h2>

      <div
        className="flex flex-col gap-3"
        role="radiogroup"
        aria-label="Pilihan jawaban"
      >
        {soal.options.map((o) => {
          const terpilih = store.opsiTerpilih === o.id;
          const adalahKunci = umpan?.kunciOptionId === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={terpilih}
              disabled={store.fase !== "menjawab"}
              onClick={() => { mainkan("pilih"); useQuizStore.getState().pilihOpsi(o.id); }}
              className={cn(
                "rounded-2xl border-2 px-4 py-3 text-left font-semibold transition",
                terpilih && !umpan
                  ? "border-duo-blue bg-duo-blue/10"
                  : "border-duo-gray",
                umpan && adalahKunci && "border-duo-green bg-duo-green/10",
                umpan &&
                  terpilih &&
                  !umpan.benar &&
                  !adalahKunci &&
                  "border-duo-red bg-duo-red/10",
              )}
            >
              <span className="mr-2 font-black">{o.label}.</span>
              {o.content}
            </button>
          );
        })}
      </div>

      {umpan ? (
        <div
          className={cn(
            "rounded-2xl p-4",
            umpan.benar ? "bg-duo-green/15" : "bg-duo-red/15",
          )}
          data-testid="umpan-balik"
        >
          <p
            className={cn(
              "font-black",
              umpan.benar ? "text-duo-green-dark" : "text-duo-red",
            )}
          >
            {umpan.benar
              ? umpan.bobot !== null
                ? "Jawaban terbaik!"
                : "Benar!"
              : `Salah. Jawaban terbaik: ${umpan.kunciLabel}`}
          </p>
          <p className="mt-1 text-sm">{umpan.pembahasan}</p>
          <Button
            className="mt-3 w-full"
            onClick={() => useQuizStore.getState().lanjut()}
          >
            Lanjut
          </Button>
        </div>
      ) : (
        <Button
          disabled={!store.opsiTerpilih || pending}
          onClick={periksa}
          data-testid="tombol-periksa"
        >
          {pending ? "Memeriksa..." : "Periksa"}
        </Button>
      )}
    </div>
  );
}

function SelesaiSemuaPane({ kategori }: { kategori?: KategoriSkd }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleReset() {
    if (!kategori) return;
    if (!window.confirm(`Reset progres jalur ${kategori}? XP kamu tetap tersimpan.`)) return;
    startTransition(async () => {
      await resetProgressAction({ kategori });
      router.push(`/belajar?kategori=${kategori}`);
    });
  }

  const adminWa = process.env.NEXT_PUBLIC_ADMIN_WA ?? "";
  const pesanWa = encodeURIComponent("Halo admin, saya sudah menyelesaikan semua pelajaran. Apakah ada soal/pelajaran baru yang akan ditambahkan?");
  const tautanWa = adminWa ? `https://wa.me/${adminWa}?text=${pesanWa}` : null;

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-xs text-center">
      <IconTrophy className="h-20 w-20 text-duo-yellow" />
      <h3 className="text-xl font-black text-duo-green">Kamu telah menyelesaikan semua pelajaran!</h3>
      <p className="text-sm text-duo-muted">
        Luar biasa! Tetap asah kemampuanmu dengan tryout atau ulangi dari awal.
      </p>
      <Link
        href={kategori ? `/belajar?kategori=${kategori}` : "/belajar"}
        className="w-full"
      >
        <Button variant="secondary" className="w-full">Kembali ke Jalur</Button>
      </Link>
      <button
        onClick={handleReset}
        disabled={pending}
        className="w-full rounded-2xl border-2 border-duo-gray px-6 py-3 text-sm font-black uppercase tracking-wide text-duo-blue transition hover:border-duo-blue disabled:opacity-50"
      >
        {pending ? "Mereset…" : "Ulangi dari Awal (XP tetap)"}
      </button>
      {tautanWa && (
        <a
          href={tautanWa}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full rounded-2xl bg-[#25D366] px-6 py-3 text-center text-sm font-black uppercase tracking-wide text-white shadow-[0_4px_0_#1da851] transition active:translate-y-1 active:shadow-none"
        >
          Chat Admin — Minta Soal Baru
        </a>
      )}
    </div>
  );
}

function Statistik({
  label,
  nilai,
  warna,
}: {
  label: string;
  nilai: string;
  warna: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-2 border-duo-gray px-5 py-3">
      <span className={cn("text-xl font-black", warna)}>{nilai}</span>
      <span className="text-xs font-bold uppercase text-duo-muted">
        {label}
      </span>
    </div>
  );
}
