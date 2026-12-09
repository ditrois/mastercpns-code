import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-static";

const SITE_URL = "https://www.mastercpns.com";
const OG_IMAGE = `${SITE_URL}/og-image.png`;

type Kategori = "twk" | "tiu" | "tkp";

interface KategoriInfo {
  kode: string;
  namaLengkap: string;
  jumlahSoal: number;
  jumlahSoalSkd: number;
  ambangLulus: number;
  warna: string;
  warnaText: string;
  topik: { slug: string; nama: string; jumlah: number; deskripsi: string }[];
  deskripsi: string;
  infoPenilaian: string;
  metaTitle: string;
  metaDescription: string;
}

const KATEGORI_MAP: Record<Kategori, KategoriInfo> = {
  twk: {
    kode: "TWK",
    namaLengkap: "Tes Wawasan Kebangsaan",
    jumlahSoal: 60,
    jumlahSoalSkd: 30,
    ambangLulus: 65,
    warna: "bg-duo-red",
    warnaText: "text-duo-red",
    metaTitle: "Soal TWK CPNS 2025 — 60 Contoh Soal Tes Wawasan Kebangsaan Gratis",
    metaDescription:
      "60 contoh soal TWK CPNS 2025 gratis: Pancasila, UUD 1945, NKRI, Bhinneka, Bela Negara, Bahasa Indonesia. Disusun sesuai kisi-kisi SKD BKN.",
    deskripsi:
      "Tes Wawasan Kebangsaan (TWK) mengukur pengetahuan dan pemahaman peserta tentang nilai-nilai kebangsaan, konstitusi, dan nasionalisme. Dalam SKD, terdapat 30 soal TWK dengan nilai benar +5 dan salah 0.",
    infoPenilaian:
      "Nilai benar: +5 per soal. Nilai salah: 0. Passing grade: 65. Total poin maksimum TWK: 150.",
    topik: [
      { slug: "pancasila", nama: "Pancasila", jumlah: 10, deskripsi: "Sejarah, sila-sila, dan pengamalan Pancasila" },
      { slug: "uud-1945", nama: "UUD 1945", jumlah: 10, deskripsi: "Pasal-pasal, amendemen, dan lembaga negara" },
      { slug: "nkri-bhinneka", nama: "NKRI & Bhinneka Tunggal Ika", jumlah: 10, deskripsi: "Wawasan nusantara, semboyan, dan persatuan bangsa" },
      { slug: "integritas-nasionalisme", nama: "Integritas & Nasionalisme", jumlah: 10, deskripsi: "Nilai antikorupsi, patriotisme, dan integritas ASN" },
      { slug: "bela-negara", nama: "Bela Negara", jumlah: 10, deskripsi: "UU pertahanan, bentuk bela negara, ancaman NKRI" },
      { slug: "bahasa-indonesia", nama: "Bahasa Indonesia", jumlah: 10, deskripsi: "Ejaan, tata bahasa, dan kalimat efektif" },
    ],
  },
  tiu: {
    kode: "TIU",
    namaLengkap: "Tes Intelegensi Umum",
    jumlahSoal: 70,
    jumlahSoalSkd: 35,
    ambangLulus: 80,
    warna: "bg-duo-blue",
    warnaText: "text-duo-blue",
    metaTitle: "Soal TIU CPNS 2025 — 70 Contoh Soal Tes Intelegensi Umum Gratis",
    metaDescription:
      "70 contoh soal TIU CPNS 2025 gratis: analogi, silogisme, penalaran analitis, deret angka, aritmetika, soal cerita. Berlatih sesuai kisi-kisi SKD.",
    deskripsi:
      "Tes Intelegensi Umum (TIU) mengukur kemampuan berpikir logis, analitis, numerik, dan verbal peserta. Dalam SKD terdapat 35 soal TIU dengan nilai benar +5 dan salah 0.",
    infoPenilaian:
      "Nilai benar: +5 per soal. Nilai salah: 0. Passing grade: 80. Total poin maksimum TIU: 175.",
    topik: [
      { slug: "analogi", nama: "Analogi Verbal", jumlah: 10, deskripsi: "Hubungan antara dua pasang kata atau konsep" },
      { slug: "silogisme", nama: "Silogisme", jumlah: 10, deskripsi: "Penarikan kesimpulan dari dua premis logis" },
      { slug: "penalaran-analitis", nama: "Penalaran Analitis", jumlah: 10, deskripsi: "Masalah urutan, posisi, dan kondisi logis" },
      { slug: "deret-angka", nama: "Deret Angka", jumlah: 10, deskripsi: "Pola aritmetika, geometri, dan campuran" },
      { slug: "aritmetika-perbandingan", nama: "Aritmetika & Perbandingan", jumlah: 15, deskripsi: "Persentase, rasio, rata-rata, dan laju" },
      { slug: "soal-cerita", nama: "Soal Cerita", jumlah: 15, deskripsi: "Masalah matematika dalam konteks kehidupan nyata" },
    ],
  },
  tkp: {
    kode: "TKP",
    namaLengkap: "Tes Karakteristik Pribadi",
    jumlahSoal: 90,
    jumlahSoalSkd: 45,
    ambangLulus: 166,
    warna: "bg-duo-orange",
    warnaText: "text-duo-orange",
    metaTitle: "Soal TKP CPNS 2025 — 90 Contoh Soal Tes Karakteristik Pribadi Gratis",
    metaDescription:
      "90 contoh soal TKP CPNS 2025 gratis: pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti-radikalisme. Latihan SKD BKN.",
    deskripsi:
      "Tes Karakteristik Pribadi (TKP) mengukur sikap dan perilaku peserta sebagai calon aparatur negara. Setiap soal memiliki 5 pilihan dengan bobot 1–5. Dalam SKD terdapat 45 soal TKP.",
    infoPenilaian:
      "Bobot jawaban: 1–5 per soal. Tidak ada jawaban salah. Passing grade: 166. Skor tertinggi (semua bobot 5): 225.",
    topik: [
      { slug: "pelayanan-publik", nama: "Pelayanan Publik", jumlah: 15, deskripsi: "Orientasi layanan prima kepada masyarakat" },
      { slug: "jejaring-kerja", nama: "Jejaring Kerja", jumlah: 15, deskripsi: "Kolaborasi, koordinasi, dan kerja tim" },
      { slug: "sosial-budaya", nama: "Sosial Budaya", jumlah: 15, deskripsi: "Toleransi, keberagaman, dan kepekaan budaya" },
      { slug: "tik", nama: "Teknologi Informasi", jumlah: 15, deskripsi: "Literasi digital, keamanan data, dan adaptasi teknologi" },
      { slug: "profesionalisme", nama: "Profesionalisme", jumlah: 15, deskripsi: "Integritas, disiplin, dan etos kerja ASN" },
      { slug: "anti-radikalisme", nama: "Anti-Radikalisme", jumlah: 15, deskripsi: "Wawasan moderat, toleransi, dan cinta NKRI" },
    ],
  },
};

