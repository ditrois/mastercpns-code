import Link from "next/link";
import { IconCheck, IconMessageCircle, IconPeople, IconStar } from "@/components/icons";
import { formatRupiah, PAKET } from "@/lib/harga";
import { nomorWaAdmin, tautanWa } from "@/lib/wa";

// Komisi afiliasi default 20% (lihat kolom affiliates.rate default 0.20).
const KOMISI_DEFAULT = 0.2;
const komisi = (harga: number) => formatRupiah(Math.round(harga * KOMISI_DEFAULT));

const LANGKAH = [
  {
    nomor: "1",
    judul: "Daftar & Tunggu Approval",
    deskripsi:
      "Buat akun MasterCPNS lalu daftar ke program afiliasi. Admin menyetujui dalam 1×24 jam.",
  },
  {
    nomor: "2",
    judul: "Bagikan Link Referralmu",
    deskripsi:
      "Setelah disetujui, kamu mendapat link unik. Bagikan ke teman, grup WhatsApp, medsos, atau channel-mu.",
  },
  {
    nomor: "3",
    judul: "Komisi Masuk Otomatis",
    deskripsi:
      "Setiap kali temanmu berlangganan Premium lewat linkmu, komisi 20% langsung masuk ke saldo afiliasimu.",
  },
  {
    nomor: "4",
    judul: "Tarik Kapan Saja",
    deskripsi:
      "Ajukan penarikan ke rekening bank pilihan. Diproses admin dalam 1×24 jam kerja.",
  },
];

const FAQ = [
  {
    tanya: "Berapa komisi yang saya dapat?",
    jawab:
      `20% dari setiap penjualan paket Premium yang berhasil lewat link referralmu. ` +
      `Paket tahunan ${formatRupiah(PAKET.tahunan.harga)} → ${komisi(PAKET.tahunan.harga)} per penjualan; ` +
      `paket bulanan ${formatRupiah(PAKET.bulanan.harga)} → ${komisi(PAKET.bulanan.harga)} per penjualan.`,
  },
  {
    tanya: "Apakah ada batas penghasilan?",
    jawab:
      "Tidak ada batas. Semakin banyak teman yang mendaftar lewat linkmu, semakin besar komisimu.",
  },
  {
    tanya: "Kapan komisi dikreditkan?",
    jawab:
      "Segera setelah admin memverifikasi pembayaran temanmu (biasanya 5 menit–1 jam setelah transfer).",
  },
  {
    tanya: "Berapa minimal penarikan?",
    jawab:
      "Tidak ada minimal penarikan. Kamu bisa menarik berapa pun yang ada di saldo afiliasimu.",
  },
  {
    tanya: "Siapa yang bisa jadi afiliasi?",
    jawab:
      "Siapa saja yang sudah punya akun MasterCPNS dan disetujui admin. Tidak perlu jumlah follower minimum.",
  },
];

