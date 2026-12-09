import Link from "next/link";
import { getDb } from "@/db";
import { formatRupiah } from "@/lib/harga";
import { statistikAdmin } from "@/server/services/admin";

export default async function AdminRingkasanPage() {
  const stat = await statistikAdmin(getDb());

  const konversiPremium =
    stat.totalPengguna > 0
      ? ((stat.premiumAktif / stat.totalPengguna) * 100).toFixed(1)
      : "0.0";
  const persenLulus =
    stat.totalTryout > 0
      ? ((stat.tryoutLulus / stat.totalTryout) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-black">Dashboard Admin</h1>
        <p className="text-sm text-duo-muted">Ringkasan kondisi aplikasi saat ini</p>
      </div>

      {/* Pengguna */}
      <section>
        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-duo-muted">
          Pengguna
        </h2>
        <div className="grid gap-3 sm:grid-cols-3" data-testid="statistik-admin">
          <StatKartu
            nilai={stat.totalPengguna.toLocaleString("id-ID")}
            label="Total pengguna"
            warna="text-duo-blue"
          />
          <StatKartu
            nilai={`+${stat.penggunaBaru7Hari}`}
            label="Baru 7 hari terakhir"
            warna="text-duo-green"
          />
          <StatKartu
            nilai={`${stat.premiumAktif} (${konversiPremium}%)`}
            label="Premium aktif"
            warna="text-duo-yellow"
          />
        </div>
      </section>

      {/* Aktivitas Pengguna */}
      <section>
        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-duo-muted">
          Aktivitas Pengguna
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatKartu
            nilai={stat.aktif24Jam.toLocaleString("id-ID")}
            label="Aktif 24 jam terakhir"
            warna="text-duo-green"
          />
          <StatKartu
            nilai={stat.aktif7Hari.toLocaleString("id-ID")}
            label="Aktif 7 hari terakhir"
            warna="text-duo-blue"
          />
          <StatKartu
            nilai={stat.aktif30Hari.toLocaleString("id-ID")}
            label="Aktif 30 hari terakhir"
            warna="text-duo-purple"
          />
        </div>
      </section>

      {/* Pembayaran */}
      <section>
        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-duo-muted">
          Pembayaran
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatKartu
            nilai={formatRupiah(stat.pendapatan)}
            label="Total pendapatan (disetujui)"
            warna="text-duo-green"
          />
          <StatKartu
            nilai={String(stat.pembayaranPending)}
            label="Menunggu verifikasi"
            warna={stat.pembayaranPending > 0 ? "text-duo-orange" : "text-duo-muted"}
            aksi={
              stat.pembayaranPending > 0 ? (
                <Link
                  href="/admin/pembayaran"
                  className="mt-2 inline-block text-xs font-bold text-duo-blue underline"
                >
                  Lihat & verifikasi →
                </Link>
              ) : undefined
            }
          />
        </div>
      </section>

      {/* Bank soal & tryout */}
      <section>
        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-duo-muted">
          Konten & Aktivitas
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatKartu
            nilai={String(stat.soalPerKategori.TWK)}
            label="Soal TWK"
            warna="text-duo-blue"
          />
          <StatKartu
            nilai={String(stat.soalPerKategori.TIU)}
            label="Soal TIU"
            warna="text-duo-purple"
          />
          <StatKartu
            nilai={String(stat.soalPerKategori.TKP)}
            label="Soal TKP"
            warna="text-duo-orange"
          />
          <StatKartu
            nilai={`${stat.totalTryout} (${persenLulus}% lulus)`}
            label="Tryout selesai"
            warna="text-duo-green"
          />
        </div>
      </section>

      {/* Aksi cepat */}
      <section>
        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-duo-muted">
          Aksi Cepat
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/pembayaran"
            className="rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:border-duo-blue"
          >
            💳 Verifikasi Pembayaran
          </Link>
          <Link
            href="/admin/pengguna"
            className="rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:border-duo-blue"
          >
            👥 Kelola Pengguna
          </Link>
          <Link
            href="/admin/lisensi-grup"
            className="rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:border-duo-blue"
          >
            🏢 Lisensi Grup
          </Link>
          <Link
            href="/admin/afiliasi"
            className="rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:border-duo-blue"
          >
            Afiliasi
          </Link>
          <Link
            href="/admin/borongan"
            className="rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:border-duo-blue"
            data-testid="nav-admin-borongan"
          >
            Pesanan Borongan
          </Link>
          <Link
            href="/admin/premium-akan-berakhir"
            className="rounded-2xl border-2 border-duo-orange/40 bg-duo-orange/5 px-4 py-2 text-sm font-bold hover:border-duo-orange"
          >
            ⏰ Premium Mau Berakhir
          </Link>
          <Link
            href="/admin/premium-berakhir"
            className="rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:border-duo-blue"
          >
            Premium Sudah Berakhir
          </Link>
        </div>
      </section>
    </div>
  );
}

function StatKartu({
  nilai,
  label,
  warna,
  aksi,
}: {
  nilai: string;
  label: string;
  warna: string;
  aksi?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border-2 border-duo-gray p-4">
      <p className={`text-xl font-black ${warna}`}>{nilai}</p>
      <p className="text-xs font-bold uppercase text-duo-muted">{label}</p>
      {aksi}
    </div>
  );
}
