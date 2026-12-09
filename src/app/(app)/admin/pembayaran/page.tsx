import { getDb } from "@/db";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatRupiah, PAKET } from "@/lib/harga";
import {
  setujuiPembayaranAction,
  tolakPembayaranAction,
} from "@/server/actions/admin";
import { daftarPembayaran } from "@/server/services/admin";
import { HapusPembayaranButton } from "./hapus-pembayaran-button";

export default async function AdminPembayaranPage() {
  const { pending, riwayat } = await daftarPembayaran(getDb());

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-2xl font-black">
          Pembayaran Menunggu ({pending.length})
        </h1>
        {pending.length === 0 ? (
          <p className="mt-2 text-duo-muted" data-testid="pending-kosong">
            Tidak ada pembayaran menunggu verifikasi.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3" data-testid="daftar-pending">
            {pending.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-duo-gray px-4 py-3"
              >
                <div className="flex-1">
                  <p className="font-extrabold">
                    {p.displayName}{" "}
                    <span className="font-normal text-duo-muted">
                      ({p.email})
                    </span>
                  </p>
                  <p className="text-sm text-duo-muted">
                    {(p.paket in PAKET ? PAKET[p.paket as keyof typeof PAKET].nama : "Tahunan")} · {formatRupiah(p.amount + p.kodeUnik)}{" "}
                    <span className="font-bold text-duo-orange">(+{p.kodeUnik})</span>{" "}
                    · {p.createdAt.toLocaleString("id-ID")}
                  </p>
                </div>
                <form action={setujuiPembayaranAction}>
                  <input type="hidden" name="paymentId" value={p.id} />
                  <Button type="submit" data-testid={`setujui-${p.email}`}>
                    Setujui
                  </Button>
                </form>
                <form action={tolakPembayaranAction}>
                  <input type="hidden" name="paymentId" value={p.id} />
                  <Button type="submit" variant="danger">
                    Tolak
                  </Button>
                </form>
                <HapusPembayaranButton paymentId={p.id} email={p.email} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-black">Riwayat Verifikasi</h2>
        {riwayat.length === 0 ? (
          <p className="mt-2 text-duo-muted">Belum ada.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {riwayat.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-duo-gray px-3 py-2"
              >
                <span>
                  {p.email} · {(p.paket in PAKET ? PAKET[p.paket as keyof typeof PAKET].nama : "Tahunan")} · {formatRupiah(p.amount)}
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-black uppercase",
                      p.status === "approved"
                        ? "text-duo-green"
                        : "text-duo-red",
                    )}
                  >
                    {p.status === "approved" ? "disetujui" : "ditolak"}
                  </span>
                  <HapusPembayaranButton paymentId={p.id} email={p.email} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
