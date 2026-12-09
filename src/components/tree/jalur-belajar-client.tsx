"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { KATEGORI_NAMA, type KategoriSkd } from "@/lib/constants";
import { UnitSection } from "@/components/tree/unit-section";
import { useLocalFirst } from "@/lib/use-local-first";
import { ambilJalurBelajarAction } from "@/server/actions/lesson";

type JalurWindow = Awaited<ReturnType<typeof ambilJalurBelajarAction>>;

const navBtnCls =
  "flex items-center justify-center gap-2 rounded-2xl border-2 border-duo-gray bg-white px-6 py-3 text-sm font-black uppercase tracking-wide text-duo-blue shadow-[0_3px_0_var(--color-duo-gray)] transition active:translate-y-0.5 active:shadow-none hover:border-duo-blue";

/** Hidupkan kembali Date pada cooldownSampai setelah dibaca dari JSON cache. */
function reviveJalur(raw: unknown): JalurWindow {
  const w = raw as JalurWindow;
  return {
    ...w,
    units: w.units.map((u) => ({
      ...u,
      cooldownSampai: u.cooldownSampai
        ? new Date(u.cooldownSampai as unknown as string)
        : null,
    })),
  };
}

export function JalurBelajarClient() {
  const sp = useSearchParams();
  const kategoriRaw = sp.get("kategori");
  const kategori =
    kategoriRaw === "TWK" || kategoriRaw === "TIU" || kategoriRaw === "TKP"
      ? kategoriRaw
      : null;

  if (!kategori) return <PemilihJalur />;

  return <JalurKategori kategori={kategori} />;
}

function JalurKategori({ kategori }: { kategori: KategoriSkd }) {
  const sp = useSearchParams();
  const dariRaw = sp.get("dari");
  const dari =
    dariRaw !== null ? Math.max(0, parseInt(dariRaw, 10) || 0) : undefined;
  const pencarian = sp.get("q")?.trim() || undefined;

  const { data, memuat } = useLocalFirst<JalurWindow>(
    `jalur:v3:${kategori}:${pencarian ?? ""}:${dari ?? "auto"}`,
    () => ambilJalurBelajarAction({ dari, kategori, pencarian }),
    { revive: reviveJalur },
  );

  function hrefUntuk(nextKategori: "TWK" | "TIU" | "TKP", nextDari?: number) {
    const params = new URLSearchParams();
    params.set("kategori", nextKategori);
    if (pencarian) params.set("q", pencarian);
    if (nextDari !== undefined) params.set("dari", String(nextDari));
    const query = params.toString();
    return query ? `/belajar?${query}` : "/belajar";
  }

  const filterUi = (
    <div className="rounded-3xl border-2 border-duo-gray bg-white p-4">
      <form action="/belajar" className="flex gap-2">
        {kategori && <input type="hidden" name="kategori" value={kategori} />}
        <label htmlFor="cari-topik" className="sr-only">Cari topik pelajaran</label>
        <input
          id="cari-topik"
          name="q"
          type="search"
          defaultValue={pencarian}
          placeholder="Cari topik, misalnya Pancasila"
          className="min-w-0 flex-1 rounded-2xl border-2 border-duo-gray bg-white px-4 py-2 text-sm font-semibold outline-none transition focus:border-duo-blue"
        />
        <button
          type="submit"
          className="rounded-2xl bg-duo-blue px-4 py-2 text-sm font-black uppercase text-white"
        >
          Cari
        </button>
      </form>
      <nav className="mt-3 grid grid-cols-3 gap-2" aria-label="Jalur belajar">
        {(["TWK", "TIU", "TKP"] as const).map((opsi) => (
          <Link
            key={opsi}
            href={hrefUntuk(opsi)}
            aria-current={kategori === opsi ? "page" : undefined}
            className={cn(
              "rounded-xl border-2 px-2 py-2 text-center text-xs font-black",
              kategori === opsi
                ? "border-duo-blue bg-duo-blue/10 text-duo-blue"
                : "border-duo-gray text-duo-muted",
            )}
          >
            {opsi}
          </Link>
        ))}
      </nav>
    </div>
  );

  if (memuat || !data) return <>{filterUi}<SkeletonJalur /></>;

  const { units, dari: dariAktual, total, batch, hasAbove, hasBelow, dariAtas, dariBawah } =
    data;

  return (
    <>
      {filterUi}

      {hasAbove && (
        <Link href={hrefUntuk(kategori, dariAtas)} data-testid="muat-atas" className={navBtnCls}>
          ↑ Unit {dariAtas + 1}–{dariAtas + batch}
        </Link>
      )}

      {units.length > 0 ? (
        units.map((unit, i) => (
          <UnitSection key={unit.id} unit={unit} nomor={dariAktual + i + 1} />
        ))
      ) : (
        <div className="rounded-3xl border-2 border-dashed border-duo-gray px-6 py-10 text-center">
          <p className="font-black">Topik tidak ditemukan</p>
          <p className="mt-1 text-sm text-duo-muted">Coba kata kunci lain pada jalur ini.</p>
          <Link
            href={`/belajar?kategori=${kategori}`}
            className="mt-4 inline-block font-black text-duo-blue"
          >
            Hapus pencarian
          </Link>
        </div>
      )}

      {hasBelow && (
        <Link href={hrefUntuk(kategori, dariBawah)} data-testid="muat-bawah" className={navBtnCls}>
          ↓ Unit {dariBawah + 1}–{Math.min(dariBawah + batch, total)}
        </Link>
      )}
    </>
  );
}