export function generateStaticParams() {
  return [{ kategori: "twk" }, { kategori: "tiu" }, { kategori: "tkp" }];
}

export async function generateMetadata(props: {
  params: Promise<{ kategori: string }>;
}): Promise<Metadata> {
  const { kategori } = await props.params;
  if (!(kategori in KATEGORI_MAP)) return {};
  const info = KATEGORI_MAP[kategori as Kategori];
  return {
    title: info.metaTitle,
    description: info.metaDescription,
    openGraph: {
      type: "website",
      title: info.metaTitle,
      description: info.metaDescription,
      url: `${SITE_URL}/bank-soal/${kategori}`,
      siteName: "MasterCPNS",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: info.metaTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: info.metaTitle,
      description: info.metaDescription,
      images: [OG_IMAGE],
    },
    alternates: { canonical: `${SITE_URL}/bank-soal/${kategori}` },
  };
}

export default async function KategoriPage(props: {
  params: Promise<{ kategori: string }>;
}) {
  const { kategori } = await props.params;
  if (!(kategori in KATEGORI_MAP)) notFound();
  const info = KATEGORI_MAP[kategori as Kategori];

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
            <li><Link href="/bank-soal" className="hover:text-duo-green">Bank Soal</Link></li>
            <li>/</li>
            <li className="font-semibold text-duo-blue">{info.kode}</li>
          </ol>
        </nav>

        {/* Hero */}
        <section className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <span className={`rounded-xl px-3 py-1 text-sm font-black text-white ${info.warna}`}>
              {info.kode}
            </span>
          </div>
          <h1 className="mb-4 text-3xl font-black leading-tight sm:text-4xl">
            Soal {info.kode} CPNS 2025 — {info.jumlahSoal} Contoh Soal {info.namaLengkap} Gratis
          </h1>
          <p className="max-w-3xl text-base text-duo-muted sm:text-lg">
            {info.deskripsi}
          </p>
        </section>

        {/* Info Box */}
        <section className="mb-10 rounded-3xl border-2 border-duo-gray bg-duo-gray/10 p-6">
          <h2 className="mb-3 text-lg font-black">Informasi {info.kode} dalam SKD</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-4 text-center">
              <p className="text-2xl font-black">{info.jumlahSoalSkd}</p>
              <p className="text-sm text-duo-muted">Soal dalam SKD</p>
            </div>
            <div className="rounded-2xl bg-white p-4 text-center">
              <p className={`text-2xl font-black ${info.warnaText}`}>{info.ambangLulus}</p>
              <p className="text-sm text-duo-muted">Passing grade</p>
            </div>
            <div className="rounded-2xl bg-white p-4 text-center">
              <p className="text-2xl font-black">{info.jumlahSoal}</p>
              <p className="text-sm text-duo-muted">Contoh soal di sini</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-duo-muted">{info.infoPenilaian}</p>
        </section>

        {/* Topic Grid */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-black">Pilih Topik {info.kode}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {info.topik.map((t) => (
              <Link
                key={t.slug}
                href={`/bank-soal/${kategori}/${t.slug}`}
                className="group flex flex-col gap-2 rounded-3xl border-2 border-duo-gray bg-white p-5 transition hover:border-duo-blue hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-black group-hover:text-duo-blue">{t.nama}</h3>
                  <span className="text-xs font-bold text-duo-muted">{t.jumlah} soal</span>
                </div>
                <p className="text-sm text-duo-muted">{t.deskripsi}</p>
                <span className="mt-auto text-xs font-black text-duo-blue group-hover:underline">
                  Lihat soal →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-3xl border-2 border-duo-green bg-duo-green/5 p-8 text-center">
          <h2 className="mb-2 text-2xl font-black">Latihan lebih banyak soal {info.kode}?</h2>
          <p className="mb-6 text-duo-muted">
            MasterCPNS punya 2.200+ soal {info.kode}, TIU, dan TKP dengan pembahasan lengkap, simulasi CAT BKN, XP &amp; streak harian. Gratis untuk mulai!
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
            <Link href="/bank-soal" className="hover:text-duo-green">Bank Soal</Link>
            <Link href="/daftar" className="hover:text-duo-blue">Daftar Gratis</Link>
          </div>
          <p>MasterCPNS — teman belajar SKD-mu. Bukan aplikasi resmi BKN.</p>
        </div>
      </footer>
    </main>
  );
}
