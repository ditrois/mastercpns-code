"use client";

import Link from "next/link";
import {
  IconBarChart,
  IconBook,
  IconFlame,
  IconLock,
  IconStar,
  IconTrophy,
} from "@/components/icons";
import { PanelAnalitik } from "@/components/analitik/panel-analitik";
import { NotificationToggle } from "@/components/push/notification-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useLocalFirst } from "@/lib/use-local-first";
import { ambilProfilAction, type ProfilView } from "@/server/actions/profil";

export function ProfilClient() {
  const { data } = useLocalFirst<ProfilView>("profil:v1", ambilProfilAction);

  if (!data) return <SkeletonProfil />;

  const kartu = [
    { label: "Total XP", nilai: `${data.totalXp}`, ikon: <IconStar className="h-6 w-6 text-duo-yellow" /> },
    { label: "Runtun saat ini", nilai: `${data.runtunSaatIni} hari`, ikon: <IconFlame className="h-6 w-6 text-duo-orange" /> },
    { label: "Runtun terbaik", nilai: `${data.runtunTerbaik} hari`, ikon: <IconTrophy className="h-6 w-6 text-duo-yellow" /> },
    { label: "Pelajaran selesai", nilai: `${data.pelajaranSelesai}`, ikon: <IconBook className="h-6 w-6 text-duo-blue" /> },
  ];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black" data-testid="profil-nama">
          {data.displayName}
        </h1>
        <p className="text-sm text-duo-muted">
          {data.email} · bergabung {data.bergabungText}
        </p>
        {data.terhubungGoogle ? (
          <p className="text-sm text-duo-muted" data-testid="google-terhubung">
            Google terhubung ✓ {data.googleEmail}
          </p>
        ) : (
          <a href="/api/auth/google" className="font-bold text-duo-blue" data-testid="profil-connect-google">
            Hubungkan akun Google
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4" data-testid="statistik">
        {kartu.map((k) => (
          <div key={k.label} className="rounded-3xl border-2 border-duo-gray p-4">
            <div className="flex items-center gap-1.5 text-2xl font-black">
              {k.ikon}
              {k.nilai}
            </div>
            <p className="text-xs font-bold uppercase text-duo-muted">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border-2 border-duo-gray p-5">
        <h2 className="flex items-center gap-1.5 font-black">
          <IconBarChart className="text-duo-blue" /> Analitik Belajar
        </h2>
        {data.premium && data.analitik ? (
          <div className="mt-3">
            <PanelAnalitik
              penguasaan={data.analitik.penguasaan}
              kesalahan={data.analitik.kesalahan}
              tren={data.analitik.tren}
            />
          </div>
        ) : (
          <div
            className="mt-3 flex flex-col items-center gap-3 rounded-2xl bg-duo-gray/20 p-6 text-center"
            data-testid="analitik-terkunci"
          >
            <IconLock className="h-10 w-10 text-duo-muted" />
            <p className="max-w-sm text-sm text-duo-muted">
              Penguasaan per topik, peta kesalahanmu, dan tren XP 7 hari — khusus
              pengguna Premium.
            </p>
            <Link href="/premium">
              <Button>Buka dengan Premium</Button>
            </Link>
          </div>
        )}
      </div>

      <NotificationToggle />

      {data.tryoutAktif && (
        <div className="rounded-3xl border-2 border-duo-gray p-5">
          <h2 className="font-black">Riwayat Tryout</h2>
          {data.riwayat.length === 0 ? (
            <p className="mt-2 text-sm text-duo-muted">
              Belum ada tryout.{" "}
              <Link href="/tryout" className="font-bold text-duo-blue">
                Coba simulasi SKD pertamamu!
              </Link>
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2" data-testid="riwayat-tryout">
              {data.riwayat.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/tryout/${r.id}/hasil`}
                    className="flex items-center justify-between rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:bg-duo-gray/20"
                  >
                    <span>{r.tanggalText}</span>
                    <span>
                      {r.scoreTotal} / {data.skorMaksimum}{" "}
                      <span className={cn(r.passed ? "text-duo-green" : "text-duo-red")}>
                        {r.passed ? "LULUS" : "TIDAK LULUS"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function SkeletonProfil() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6" aria-hidden>
      <div className="h-10 w-48 animate-pulse rounded-xl bg-duo-gray/50" />
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-3xl bg-duo-gray/40" />
        ))}
      </div>
      <div className="h-40 animate-pulse rounded-3xl bg-duo-gray/30" />
    </div>
  );
}
