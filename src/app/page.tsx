import Link from "next/link";
import { IconBook, IconCheck, IconFlame, IconHeart, IconSmartphone, IconStar, IconTrophy, IconXMark } from "@/components/icons";
import { SKD } from "@/lib/constants";
import {
  diskonTahunanPersen,
  formatRupiah,
  hargaTahunanNormal,
  PAKET,
} from "@/lib/harga";

const FITUR = [
  { ikon: <IconBook className="h-8 w-8 text-duo-blue" />, judul: "Pelajaran Singkat", deskripsi: "5 soal per sesi — cocok untuk belajar di sela-sela aktivitas harianmu." },
  { ikon: <IconFlame className="h-8 w-8 text-duo-orange" />, judul: "Streak Harian", deskripsi: "Bangun kebiasaan belajar dengan runtun harian. Misi Freeze mingguan melindungi streak-mu (Premium)." },
  { ikon: <IconStar className="h-8 w-8 text-duo-yellow" />, judul: "Sistem XP & Peringkat", deskripsi: "Kumpulkan XP, naiki papan peringkat mingguan, bersaing dengan sesama peserta CPNS." },
  { ikon: <IconHeart className="h-8 w-8 text-duo-red" />, judul: "Sistem Hati", deskripsi: "3 hati untuk pengguna gratis (pulih 1 jam sekali). Premium: hati tanpa batas — belajar kapan saja." },
  { ikon: <IconTrophy className="h-8 w-8 text-duo-yellow" />, judul: "Simulasi SKD", deskripsi: "Tryout CAT BKN lengkap 110 soal dengan timer server — latih kondisi ujian sesungguhnya." },
  { ikon: <IconSmartphone className="h-8 w-8 text-duo-green" />, judul: "Install sebagai Aplikasi", deskripsi: "Pasang MasterCPNS di layar utama smartphone-mu dan belajar tanpa perlu buka browser." },
];

const TESTIMONI = [
  { nama: "Rizky A.", asal: "Peserta CPNS 2024", teks: "Akhirnya ada aplikasi belajar SKD yang nggak bikin ngantuk. XP dan streak-nya bikin nagih!" },
  { nama: "Dewi S.", asal: "Honorer Daerah", teks: "Soalnya mirip banget sama yang keluar pas ujian. TWK saya naik dari 55 ke 90 dalam sebulan." },
  { nama: "Budi P.", asal: "Fresh Graduate", teks: "Fitur pembahasan per soal sangat membantu. Saya jadi tahu kenapa jawaban saya salah." },
];

const PERBANDINGAN = [
  { fitur: "Soal latihan TWK/TIU/TKP", gratis: true, premium: true },
  { fitur: "Pembahasan tiap soal", gratis: true, premium: true },
  { fitur: "XP, streak & peringkat", gratis: true, premium: true },
  { fitur: "10 unit pertama", gratis: true, premium: true },
  { fitur: "Semua unit (tanpa batas)", gratis: false, premium: true },
  { fitur: "Hati (nyawa belajar)", gratis: "maks 3, +1/jam", premium: "∞ Tanpa batas" },
  { fitur: "Cooldown antar unit", gratis: "1 jam", premium: "Tidak ada" },
  { fitur: "Streak freeze mingguan", gratis: false, premium: true },
];

// Halaman statis (edge-cache) — tanpa cek auth per-permintaan, jadi muat instan.
export const dynamic = "force-static";