const gayaPilihan: Record<KategoriSkd, string> = {
  TWK: "border-duo-blue bg-duo-blue/10 text-duo-blue hover:bg-duo-blue/15",
  TIU: "border-duo-green bg-duo-green/10 text-duo-green-dark hover:bg-duo-green/15",
  TKP: "border-duo-orange bg-duo-orange/10 text-duo-orange hover:bg-duo-orange/15",
};

function PemilihJalur() {
  return (
    <section
      className="rounded-3xl border-2 border-duo-gray bg-white px-5 py-8 text-center sm:px-8 sm:py-10"
      aria-labelledby="judul-pilih-jalur"
      data-testid="pemilih-jalur"
    >
      <p className="text-sm font-black uppercase tracking-widest text-duo-blue">
        Jalur Belajar
      </p>
      <h1 id="judul-pilih-jalur" className="mt-2 text-2xl font-black sm:text-3xl">
        Mau belajar apa hari ini?
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm font-semibold text-duo-muted">
        Pilih satu materi untuk melanjutkan progres belajarmu.
      </p>

      <nav
        className="mt-7 grid gap-3 sm:grid-cols-3"
        aria-label="Pilih jalur belajar"
      >
        {(["TWK", "TIU", "TKP"] as const).map((kategori) => (
          <Link
            key={kategori}
            href={`/belajar?kategori=${kategori}`}
            className={cn(
              "group flex min-h-36 flex-col items-center justify-center rounded-2xl border-2 px-4 py-5 shadow-[0_4px_0_var(--color-duo-gray)] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none",
              gayaPilihan[kategori],
            )}
          >
            <span className="text-2xl font-black">{kategori}</span>
            <span className="mt-2 text-sm font-bold leading-snug text-duo-text">
              {KATEGORI_NAMA[kategori]}
            </span>
            <span className="mt-3 text-xs font-black uppercase tracking-wide opacity-80 group-hover:opacity-100">
              Pilih →
            </span>
          </Link>
        ))}
      </nav>
    </section>
  );
}

function SkeletonJalur() {
  return (
    <div className="flex flex-col gap-4" aria-hidden data-testid="jalur-skeleton">
      {[0, 1, 2].map((i) => (
        <div key={i} className="animate-pulse">
          <div className="h-14 rounded-2xl bg-duo-gray/60" />
          <div className="mt-4 flex justify-center gap-6">
            {[0, 1, 2, 3].map((j) => (
              <div key={j} className="h-14 w-14 rounded-full bg-duo-gray/40" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