export default function ProgramAfiliasiPage() {
  const pesanWa = "Halo Admin MasterCPNS! Saya tertarik bergabung program afiliasi. Boleh info lebih lanjut?";

  return (
    <main className="flex-1">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" className="text-xl font-black tracking-tight text-duo-green sm:text-2xl">
          MasterCPNS
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/masuk" className="text-xs font-bold text-duo-blue sm:text-sm">
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="rounded-2xl bg-duo-green px-3 py-1.5 text-xs font-black uppercase text-white shadow-[0_3px_0_var(--color-duo-green-dark)] transition active:translate-y-0.5 active:shadow-none sm:px-5 sm:py-2 sm:text-sm"
          >
            Daftar Gratis
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-16 text-center">
        <div className="flex items-center gap-1.5 rounded-full bg-duo-green/10 px-4 py-1.5 text-sm font-bold text-duo-green">
          <IconPeople className="h-4 w-4" /> Program Afiliasi MasterCPNS
        </div>
        <h1 className="max-w-2xl text-4xl font-black leading-tight sm:text-5xl">
          Ajak Teman, <span className="text-duo-green">Dapat Komisi</span>
        </h1>
        <p className="max-w-xl text-lg text-duo-muted">
          Bagikan link referralmu dan dapatkan komisi <strong>20%</strong> setiap kali temanmu berlangganan Premium MasterCPNS.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/afiliasi"
            className="rounded-2xl bg-duo-green px-10 py-4 text-lg font-black uppercase tracking-wide text-white shadow-[0_5px_0_var(--color-duo-green-dark)] transition active:translate-y-1 active:shadow-none"
          >
            Daftar Jadi Afiliasi
          </Link>
          <Link
            href={tautanWa(nomorWaAdmin(), pesanWa)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-2xl border-2 border-[#25D366] px-8 py-3.5 font-black text-[#25D366] transition hover:bg-[#25D366]/10"
          >
            <IconMessageCircle className="h-5 w-5" /> Tanya via WhatsApp
          </Link>
        </div>
      </section>

      {/* Highlight angka */}
      <section className="border-y-2 border-duo-gray py-10">
        <div className="mx-auto grid max-w-3xl grid-cols-3 gap-4 px-6 text-center">
          <div>
            <p className="text-3xl font-black text-duo-green">20%</p>
            <p className="text-sm font-bold text-duo-muted">Komisi per penjualan</p>
          </div>
          <div>
            <p className="text-3xl font-black text-duo-blue">5 menit–1 jam</p>
            <p className="text-sm font-bold text-duo-muted">Verifikasi pembayaran</p>
          </div>
          <div>
            <p className="text-3xl font-black text-duo-yellow">Rp 0</p>
            <p className="text-sm font-bold text-duo-muted">Biaya bergabung</p>
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <h2 className="mb-10 text-center text-3xl font-black">Cara Kerjanya</h2>
        <div className="flex flex-col gap-6">
          {LANGKAH.map((l) => (
            <div key={l.nomor} className="flex gap-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-duo-green text-lg font-black text-white">
                {l.nomor}
              </div>
              <div>
                <h3 className="font-black">{l.judul}</h3>
                <p className="mt-1 text-sm text-duo-muted">{l.deskripsi}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Keuntungan */}
      <section className="bg-duo-gray/20 py-16">
        <div className="mx-auto w-full max-w-3xl px-6">
          <h2 className="mb-8 text-center text-3xl font-black">Kenapa Jadi Afiliasi MasterCPNS?</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              "Komisi 20% — tertinggi di kategori edukasi CPNS",
              "Tidak ada modal — cukup akun MasterCPNS gratis",
              "Komisi dikreditkan otomatis setelah pembayaran terverifikasi",
              "Tarik ke rekening bank kapan saja tanpa batas minimal",
              "Dashboard real-time: pantau komisi hari ini & minggu ini",
              "Support admin via WhatsApp — siap bantu pertanyaanmu",
            ].map((b) => (
              <div key={b} className="flex items-start gap-3 rounded-2xl border-2 border-duo-gray bg-white p-4">
                <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-duo-green" />
                <p className="text-sm font-semibold">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <h2 className="mb-8 text-center text-3xl font-black">Pertanyaan Umum</h2>
        <div className="flex flex-col gap-4">
          {FAQ.map((f) => (
            <div key={f.tanya} className="rounded-2xl border-2 border-duo-gray p-5">
              <p className="font-black">{f.tanya}</p>
              <p className="mt-2 text-sm text-duo-muted">{f.jawab}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-duo-green/5 py-16">
        <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-6 text-center">
          <IconStar className="h-12 w-12 text-duo-yellow" />
          <h2 className="text-3xl font-black">Siap Mulai Menghasilkan?</h2>
          <p className="text-duo-muted">
            Daftar sekarang, gratis. Mulai bagikan linkmu dan komisi mengalir.
          </p>
          <Link
            href="/afiliasi"
            className="rounded-2xl bg-duo-green px-12 py-4 text-lg font-black uppercase tracking-wide text-white shadow-[0_5px_0_var(--color-duo-green-dark)] transition active:translate-y-1 active:shadow-none"
          >
            Daftar Jadi Afiliasi
          </Link>
        </div>
      </section>

      <footer className="border-t-2 border-duo-gray py-6 text-center text-sm text-duo-muted">
        MasterCPNS — teman belajar SKD-mu. Bukan aplikasi resmi BKN.
      </footer>
    </main>
  );
}
