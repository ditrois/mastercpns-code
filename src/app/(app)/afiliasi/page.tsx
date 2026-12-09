import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { IconPeople } from "@/components/icons";
import { getDb } from "@/db";
import { formatRupiah } from "@/lib/harga";
import { daftarAfiliasiAction } from "@/server/actions/affiliate";
import { getCurrentUser } from "@/server/auth/current-user";
import { getAfiliasi, jumlahReferral, komisiPeriode, saldoAfiliasi, setujuiAfiliasi } from "@/server/services/affiliate";
import { KopikanLink } from "./kopikan-link";
import { UbahKodeForm } from "./ubah-kode-form";

export default async function AfiliasiPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const db = getDb();
  let afiliasi = await getAfiliasi(db, user.id);

  if (!afiliasi) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 text-center">
        <IconPeople className="h-16 w-16 text-duo-blue" />
        <h1 className="text-2xl font-black">Program Afiliasi</h1>
        <p className="text-duo-muted">
          Daftar sebagai reseller, dapat komisi 20% per penjualan. Ajak
          temanmu berlangganan Premium lewat kode referalmu dan komisi
          langsung masuk ke saldomu.
        </p>
        <form action={daftarAfiliasiAction}>
          <Button type="submit" data-testid="daftar-afiliasi">
            Daftar Jadi Afiliasi
          </Button>
        </form>
      </div>
    );
  }

  // Afiliasi lama sebelum auto-approve: setujui sekarang juga
  if (!afiliasi.approvedAt) {
    await setujuiAfiliasi(db, afiliasi.id);
    afiliasi = { ...afiliasi, approvedAt: new Date() };
  }

  const [saldo, periode, totalReferral] = await Promise.all([
    saldoAfiliasi(db, user.id),
    komisiPeriode(db, afiliasi.id),
    jumlahReferral(db, afiliasi.id),
  ]);

  const linkReferral = `https://www.mastercpns.com?ref=${afiliasi.code}`;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 text-center">
      <h1 className="text-2xl font-black">Dasbor Afiliasi</h1>

      {/* Link Referral */}
      <div className="flex flex-col gap-2 rounded-2xl border-2 border-duo-blue/30 bg-duo-blue/5 p-4 text-left">
        <p className="text-xs font-bold uppercase text-duo-muted">Link Referralmu</p>
        <KopikanLink link={linkReferral} kode={afiliasi.code} />
      </div>

      {/* Saldo */}
      <div className="flex flex-col gap-3">
        <div className="rounded-2xl border-2 border-duo-green p-4">
          <p className="text-sm font-bold uppercase text-duo-muted">Saldo</p>
          <p className="text-3xl font-black text-duo-green" data-testid="saldo-afiliasi">
            {formatRupiah(saldo.saldo)}
          </p>
        </div>

        {/* Stats grid: 4 items */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-duo-gray p-4">
            <p className="text-xs font-bold uppercase text-duo-muted">Komisi Hari Ini</p>
            <p className="text-xl font-black">{formatRupiah(periode.hariIni)}</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-gray p-4">
            <p className="text-xs font-bold uppercase text-duo-muted">Komisi Minggu Ini</p>
            <p className="text-xl font-black">{formatRupiah(periode.mingguIni)}</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-gray p-4">
            <p className="text-xs font-bold uppercase text-duo-muted">Total Komisi</p>
            <p className="text-xl font-black">{formatRupiah(saldo.totalEarned)}</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-gray p-4">
            <p className="text-xs font-bold uppercase text-duo-muted">Sudah Ditarik</p>
            <p className="text-xl font-black">{formatRupiah(saldo.totalWithdrawn)}</p>
          </div>
        </div>
      </div>

      {/* Referral stat */}
      <div className="rounded-2xl border-2 border-duo-gray p-4">
        <p className="text-sm font-bold uppercase text-duo-muted">Pendaftar via Link</p>
        <p className="text-3xl font-black" data-testid="jumlah-referral">{totalReferral}</p>
        <p className="text-xs text-duo-muted">orang mendaftar menggunakan kode referralmu</p>
      </div>

      <Link href="/afiliasi/tarik">
        <Button className="w-full">Tarik Komisi</Button>
      </Link>

      <UbahKodeForm kodeSekarang={afiliasi.code} />

      <p className="text-sm text-duo-muted">
        Setiap teman yang kamu ajak berlangganan Premium memberimu komisi{" "}
        {Math.round(Number(afiliasi.rate) * 100)}%.
      </p>
    </div>
  );
}