export default function Landing() {
  return (
    <main className="flex-1">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <span className="text-xl font-black tracking-tight text-duo-green sm:text-2xl">MasterCPNS</span>
        <div className="flex items-center gap-2">
          <Link
            href="/masuk"
            className="rounded-2xl border-2 border-duo-blue px-3 py-1.5 text-xs font-black uppercase text-duo-blue shadow-[0_3px_0_var(--color-duo-blue)] transition active:translate-y-0.5 active:shadow-none sm:px-5 sm:py-2 sm:text-sm"
          >
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="rounded-2xl border-2 border-duo-green bg-duo-green px-3 py-1.5 text-xs font-black uppercase text-white shadow-[0_3px_0_var(--color-duo-green-dark)] transition active:translate-y-0.5 active:shadow-none sm:px-5 sm:py-2 sm:text-sm"
          >
            Daftar Gratis
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-6 py-16 text-center">
        <div className="flex items-center gap-1.5 rounded-full bg-duo-green/10 px-4 py-1.5 text-sm font-bold text-duo-green">
          <IconTrophy className="h-4 w-4" /> Cara termudah lolos SKD CPNS
        </div>
        <h1 className="max-w-2xl text-4xl font-black leading-tight sm:text-5xl">
          Belajar SKD CPNS<br />
          <span className="text-duo-green">seperti main game</span>
        </h1>
        <p className="max-w-xl text-lg text-duo-muted">
          TWK, TIU, dan TKP dalam pelajaran singkat 5 menit. Kumpulkan XP, jaga runtun harian, dan kuasai seluruh materi SKD.
        </p>
        <Link
          href="/daftar"
          className="rounded-2xl bg-duo-green px-12 py-4 text-lg font-black uppercase tracking-wide text-white shadow-[0_5px_0_var(--color-duo-green-dark)] transition active:translate-y-1 active:shadow-none"
        >
          Mulai Gratis →
        </Link>
        <p className="text-xs text-duo-muted">Gratis selamanya · Tidak perlu kartu kredit</p>
      </section>

      {/* Stats */}
      <section className="border-y-2 border-duo-gray py-10">
        <div className="mx-auto grid max-w-4xl grid-cols-3 gap-4 px-6 text-center">
          <div>
            <p className="text-3xl font-black text-duo-green">2.200+</p>
            <p className="text-sm font-bold text-duo-muted">Soal latihan</p>
          </div>
          <div>
            <p className="text-3xl font-black text-duo-blue">18</p>
            <p className="text-sm font-bold text-duo-muted">Topik SKD</p>
          </div>
          <div>
            <p className="text-3xl font-black text-duo-yellow">100%</p>
            <p className="text-sm font-bold text-duo-muted">Gratis untuk mulai</p>
          </div>
        </div>
      </section>

      {/* Fitur */}
      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <h2 className="mb-8 text-center text-3xl font-black">Kenapa MasterCPNS?</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FITUR.map((f) => (
            <div key={f.judul} className="flex flex-col gap-2 rounded-3xl border-2 border-duo-gray p-6">
              <span>{f.ikon}</span>
              <h3 className="text-lg font-black">{f.judul}</h3>
              <p className="text-sm text-duo-muted">{f.deskripsi}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Materi SKD */}
      <section className="bg-duo-gray/20 py-16">
        <div className="mx-auto w-full max-w-5xl px-6">
          <h2 className="mb-8 text-center text-3xl font-black">Materi Lengkap SKD</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { kode: "TWK", nama: "Tes Wawasan Kebangsaan", deskripsi: "Pancasila, UUD 1945, NKRI, Bhinneka, Bela Negara, Bahasa Indonesia", detail: `${SKD.TWK.jumlahSoal} soal · ambang ${SKD.TWK.ambangLulus}`, warna: "bg-duo-red" },
              { kode: "TIU", nama: "Tes Intelegensi Umum", deskripsi: "Analogi, silogisme, deret angka, penalaran analitis, soal cerita", detail: `${SKD.TIU.jumlahSoal} soal · ambang ${SKD.TIU.ambangLulus}`, warna: "bg-duo-blue" },
              { kode: "TKP", nama: "Tes Karakteristik Pribadi", deskripsi: "Pelayanan publik, jejaring kerja, profesionalisme, anti-radikalisme", detail: `${SKD.TKP.jumlahSoal} soal · ambang ${SKD.TKP.ambangLulus}`, warna: "bg-duo-orange" },
            ].map((k) => (
              <div key={k.kode} className="flex flex-col gap-3 rounded-3xl border-2 border-duo-gray bg-white p-6">
                <span className={`w-fit rounded-xl px-3 py-1 text-sm font-black text-white ${k.warna}`}>{k.kode}</span>
                <h3 className="font-black">{k.nama}</h3>
                <p className="text-sm text-duo-muted">{k.deskripsi}</p>
                <p className="mt-auto text-xs font-bold uppercase tracking-wide text-duo-muted">{k.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimoni */}
      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <h2 className="mb-8 text-center text-3xl font-black">Kata Mereka</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {TESTIMONI.map((t) => (
            <div key={t.nama} className="flex flex-col gap-3 rounded-3xl border-2 border-duo-gray p-6">
              <p className="text-sm text-duo-muted">&ldquo;{t.teks}&rdquo;</p>
              <div className="mt-auto">
                <p className="font-black">{t.nama}</p>
                <p className="text-xs text-duo-muted">{t.asal}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Perbandingan Gratis vs Premium */}
      <section className="bg-duo-gray/20 py-16">
        <div className="mx-auto w-full max-w-2xl px-6">
          <h2 className="mb-8 text-center text-3xl font-black">Gratis vs Premium</h2>
          <div className="overflow-hidden rounded-3xl border-2 border-duo-gray bg-white">
            <div className="grid grid-cols-3 border-b-2 border-duo-gray bg-duo-gray/10 px-4 py-3 text-sm font-black uppercase tracking-wide">
              <span>Fitur</span>
              <span className="text-center">Gratis</span>
              <span className="flex items-center justify-center gap-1 text-duo-yellow"><IconStar className="h-4 w-4" /> Premium</span>
            </div>
            {PERBANDINGAN.map((b, i) => (
              <div key={i} className="grid grid-cols-3 border-b border-duo-gray/30 px-4 py-3 text-sm last:border-0">
                <span className="font-semibold">{b.fitur}</span>
                <span className="text-center">
                  {b.gratis === true ? <IconCheck className="mx-auto text-duo-green" /> : b.gratis === false ? <IconXMark className="mx-auto text-duo-muted" /> : <span className="text-xs text-duo-muted">{b.gratis}</span>}
                </span>
                <span className="text-center text-duo-green">
                  {b.premium === true ? <IconCheck className="mx-auto text-duo-green" /> : b.premium === false ? <IconXMark className="mx-auto text-duo-muted" /> : <span className="text-xs font-bold text-duo-green">{b.premium}</span>}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/daftar"
              className="inline-block rounded-2xl bg-duo-yellow px-8 py-3 font-black uppercase tracking-wide text-white shadow-[0_4px_0_#d9aa00] transition active:translate-y-1 active:shadow-none"
            >
              Premium {formatRupiah(PAKET.tahunan.harga)}/tahun
            </Link>
            <p className="mt-2 text-xs text-duo-muted">
              <span className="line-through">{formatRupiah(hargaTahunanNormal())}</span>{" "}
              <span className="font-bold text-duo-green">hemat {diskonTahunanPersen()}%</span>{" "}
              · atau {formatRupiah(PAKET.bulanan.harga)}/bulan
            </p>
            <p className="mt-1 text-xs text-duo-muted">Pembayaran via QRIS · Verifikasi 5 menit–1 jam</p>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-6 py-20 text-center">
        <h2 className="text-3xl font-black">Siap lolos SKD tahun ini?</h2>
        <p className="text-duo-muted">Bergabung dan mulai belajar gratis sekarang.</p>
        <Link
          href="/daftar"
          className="rounded-2xl bg-duo-green px-12 py-4 text-lg font-black uppercase tracking-wide text-white shadow-[0_5px_0_var(--color-duo-green-dark)] transition active:translate-y-1 active:shadow-none"
        >
          Daftar Gratis →
        </Link>
      </section>

      <footer className="border-t-2 border-duo-gray py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 text-center text-sm text-duo-muted">
          <div className="flex flex-wrap justify-center gap-4 font-bold">
            <Link href="/program-afiliasi" className="hover:text-duo-green">Program Afiliasi</Link>
            <Link href="/bantuan" className="hover:text-duo-blue">Bantuan & FAQ</Link>
            <Link href="/belajar" className="hover:text-duo-blue">Mulai Belajar</Link>
            <Link href="/premium" className="hover:text-duo-yellow">Premium</Link>
          </div>
          <p>MasterCPNS — teman belajar SKD-mu. Bukan aplikasi resmi BKN.</p>
        </div>
      </footer>
    </main>
  );
}
