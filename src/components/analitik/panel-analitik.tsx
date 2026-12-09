import { cn } from "@/lib/cn";
import type {
  KesalahanTopik,
  PenguasaanTopik,
  TrenHari,
} from "@/server/services/analitik";

export function PanelAnalitik({
  penguasaan,
  kesalahan,
  tren,
}: {
  penguasaan: PenguasaanTopik[];
  kesalahan: KesalahanTopik[];
  tren: TrenHari[];
}) {
  const maksXp = Math.max(1, ...tren.map((t) => t.xp));
  const adaProgres = penguasaan.some((p) => p.selesai > 0);

  return (
    <div className="flex flex-col gap-6" data-testid="panel-analitik">
      <section>
        <h3 className="font-black">Tren XP 7 Hari</h3>
        <div className="mt-2 flex h-28 items-end gap-1" data-testid="tren-xp">
          {tren.map((t) => (
            <div key={t.tanggal} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-duo-muted">
                {t.xp}
              </span>
              <div
                className="w-full rounded-t-md bg-duo-yellow"
                style={{ height: `${Math.round((t.xp / maksXp) * 80)}px` }}
                title={`${t.tanggal}: ${t.xp} XP`}
              />
              <span className="text-[10px] text-duo-muted">
                {t.tanggal.slice(8)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-black">Penguasaan per Topik</h3>
        {!adaProgres ? (
          <p className="mt-2 text-sm text-duo-muted">
            Selesaikan pelajaran pertamamu untuk melihat penguasaan topik.
          </p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {penguasaan
              .filter((p) => p.selesai > 0)
              .map((p) => (
                <li key={`${p.category}-${p.topik}`} className="text-sm">
                  <div className="flex justify-between font-bold">
                    <span>
                      <span className="text-duo-muted">{p.category}</span>{" "}
                      {p.topik}
                    </span>
                    <span>
                      {p.selesai}/{p.totalPelajaran} pelajaran ·{" "}
                      {p.rataSkor ?? 0}%
                    </span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full bg-duo-gray">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        (p.rataSkor ?? 0) >= 80
                          ? "bg-duo-green"
                          : (p.rataSkor ?? 0) >= 60
                            ? "bg-duo-yellow"
                            : "bg-duo-red",
                      )}
                      style={{ width: `${p.rataSkor ?? 0}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="font-black">Kesalahan Aktif per Topik</h3>
        {kesalahan.length === 0 ? (
          <p className="mt-2 text-sm text-duo-muted">
            Tidak ada kesalahan menunggu — kerja bagus!
          </p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {kesalahan.map((k) => (
              <li
                key={`${k.category}-${k.topik}`}
                className="rounded-xl border-2 border-duo-red/40 bg-duo-red/10 px-3 py-1 font-bold"
              >
                {k.category} · {k.topik}: {k.jumlah}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
