import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-static";

const SITE_URL = "https://www.mastercpns.com";
const OG_IMAGE = `${SITE_URL}/og-image.png`;

export const metadata: Metadata = {
  title: "Bank Soal SKD CPNS 2025 — 220 Contoh Soal TWK, TIU, TKP Gratis",
  description:
    "Latihan soal SKD CPNS gratis: 60 soal TWK, 70 soal TIU, 90 soal TKP. Dilengkapi pembahasan dan simulasi CAT BKN di MasterCPNS.",
  openGraph: {
    type: "website",
    title: "Bank Soal SKD CPNS 2025 — 220 Contoh Soal TWK, TIU, TKP Gratis",
    description:
      "Latihan soal SKD CPNS gratis: 60 soal TWK, 70 soal TIU, 90 soal TKP. Dilengkapi pembahasan dan simulasi CAT BKN di MasterCPNS.",
    url: `${SITE_URL}/bank-soal`,
    siteName: "MasterCPNS",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Bank Soal SKD CPNS MasterCPNS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bank Soal SKD CPNS 2025 — 220 Contoh Soal TWK, TIU, TKP Gratis",
    description:
      "Latihan soal SKD CPNS gratis: 60 soal TWK, 70 soal TIU, 90 soal TKP. Dilengkapi pembahasan dan simulasi CAT BKN di MasterCPNS.",
    images: [OG_IMAGE],
  },
  alternates: { canonical: `${SITE_URL}/bank-soal` },
};

const KATEGORI = [
  {
    slug: "twk",
    kode: "TWK",
    nama: "Tes Wawasan Kebangsaan",
    jumlahSoal: 60,
    topik: ["Pancasila", "UUD 1945", "NKRI & Bhinneka", "Integritas & Nasionalisme", "Bela Negara", "Bahasa Indonesia"],
    warna: "bg-duo-red",
    borderWarna: "border-duo-red/30",
    deskripsi: "Materi kebangsaan, konstitusi, dan karakter bangsa yang menjadi fondasi PNS.",
  },
  {
    slug: "tiu",
    kode: "TIU",
    nama: "Tes Intelegensi Umum",
    jumlahSoal: 70,
    topik: ["Analogi Verbal", "Silogisme", "Penalaran Analitis", "Deret Angka", "Aritmetika & Perbandingan", "Soal Cerita"],
    warna: "bg-duo-blue",
    borderWarna: "border-duo-blue/30",
    deskripsi: "Kemampuan berpikir logis, analitis, numerik, dan verbal.",
  },
  {
    slug: "tkp",
    kode: "TKP",
    nama: "Tes Karakteristik Pribadi",
    jumlahSoal: 90,
    topik: ["Pelayanan Publik", "Jejaring Kerja", "Sosial Budaya", "TIK", "Profesionalisme", "Anti-Radikalisme"],
    warna: "bg-duo-orange",
    borderWarna: "border-duo-orange/30",
    deskripsi: "Sikap dan perilaku sebagai aparatur negara yang berdedikasi.",
  },
];

