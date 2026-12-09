import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatRupiah } from "@/lib/harga";
import { getDb } from "@/db";
import {
  prosesPenarikanAction,
  setujuiAfiliasiAction,
} from "@/server/actions/affiliate";
import { daftarAfiliasi, daftarPenarikan } from "@/server/services/affiliate";
import { UbahRateForm } from "./ubah-rate-form";

export default async function AdminAfiliasiPage() {
  const db = getDb();
  const [afiliasi, penarikan] = await Promise.all([
    daftarAfiliasi(db),
    daftarPenarikan(db),
  ]);
  const menunggu = afiliasi.filter((a) => !a.approvedAt);
  const disetujui = afiliasi.filter((a) => a.approvedAt);

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-2xl font-black">
          Afiliasi Menunggu ({menunggu.length})
        </h1>
        {menunggu.length === 0 ? (
          <p className="mt-2 text-duo-muted">
            Tidak ada pendaftaran menunggu.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {menunggu.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-duo-gray px-4 py-3"
              >
                <div className="flex-1">
                  <p className="font-extrabold">
                    {a.displayName}{" "}
                    <span className="font-normal text-duo-muted">
                      ({a.email})
                    </span>
                  </p>
                  <p className="text-sm text-duo-muted">
                    Mendaftar {a.createdAt.toLocaleString("id-ID")}
                  </p>
                </div>
                <form action={setujuiAfiliasiAction}>
                  <input type="hidden" name="affiliateId" value={a.id} />
                  <Button type="submit" data-testid={`setujui-afiliasi-${a.email}`}>
                    Setujui
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-black">
          Afiliasi Aktif ({disetujui.length})
        </h2>
        {disetujui.length === 0 ? (
          <p className="mt-2 text-duo-muted">Belum ada afiliasi aktif.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b-2 border-duo-gray text-xs font-black uppercase text-duo-muted">
                  <th className="px-3 py-2">Nama</th>
                  <th className="px-3 py-2">Kode</th>
                  <th className="px-3 py-2">Referral</th>
                  <th className="px-3 py-2">Rate</th>
                  <th className="px-3 py-2">Total Komisi</th>
                  <th className="px-3 py-2">Sudah Ditarik</th>
                </tr>
              </thead>
              <tbody>
                {disetujui.map((a) => (
                  <tr key={a.id} className="border-b border-duo-gray">
                    <td className="px-3 py-2 font-extrabold">
                      {a.displayName}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">{a.code}</td>
                    <td className="px-3 py-2 font-black" data-testid={`referral-${a.email}`}>
                      {a.totalReferral}
                    </td>
                    <td className="px-3 py-2">
                      <UbahRateForm
                        affiliateId={a.id}
                        ratePersen={Math.round(Number(a.rate) * 100)}
                        email={a.email}
                      />
                    </td>
                    <td className="px-3 py-2">
                      {formatRupiah(a.totalEarned)}
                    </td>
                    <td className="px-3 py-2">
                      {formatRupiah(a.totalWithdrawn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-black">
          Permintaan Penarikan ({penarikan.length})
        </h2>
        {penarikan.length === 0 ? (
          <p className="mt-2 text-duo-muted">Belum ada permintaan.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {penarikan.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-duo-gray px-4 py-3"
              >
                <div className="flex-1">
                  <p className="font-extrabold">
                    {p.displayName} · {formatRupiah(p.amount)}
                  </p>
                  <p className="text-sm text-duo-muted">
                    {p.bankName} · {p.accountNumber} · a.n. {p.accountName}
                  </p>
                </div>
                <span
                  className={cn(
                    "font-black uppercase",
                    p.status === "processed"
                      ? "text-duo-green"
                      : "text-duo-orange",
                  )}
                >
                  {p.status === "processed" ? "diproses" : "menunggu"}
                </span>
                {p.status === "pending" && (
                  <form action={prosesPenarikanAction}>
                    <input type="hidden" name="withdrawalId" value={p.id} />
                    <Button type="submit">Proses</Button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
