import type { Metadata } from "next";
import Link from "next/link";
import { IconHeart, IconMessageCircle, IconStar, IconTrophy } from "@/components/icons";

export const metadata: Metadata = {
  title: "Bantuan & FAQ — MasterCPNS",
  description: "Panduan singkat fitur belajar, hati, XP, runtun, premium, dan tryout MasterCPNS.",
};

const FAQ = [
  {
    pertanyaan: "Apa fungsi hati?",
    jawaban:
      "Pengguna gratis memiliki maksimal 3 hati. Jawaban salah dalam pelajaran mengurangi 1 hati, lalu hati pulih otomatis 1 setiap jam. Latihan Kesalahan dan Tryout tidak mengurangi hati.",
  },
  {
    pertanyaan: "Apa bedanya XP dan runtun harian?",
    jawaban:
      "XP menunjukkan total aktivitas belajarmu dan menentukan posisi di papan peringkat. Runtun bertambah ketika kamu menyelesaikan aktivitas ber-XP pada hari yang berbeda.",
  },
  {
    pertanyaan: "Mengapa unit berikutnya masih terkunci?",
    jawaban:
      "Selesaikan pelajaran yang terbuka lebih dulu. Pengguna gratis juga memiliki jeda antarunit dan akses awal terbatas; Premium membuka seluruh unit tanpa jeda.",
  },
  {
    pertanyaan: "Bagaimana cara memilih materi TWK, TIU, atau TKP?",
    jawaban:
      "Buka halaman Belajar, lalu gunakan tombol kategori atau kolom pencarian topik di bagian atas jalur.",
  },
  {
    pertanyaan: "Bagaimana cara kerja Tryout?",
    jawaban:
      "Tryout mengikuti format SKD: 110 soal dalam 100 menit. Gunakan palet nomor untuk berpindah soal, tandai soal ragu-ragu, dan periksa kembali sebelum menekan Submit.",
  },
  {
    pertanyaan: "Bagaimana Premium diaktifkan?",
    jawaban:
      "Pilih paket di halaman Premium, lakukan pembayaran QRIS, lalu kirim bukti sesuai petunjuk. Admin akan memverifikasi pembayaran dan masa Premium akan aktif di akunmu.",
  },
];

function tautanSaran() {
  const form = process.env.NEXT_PUBLIC_FEEDBACK_URL?.trim();
  if (form) return form;
  const wa = (process.env.WA_ADMIN ?? process.env.NEXT_PUBLIC_ADMIN_WA ?? "").replace(/\D/g, "");
  if (wa) {
    const pesan = encodeURIComponent("Halo admin MasterCPNS, saya ingin mengirim saran: ");
    return `https://wa.me/${wa}?text=${pesan}`;
  }
  return "mailto:support@mastercpns.com?subject=Saran%20untuk%20MasterCPNS";
}

export default function BantuanPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10 sm:px-6 sm:py-14">
      <Link href="/" className="mb-8 w-fit font-black text-duo-green">
        ← MasterCPNS
      </Link>

      <div className="text-center">
        <p className="text-sm font-black uppercase tracking-widest text-duo-blue">Pusat Bantuan</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Ada yang ingin ditanyakan?</h1>
        <p className="mx-auto mt-3 max-w-xl text-duo-muted">
          Temukan jawaban cepat tentang belajar, progres, dan fitur akunmu.
        </p>
      </div>

      <section className="mt-10 grid gap-3 sm:grid-cols-3" aria-label="Ringkasan fitur">
        {[
          { icon: <IconHeart className="h-7 w-7" />, title: "Hati", text: "Pulih 1 per jam" },
          { icon: <IconStar className="h-7 w-7" />, title: "XP", text: "Naik lewat belajar" },
          { icon: <IconTrophy className="h-7 w-7" />, title: "Tryout", text: "110 soal · 100 menit" },
        ].map((item) => (
          <div key={item.title} className="rounded-3xl border-2 border-duo-gray p-5 text-center">
            <span className="mx-auto flex w-fit text-duo-green">{item.icon}</span>
            <h2 className="mt-2 font-black">{item.title}</h2>
            <p className="text-sm text-duo-muted">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-10" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-black">Pertanyaan yang sering diajukan</h2>
        <div className="mt-4 space-y-3">
          {FAQ.map((item, index) => (
            <details key={item.pertanyaan} className="group rounded-2xl border-2 border-duo-gray bg-white p-5" open={index === 0}>
              <summary className="cursor-pointer list-none font-black">
                <span className="flex items-center justify-between gap-4">
                  {item.pertanyaan}
                  <span className="text-duo-blue transition group-open:rotate-45" aria-hidden>+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-6 text-duo-muted">{item.jawaban}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-3xl bg-duo-blue/10 p-6 text-center">
        <IconMessageCircle className="mx-auto h-9 w-9 text-duo-blue" />
        <h2 className="mt-3 text-xl font-black">Belum menemukan jawabannya?</h2>
        <p className="mt-2 text-sm text-duo-muted">Kirim pertanyaan atau saran agar MasterCPNS terus membaik.</p>
        <a
          href={tautanSaran()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block rounded-2xl bg-duo-blue px-6 py-3 font-black uppercase text-white shadow-[0_4px_0_#1685b8] transition active:translate-y-1 active:shadow-none"
        >
          Kirim Saran
        </a>
      </section>
    </main>
  );
}
