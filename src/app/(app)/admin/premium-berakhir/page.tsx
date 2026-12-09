import { getDb } from "@/db";
import { tautanWa } from "@/lib/wa";
import { premiumSudahBerakhir } from "@/server/services/admin";

export default async function PremiumBerakhirPage() {
  const daftar = await premiumSudahBerakhir(getDb());
  // eslint-disable-next-line -- Date.now() is safe in async Server Components
  const now = Date.now();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black">Premium Sudah Berakhir</h1>
        <p className="text-sm text-duo-muted">
          Pengguna yang pernah premium tapi sudah kedaluwarsa ({daftar.length} pengguna)
        </p>
      </div>

      {daftar.length === 0 ? (
        <p className="text-duo-muted">Belum ada pengguna premium yang kedaluwarsa.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {daftar.map((u) => {
            const hariLalu = Math.floor(
              (now - u.premiumUntil.getTime()) / (1000 * 60 * 60 * 24),
            );
            const pesan =
              `Halo ${u.displayName}! Premium MasterCPNS kamu sudah berakhir ${hariLalu} hari yang lalu. ` +
              `Yuk perpanjang sekarang dan lanjutkan persiapan SKD-mu! https://www.mastercpns.com/premium`;
            return (
              <li
                key={u.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-duo-gray px-4 py-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold">{u.displayName}</p>
                  <p className="text-sm text-duo-muted">{u.email}</p>
                  <p className="text-sm text-duo-muted">
                    Berakhir: {u.premiumUntil.toLocaleDateString("id-ID")}{" "}
                    <span className="font-bold text-duo-red">({hariLalu} hari lalu)</span>
                  </p>
                </div>
                {u.whatsappNumber ? (
                  <a
                    href={tautanWa(u.whatsappNumber.replace(/\D/g, ""), pesan)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-2xl bg-[#25D366] px-4 py-2 text-sm font-black text-white shadow-[0_3px_0_#1da851] transition active:translate-y-0.5 active:shadow-none"
                  >
                    Chat WA
                  </a>
                ) : (
                  <span className="shrink-0 text-xs text-duo-muted italic">Tidak ada nomor WA</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
