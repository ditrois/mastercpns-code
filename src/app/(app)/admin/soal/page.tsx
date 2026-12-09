import Link from "next/link";
import { getDb } from "@/db";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { KategoriSkd } from "@/lib/constants";
import { daftarSoal } from "@/server/services/admin";
import { Pagination } from "@/components/admin/pagination";

export default async function AdminSoalPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string; hal?: string }>;
}) {
  const params = await searchParams;
  const kategori: KategoriSkd = ["TWK", "TIU", "TKP"].includes(
    params.kategori ?? "",
  )
    ? (params.kategori as KategoriSkd)
    : "TWK";
  const halaman = Number(params.hal) || 1;

  const { soal, total, halaman: halIni, totalHalaman } = await daftarSoal(
    getDb(),
    kategori,
    params.q,
    halaman,
  );

  const hrefUntuk = (h: number) => {
    const p = new URLSearchParams();
    p.set("kategori", kategori);
    if (params.q) p.set("q", params.q);
    p.set("hal", String(h));
    return `/admin/soal?${p.toString()}`;
  };

  return (
    <div>
      <h1 className="text-2xl font-black">Bank Soal ({total})</h1>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(["TWK", "TIU", "TKP"] as const).map((k) => (
          <Link
            key={k}
            href={`/admin/soal?kategori=${k}`}
            className={cn(
              "rounded-xl px-3 py-1 text-sm font-black",
              kategori === k
                ? "bg-duo-blue text-white"
                : "text-duo-muted hover:bg-duo-gray/30",
            )}
          >
            {k}
          </Link>
        ))}
        <form method="GET" className="ml-auto flex gap-2">
          <input type="hidden" name="kategori" value={kategori} />
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Cari soal / code…"
            className="rounded-2xl border-2 border-duo-gray px-4 py-1 text-sm font-semibold outline-none focus:border-duo-blue"
          />
          <Button type="submit" variant="secondary" className="px-3 py-1 text-xs">
            Cari
          </Button>
        </form>
      </div>

      <ul className="mt-4 flex flex-col gap-2" data-testid="daftar-soal">
        {soal.map((s) => (
          <li key={s.id}>
            <Link
              href={`/admin/soal/${s.id}`}
              className="flex items-center gap-3 rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm hover:bg-duo-gray/20"
            >
              <span className="font-mono text-xs font-bold text-duo-muted">
                {s.code}
              </span>
              <span className="flex-1 truncate font-semibold">{s.prompt}</span>
              <span className="text-xs font-black text-duo-blue">Edit →</span>
            </Link>
          </li>
        ))}
      </ul>

      <Pagination
        halaman={halIni}
        totalHalaman={totalHalaman}
        hrefUntuk={hrefUntuk}
      />
    </div>
  );
}