export default function BankSoalPage() {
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
            className="rounded-2xl bg-duo-green px-3 py-1.5 text-xs font-black uppercase text-white shadow-[0_3px_0_var(--color-duo-green-dark)] transition active:translate-y-0.5 active:shadow-none sm:px-5 sm:py-2 sm:text-sm sm:tracking-wide"
          >
            Daftar Gratis
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-duo-muted" aria-label="Breadcrumb">
          <ol className="flex items-center gap-1">
            <li><Link href="/" className="hover:text-duo-green">Beranda</Link></li>
            <li>/</li>
            <li className="font-semibold text-duo-blue">Bank Soal</li>
          </ol>
        </nav>

        {/* Hero */}
        <section className="mb-10">
          <h1 className="mb-4 text-3xl font-black leading-tight sm:text-4xl">
            Bank Soal SKD CPNS 2025
          </h1>
          <p className="max-w-3xl text-base text-duo-muted sm:text-lg">
            Bank Soal SKD CPNS ini menyajikan 220 contoh soal latihan yang disusun berdasarkan kisi-kisi resmi Seleksi Kompetensi Dasar (SKD) dari Badan Kepegawaian Negara (BKN). Soal mencakup tiga komponen: Tes Wawasan Kebangsaan (TWK), Tes Intelegensi Umum (TIU), dan Tes Karakteristik Pribadi (TKP). Latihan rutin dengan contoh soal serupa terbukti meningkatkan nilai SKD secara signifikan.
          </p>
        </section>

        {/* Kategori Cards */}
        <section className="mb-12">
          <div className="grid gap-6 sm:grid-cols-3">
            {KATEGORI.map((k) => (
              <Link
                key={k.slug}
                href={`/bank-soal/${k.slug}`}
                className="group flex flex-col gap-3 rounded-3xl border-2 border-duo-gray bg-white p-6 transition hover:border-duo-blue hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className={`w-fit rounded-xl px-3 py-1 text-sm font-black text-white ${k.warna}`}>
                    {k.kode}
                  </span>
                  <span className="text-sm font-bold text-duo-muted">{k.jumlahSoal} soal</span>
                </div>
                <h2 className="font-black text-lg group-hover:text-duo-blue">{k.nama}</h2>
                <p className="text-sm text-duo-muted">{k.deskripsi}</p>
                <div className="mt-auto flex flex-wrap gap-1">
                  {k.topik.map((t) => (
                    <span key={t} className="rounded-full bg-duo-gray/40 px-2 py-0.5 text-xs font-semibold text-duo-muted">
                      {t}
                    </span>
                  ))}
                </div>
                <span className="mt-2 text-sm font-black text-duo-blue group-hover:underline">
                  Lihat soal →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* SKD Info Box */}
        <section className="mb-12 rounded-3xl border-2 border-duo-gray bg-duo-gray/10 p-6">
          <h2 className="mb-4 text-xl font-black">Apa itu SKD CPNS?</h2>
          <p className="mb-4 text-sm text-duo-muted">
            Seleksi Kompetensi Dasar (SKD) adalah tahap pertama seleksi CPNS yang diselenggarakan secara nasional menggunakan Computer Assisted Test (CAT) oleh BKN. SKD terdiri dari 110 soal yang harus diselesaikan dalam 100 menit.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border-2 border-duo-red/30 bg-white p-4 text-center">
              <p className="text-lg font-black text-duo-red">TWK</p>
              <p className="text-sm font-bold">30 soal</p>
              <p className="text-xs text-duo-muted">Passing grade: <strong>65</strong></p>
            </div>
            <div className="rounded-2xl border-2 border-duo-blue/30 bg-white p-4 text-center">
              <p className="text-lg font-black text-duo-blue">TIU</p>
              <p className="text-sm font-bold">35 soal</p>
              <p className="text-xs text-duo-muted">Passing grade: <strong>80</strong></p>
            </div>
            <div className="rounded-2xl border-2 border-duo-orange/30 bg-white p-4 text-center">
              <p className="text-lg font-black text-duo-orange">TKP</p>
              <p className="text-sm font-bold">45 soal</p>
              <p className="text-xs text-duo-muted">Passing grade: <strong>166</strong></p>
            </div>
          </div>
          <p className="mt-4 text-xs text-duo-muted">
            Total nilai minimum SKD: <strong>311</strong>. Setiap komponen harus memenuhi passing grade masing-masing.
          </p>
        </section>

        {/* CTA Card */}
        <section className="rounded-3xl border-2 border-duo-green bg-duo-green/5 p-8 text-center">
          <h2 className="mb-2 text-2xl font-black">Ingin latihan lebih?</h2>
          <p className="mb-6 text-duo-muted">
            Daftar gratis di MasterCPNS — 2.200+ soal, XP, streak, simulasi CAT BKN. Belajar seperti main game, capai passing grade SKD-mu!
          </p>
          <Link
            href="/daftar"
            className="inline-block rounded-2xl bg-duo-green px-10 py-3 font-black uppercase tracking-wide text-white shadow-[0_4px_0_var(--color-duo-green-dark)] transition active:translate-y-1 active:shadow-none"
          >
            Daftar Gratis Sekarang →
          </Link>
        </section>
      </div>

      <footer className="border-t-2 border-duo-gray py-8 mt-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 text-center text-sm text-duo-muted">
          <div className="flex flex-wrap justify-center gap-4 font-bold">
            <Link href="/" className="hover:text-duo-green">Beranda</Link>
            <Link href="/program-afiliasi" className="hover:text-duo-green">Program Afiliasi</Link>
            <Link href="/daftar" className="hover:text-duo-blue">Daftar Gratis</Link>
          </div>
          <p>MasterCPNS — teman belajar SKD-mu. Bukan aplikasi resmi BKN.</p>
        </div>
      </footer>
    </main>
  );
}
