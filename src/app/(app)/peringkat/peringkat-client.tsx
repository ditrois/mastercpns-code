"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useLocalFirst } from "@/lib/use-local-first";
import { ambilPapanAction, type PapanView } from "@/server/actions/peringkat";
import type { JenisPapan } from "@/server/services/leaderboard";

const TAB: { jenis: JenisPapan; nama: string }[] = [
  { jenis: "bulanan", nama: "Bulanan" },
  { jenis: "sepanjang-masa", nama: "Sepanjang Masa" },
];

export function PeringkatClient() {
  const sp = useSearchParams();
  const diminta: JenisPapan =
    sp.get("papan") === "sepanjang-masa" ? "sepanjang-masa" : "bulanan";

  const { data } = useLocalFirst<PapanView>(`papan:v1:${diminta}`, () =>
    ambilPapanAction(diminta),
  );

  const jenisAktif = data?.jenis ?? diminta;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="text-center">
        <h1 className="text-3xl font-black">Papan Peringkat</h1>
        <p className="text-sm font-bold text-duo-muted">{data?.keterangan ?? ""}</p>
      </div>

      <nav
        aria-label="Jenis papan"
        className="flex rounded-2xl border-2 border-duo-gray p-1"
      >
        {TAB.map((t) => (
          <Link
            key={t.jenis}
            href={`/peringkat?papan=${t.jenis}`}
            aria-current={jenisAktif === t.jenis ? "page" : undefined}
            data-testid={`tab-${t.jenis}`}
            className={cn(
              "flex-1 rounded-xl px-3 py-2 text-center text-sm font-black uppercase tracking-wide",
              jenisAktif === t.jenis
                ? "bg-duo-blue text-white"
                : "text-duo-muted hover:bg-duo-gray/40",
            )}
          >
            {t.nama}
          </Link>
        ))}
      </nav>

      {!data ? (
        <SkeletonPapan />
      ) : (
        <>
          {data.fallback && (
            <p
              className="rounded-2xl bg-duo-blue/10 px-4 py-2 text-center text-sm font-bold text-duo-blue"
              data-testid="info-fallback"
            >
              Papan bulanan masih kosong — menampilkan Sepanjang Masa.
            </p>
          )}

          {data.top.length === 0 ? (
            <p className="text-center text-duo-muted" data-testid="peringkat-kosong">
              Belum ada XP. Jadilah yang pertama!
            </p>
          ) : (
            <ol className="flex flex-col gap-2" data-testid="daftar-peringkat">
              {data.top.map((b) => (
                <li
                  key={b.userId}
                  data-testid={b.userId === data.meId ? "baris-saya" : undefined}
                  className={cn(
                    "flex items-center gap-4 rounded-2xl border-2 px-4 py-3",
                    b.userId === data.meId
                      ? "border-duo-blue bg-duo-blue/10"
                      : "border-duo-gray",
                  )}
                >
                  <span className="w-8 text-center text-lg font-black">
                    {b.peringkat <= 3 ? (
                      <span
                        className={
                          ["text-duo-yellow", "text-duo-muted", "text-duo-orange"][
                            b.peringkat - 1
                          ]
                        }
                      >
                        {b.peringkat}
                      </span>
                    ) : (
                      b.peringkat
                    )}
                  </span>
                  <span className="flex-1 font-extrabold">
                    {b.displayName}
                    {b.userId === data.meId && (
                      <span className="ml-2 text-xs font-black uppercase text-duo-blue">
                        (kamu)
                      </span>
                    )}
                  </span>
                  <span className="font-black text-duo-yellow">{b.xp} XP</span>
                </li>
              ))}
            </ol>
          )}

          {data.saya && data.saya.peringkat > 20 && (
            <p
              className="rounded-2xl border-2 border-duo-blue bg-duo-blue/10 px-4 py-3 text-center font-bold"
              data-testid="peringkat-saya"
            >
              Peringkatmu: #{data.saya.peringkat} · {data.saya.xp} XP
            </p>
          )}
          {!data.saya && data.top.length > 0 && (
            <p
              className="text-center text-sm text-duo-muted"
              data-testid="belum-berperingkat"
            >
              Kamu belum mengumpulkan XP di papan ini.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function SkeletonPapan() {
  return (
    <ol className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: 8 }).map((_, i) => (
        <li key={i} className="h-14 animate-pulse rounded-2xl bg-duo-gray/40" />
      ))}
    </ol>
  );
}
