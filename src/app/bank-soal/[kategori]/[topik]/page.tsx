import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { soalTwk } from "@/db/seed-data/twk";
import { soalTiu } from "@/db/seed-data/tiu";
import { soalTkpA } from "@/db/seed-data/tkp-a";
import { soalTkpB } from "@/db/seed-data/tkp-b";

export const dynamic = "force-static";

const SITE_URL = "https://www.mastercpns.com";
const OG_IMAGE = `${SITE_URL}/og-image.png`;

/** Potong teks jadi deskripsi meta ≤160 karakter di batas kata (+ elipsis). */
function deskripsiMeta(teks: string, maks = 155): string {
  if (teks.length <= maks) return teks;
  const potong = teks.slice(0, maks);
  const spasiTerakhir = potong.lastIndexOf(" ");
  return `${potong.slice(0, spasiTerakhir > 0 ? spasiTerakhir : maks).trimEnd()}…`;
}

// ─── Topic metadata map ────────────────────────────────────────────────────

interface TopikInfo {
  namaLengkap: string;
  kategori: "twk" | "tiu" | "tkp";
  kodeKategori: string;
  metaTitle: string;
  introParagraf: string;
  faq: { pertanyaan: string; jawaban: string }[];
}

const TOPIK_MAP: Record<string, TopikInfo> = {
  // TWK topics
  pancasila: {
    namaLengkap: "Pancasila",
    kategori: "twk",
    kodeKategori: "TWK",
    metaTitle: "10 Contoh Soal Pancasila CPNS 2025 — Kisi-kisi & Materi TWK",
    introParagraf:
      "Soal Pancasila dalam TWK CPNS mencakup sejarah perumusan, makna sila-sila, dan pengamalan dalam kehidupan berbangsa. Materi ini selalu hadir dalam SKD karena Pancasila adalah dasar negara yang wajib dipahami setiap calon ASN.",
    faq: [
      { pertanyaan: "Berapa soal Pancasila dalam SKD CPNS?", jawaban: "Dalam TWK terdapat sekitar 5–10 soal tentang Pancasila dari total 30 soal TWK. Passing grade TWK adalah 65 dari nilai maksimum 150." },
      { pertanyaan: "Apa kisi-kisi soal Pancasila CPNS?", jawaban: "Kisi-kisi mencakup: sejarah perumusan Pancasila (BPUPKI, PPKI, Piagam Jakarta), simbol dan lambang Garuda Pancasila, makna setiap sila, serta nilai dasar, instrumental, dan praksis Pancasila." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024 dan mengacu pada materi yang sering keluar. Meski tidak identik, pola dan tingkat kesulitannya setara dengan soal SKD resmi." },
      { pertanyaan: "Bagaimana cara cepat hafal sila-sila Pancasila untuk CPNS?", jawaban: "Selain menghafal urutan, pahami makna dan lambang tiap sila: bintang (Ketuhanan), rantai (Kemanusiaan), pohon beringin (Persatuan), kepala banteng (Kerakyatan), dan padi-kapas (Keadilan)." },
    ],
  },
  "uud-1945": {
    namaLengkap: "UUD 1945",
    kategori: "twk",
    kodeKategori: "TWK",
    metaTitle: "10 Contoh Soal UUD 1945 CPNS 2025 — TWK Konstitusi & Amendemen",
    introParagraf:
      "Soal UUD 1945 dalam TWK CPNS mencakup pasal-pasal penting, hasil amendemen, dan lembaga-lembaga negara. Memahami konstitusi adalah syarat dasar bagi setiap ASN yang akan mengemban tugas negara.",
    faq: [
      { pertanyaan: "Berapa soal UUD 1945 dalam SKD CPNS?", jawaban: "Soal UUD 1945 termasuk dalam 30 soal TWK SKD CPNS. Passing grade TWK adalah 65 dari nilai maksimum 150." },
      { pertanyaan: "Apa kisi-kisi soal UUD 1945 CPNS?", jawaban: "Kisi-kisi meliputi: pasal-pasal terkait hak dan kewajiban warga negara, lembaga negara (DPR, MPR, DPD, MK, MA, BPK), empat amendemen UUD 1945, serta ketentuan yang tidak dapat diubah." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Pola dan tingkat kesulitannya mencerminkan soal SKD yang sesungguhnya." },
      { pertanyaan: "Pasal UUD 1945 mana yang paling sering keluar di CPNS?", jawaban: "Yang paling sering muncul: Pasal 1 (kedaulatan), Pasal 27–34 (hak warga negara), Pasal 29 (agama), Pasal 33 (ekonomi), Pasal 23E (BPK), dan Pasal 24–24C (kekuasaan kehakiman)." },
    ],
  },
  "nkri-bhinneka": {
    namaLengkap: "NKRI & Bhinneka Tunggal Ika",
    kategori: "twk",
    kodeKategori: "TWK",
    metaTitle: "10 Contoh Soal NKRI Bhinneka Tunggal Ika CPNS 2025",
    introParagraf:
      "Soal NKRI dan Bhinneka Tunggal Ika dalam TWK CPNS mengukur pemahaman tentang persatuan bangsa, wawasan nusantara, dan keberagaman Indonesia. Materi ini penting karena ASN berperan menjaga keutuhan NKRI.",
    faq: [
      { pertanyaan: "Apa yang diuji dalam soal NKRI dan Bhinneka untuk CPNS?", jawaban: "Materi meliputi: makna dan asal Bhinneka Tunggal Ika, wawasan nusantara, Deklarasi Djuanda, Sumpah Pemuda, simbol-simbol negara, serta pasal konstitusi tentang bentuk negara NKRI." },
      { pertanyaan: "Berapa soal TWK dalam SKD CPNS?", jawaban: "SKD memuat 30 soal TWK, passing grade 65. Setiap jawaban benar bernilai 5 poin." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024 dan mencerminkan pola soal SKD yang sesungguhnya." },
      { pertanyaan: "Apa isi Deklarasi Djuanda yang sering keluar di soal CPNS?", jawaban: "Deklarasi Djuanda (13 Desember 1957) menyatakan bahwa laut di antara pulau-pulau Indonesia merupakan bagian wilayah NKRI (konsep negara kepulauan/archipelago state), yang kemudian diakui UNCLOS 1982." },
    ],
  },
  "integritas-nasionalisme": {
    namaLengkap: "Integritas & Nasionalisme",
    kategori: "twk",
    kodeKategori: "TWK",
    metaTitle: "10 Contoh Soal Integritas & Nasionalisme CPNS 2025",
    introParagraf:
      "Soal Integritas dan Nasionalisme dalam TWK CPNS mencakup nilai antikorupsi, patriotisme, dan perilaku berintegritas sebagai ASN. Materi ini kritis karena berkaitan langsung dengan karakter yang dibutuhkan pegawai negeri.",
    faq: [
      { pertanyaan: "Apa kisi-kisi soal Integritas CPNS?", jawaban: "Kisi-kisi meliputi: definisi integritas, 9 nilai antikorupsi KPK (jujur, peduli, mandiri, disiplin, tanggung jawab, kerja keras, sederhana, berani, adil), perbedaan suap vs gratifikasi, dan UU KPK." },
      { pertanyaan: "Berapa soal TWK dalam SKD CPNS?", jawaban: "SKD memuat 30 soal TWK dengan passing grade 65. Nilai benar +5, nilai salah 0." },
      { pertanyaan: "Apa perbedaan nasionalisme, patriotisme, dan chauvinisme?", jawaban: "Nasionalisme: cinta tanah air yang menghormati bangsa lain. Patriotisme: rela berkorban demi bangsa. Chauvinisme: cinta tanah air berlebihan yang merendahkan bangsa lain — ini adalah bentuk negatif yang tidak tepat." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Pola soal mencerminkan yang sering keluar dalam ujian SKD CPNS." },
    ],
  },
  "bela-negara": {
    namaLengkap: "Bela Negara",
    kategori: "twk",
    kodeKategori: "TWK",
    metaTitle: "10 Contoh Soal Bela Negara CPNS 2025 — TWK",
    introParagraf:
      "Soal Bela Negara dalam TWK CPNS mengukur pemahaman tentang kewajiban konstitusional, bentuk-bentuk bela negara, dan sistem pertahanan Indonesia. Setiap calon ASN perlu memahami bahwa bela negara bukan hanya soal militer.",
    faq: [
      { pertanyaan: "Apa kisi-kisi soal Bela Negara untuk CPNS?", jawaban: "Kisi-kisi meliputi: Pasal 27 ayat (3) dan Pasal 30 UUD 1945, UU No. 3 Tahun 2002, bentuk bela negara (pendidikan kewarganegaraan, pelatihan militer, pengabdian profesi), nilai dasar bela negara, dan ancaman nonmiliter." },
      { pertanyaan: "Berapa soal TWK dalam SKD CPNS?", jawaban: "SKD memuat 30 soal TWK dengan passing grade 65. Nilai benar +5, salah 0." },
      { pertanyaan: "Apa saja nilai dasar bela negara?", jawaban: "Lima nilai dasar bela negara: (1) cinta tanah air, (2) sadar berbangsa dan bernegara, (3) setia pada Pancasila, (4) rela berkorban untuk bangsa, (5) kemampuan awal bela negara." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024 dengan pola yang mencerminkan soal SKD sesungguhnya." },
    ],
  },
  "bahasa-indonesia": {
    namaLengkap: "Bahasa Indonesia",
    kategori: "twk",
    kodeKategori: "TWK",
    metaTitle: "10 Contoh Soal Bahasa Indonesia CPNS 2025 — TWK",
    introParagraf:
      "Soal Bahasa Indonesia dalam TWK CPNS menguji kemampuan berbahasa Indonesia yang baik dan benar: ejaan, kata baku, kalimat efektif, penggunaan tanda baca, dan pemahaman wacana. Kemampuan ini penting bagi ASN dalam menulis surat dan dokumen resmi.",
    faq: [
      { pertanyaan: "Apa kisi-kisi soal Bahasa Indonesia untuk CPNS?", jawaban: "Kisi-kisi mencakup: kata baku KBBI, penggunaan huruf kapital (PUEBI), penulisan kata depan di- vs awalan di-, kalimat efektif, sinonim/antonim, tanda baca, serta ide pokok paragraf." },
      { pertanyaan: "Berapa soal Bahasa Indonesia dalam TWK SKD?", jawaban: "Terdapat sekitar 5–10 soal Bahasa Indonesia dari 30 soal TWK. Passing grade TWK: 65." },
      { pertanyaan: "Bagaimana cara mudah ingat kata baku di CPNS?", jawaban: "Hafalkan kata-kata yang sering salah: izin (bukan ijin), apotek (bukan apotik), atlet (bukan atlit), praktik (bukan praktek), November (bukan Nopember). Selalu acu ke KBBI daring." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Tingkat kesulitan dan pola soal setara dengan SKD yang sesungguhnya." },
    ],
  },

  // TIU topics
  analogi: {
    namaLengkap: "Analogi Verbal",
    kategori: "tiu",
    kodeKategori: "TIU",
    metaTitle: "10 Contoh Soal Analogi Verbal TIU CPNS 2025",
    introParagraf:
      "Soal Analogi Verbal dalam TIU CPNS mengukur kemampuan mengenali hubungan logis antara dua pasang kata. Kuncinya adalah mengidentifikasi jenis hubungan (alat-profesi, bahan-hasil, hewan-suara, dsb.) lalu menerapkan pola yang sama.",
    faq: [
      { pertanyaan: "Apa yang diuji di soal Analogi TIU CPNS?", jawaban: "Soal analogi menguji kemampuan mengenali hubungan antara dua konsep, lalu menemukan pasangan kata yang memiliki hubungan serupa. Jenis hubungan: profesi-alat, bahan-produk, sebab-akibat, anggota-kelompok, dll." },
      { pertanyaan: "Berapa soal TIU dalam SKD CPNS?", jawaban: "SKD memuat 35 soal TIU dengan passing grade 80. Nilai benar +5, salah 0." },
      { pertanyaan: "Bagaimana cara cepat mengerjakan soal analogi verbal?", jawaban: "Buat kalimat yang mendeskripsikan hubungan dari pasangan pertama, lalu tes setiap pilihan jawaban dengan kalimat yang sama. Contoh: 'Dokter menggunakan stetoskop' → cari profesi yang menggunakan alat kerjanya." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Pola soal analogi ini konsisten keluar dalam setiap gelombang SKD." },
    ],
  },
  silogisme: {
    namaLengkap: "Silogisme",
    kategori: "tiu",
    kodeKategori: "TIU",
    metaTitle: "10 Contoh Soal Silogisme TIU CPNS 2025",
    introParagraf:
      "Soal Silogisme dalam TIU CPNS menguji kemampuan menarik kesimpulan yang sah dari dua premis. Ada tiga pola utama: silogisme kategoris, hipotetis, dan disjungtif. Latihan konsisten adalah kunci skor tinggi di bagian ini.",
    faq: [
      { pertanyaan: "Apa itu silogisme dan jenisnya di soal CPNS?", jawaban: "Silogisme adalah penarikan kesimpulan logis dari dua premis. Jenis utama: (1) kategoris (semua A adalah B), (2) hipotetis (jika P maka Q), dan (3) disjungtif (A atau B). Pola modus ponens dan modus tollens sering keluar." },
      { pertanyaan: "Berapa soal TIU dalam SKD CPNS?", jawaban: "SKD memuat 35 soal TIU dengan passing grade 80. Nilai benar +5, salah 0." },
      { pertanyaan: "Apa kesalahan umum dalam mengerjakan soal silogisme CPNS?", jawaban: "Kesalahan umum: (1) membalik arah kesimpulan, (2) menyimpulkan 'semua' padahal premis hanya 'sebagian', (3) menerima konversi yang tidak valid, dan (4) bingung antara modus ponens dan fallacy-nya." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Silogisme selalu hadir dalam TIU SKD CPNS setiap gelombang." },
    ],
  },
  "penalaran-analitis": {
    namaLengkap: "Penalaran Analitis",
    kategori: "tiu",
    kodeKategori: "TIU",
    metaTitle: "10 Contoh Soal Penalaran Analitis TIU CPNS 2025",
    introParagraf:
      "Soal Penalaran Analitis dalam TIU CPNS menguji kemampuan memecahkan masalah tentang urutan, posisi, jadwal, dan kondisi logis berdasarkan sejumlah petunjuk. Strategi terbaik: buat diagram atau tabel posisi sebelum menjawab.",
    faq: [
      { pertanyaan: "Apa yang diuji di soal Penalaran Analitis TIU CPNS?", jawaban: "Soal menyajikan skenario dengan beberapa kondisi/petunjuk (misalnya urutan orang, jadwal piket, atau posisi duduk) dan menanyakan fakta yang dapat disimpulkan. Kemampuan deduktif dan eliminasi pilihan sangat diperlukan." },
      { pertanyaan: "Berapa soal TIU dalam SKD CPNS?", jawaban: "SKD memuat 35 soal TIU dengan passing grade 80. Nilai benar +5, salah 0." },
      { pertanyaan: "Bagaimana cara cepat mengerjakan soal penalaran analitis?", jawaban: "Langkah: (1) Baca semua kondisi dulu, (2) buat tabel/diagram posisi, (3) isi informasi yang pasti terlebih dahulu, (4) gunakan eliminasi untuk kondisi yang tidak pasti. Jangan langsung coba semua pilihan." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Penalaran analitis konsisten menjadi bagian soal TIU dalam SKD." },
    ],
  },
  "deret-angka": {
    namaLengkap: "Deret Angka",
    kategori: "tiu",
    kodeKategori: "TIU",
    metaTitle: "10 Contoh Soal Deret Angka TIU CPNS 2025",
    introParagraf:
      "Soal Deret Angka dalam TIU CPNS menguji kemampuan menemukan pola barisan bilangan dan menentukan suku berikutnya. Pola yang umum keluar: aritmetika, geometri, Fibonacci, dua deret berselang, dan deret bertingkat.",
    faq: [
      { pertanyaan: "Apa jenis deret angka yang sering keluar di TIU CPNS?", jawaban: "Jenis yang paling sering: (1) aritmetika (beda tetap), (2) geometri (rasio tetap), (3) dua deret berselang, (4) pola Fibonacci, (5) deret bertingkat (selisih selisih), dan (6) pola x2+n atau x2-n." },
      { pertanyaan: "Berapa soal TIU dalam SKD CPNS?", jawaban: "SKD memuat 35 soal TIU dengan passing grade 80. Nilai benar +5, salah 0." },
      { pertanyaan: "Bagaimana cara cepat mencari pola deret angka?", jawaban: "Langkah: (1) Hitung selisih antar suku. Jika konstan → aritmetika. (2) Hitung rasio → geometri. (3) Jika tidak teratur, cek dua deret berselang atau deret bertingkat. (4) Cek apakah ada pola perkalian lalu penambahan." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024 dan mencerminkan tipe soal yang selalu hadir dalam TIU SKD CPNS." },
    ],
  },
  "aritmetika-perbandingan": {
    namaLengkap: "Aritmetika & Perbandingan",
    kategori: "tiu",
    kodeKategori: "TIU",
    metaTitle: "15 Contoh Soal Aritmetika & Perbandingan TIU CPNS 2025",
    introParagraf:
      "Soal Aritmetika dan Perbandingan dalam TIU CPNS mencakup perhitungan persentase, rasio, rata-rata, kecepatan, laju kerja, dan perbandingan senilai/berbalik nilai. Kuasai rumus-rumus dasar dan latih kecepatan hitung.",
    faq: [
      { pertanyaan: "Apa saja topik aritmetika yang sering keluar di TIU CPNS?", jawaban: "Topik yang sering keluar: persentase (naik/turun, diskon, untung/rugi), perbandingan senilai dan berbalik nilai, rata-rata (tunggal dan gabungan), kecepatan-jarak-waktu, dan pekerjaan (laju kerja gabungan)." },
      { pertanyaan: "Berapa soal TIU dalam SKD CPNS?", jawaban: "SKD memuat 35 soal TIU dengan passing grade 80. Nilai benar +5, salah 0." },
      { pertanyaan: "Bagaimana cara cepat menghitung persentase di soal CPNS?", jawaban: "Untuk persentase kenaikan: (nilai baru - nilai lama) / nilai lama × 100%. Untuk diskon: harga × (1 - diskon%). Untuk untung/rugi: (jual - beli) / beli × 100%. Hafalkan shortcut 25% = ¼, 20% = ⅕, 10% = 1/10." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Aritmetika dan perbandingan adalah komponen besar TIU yang selalu hadir." },
    ],
  },
  "soal-cerita": {
    namaLengkap: "Soal Cerita",
    kategori: "tiu",
    kodeKategori: "TIU",
    metaTitle: "15 Contoh Soal Cerita TIU CPNS 2025",
    introParagraf:
      "Soal Cerita dalam TIU CPNS mengemas permasalahan matematika dalam konteks kehidupan sehari-hari: belanja, perjalanan, campuran, umur, dan denah peta. Kunci sukses: terjemahkan cerita ke persamaan matematika dengan cepat.",
    faq: [
      { pertanyaan: "Apa saja jenis soal cerita yang keluar di TIU CPNS?", jawaban: "Jenis yang paling sering: soal umur (perbandingan umur sekarang dan nanti), soal pekerjaan (laju kerja gabungan), soal campuran (kadar larutan), soal peta (skala), soal belanja (kembalian, diskon berlapis), dan soal kecepatan." },
      { pertanyaan: "Berapa soal TIU dalam SKD CPNS?", jawaban: "SKD memuat 35 soal TIU dengan passing grade 80. Nilai benar +5, salah 0." },
      { pertanyaan: "Bagaimana strategi mengerjakan soal cerita agar tidak salah?", jawaban: "Langkah: (1) Identifikasi yang diketahui dan yang ditanya. (2) Buat variabel (misal: umur anak = x). (3) Tulis persamaan. (4) Selesaikan. (5) Cek jawaban dengan mensubstitusi kembali ke soal." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024 dan mencerminkan pola soal cerita yang sering hadir dalam TIU SKD." },
    ],
  },

  // TKP topics
  "pelayanan-publik": {
    namaLengkap: "Pelayanan Publik",
    kategori: "tkp",
    kodeKategori: "TKP",
    metaTitle: "15 Contoh Soal TKP Pelayanan Publik CPNS 2025",
    introParagraf:
      "Soal TKP Pelayanan Publik mengukur orientasi peserta dalam melayani masyarakat: responsif, empatik, prosedural, dan berintegritas. Pilih jawaban yang paling proaktif dan solutif tanpa melanggar aturan.",
    faq: [
      { pertanyaan: "Bagaimana cara menjawab soal TKP Pelayanan Publik CPNS?", jawaban: "Pilih jawaban yang paling mencerminkan: (1) proaktif membantu warga, (2) menghormati prosedur, (3) berempati tanpa diskriminasi, dan (4) tidak menerima gratifikasi. Hindari jawaban yang pasif atau melempar tanggung jawab." },
      { pertanyaan: "Berapa soal TKP dalam SKD CPNS?", jawaban: "SKD memuat 45 soal TKP dengan passing grade 166. Bobot jawaban 1–5 per soal, tidak ada jawaban salah." },
      { pertanyaan: "Apakah ada kunci jawaban untuk TKP?", jawaban: "TKP tidak memiliki satu jawaban benar/salah. Bobot jawaban 1–5 mencerminkan tingkat kesesuaian dengan nilai ASN. Latihan TKP membantu mengenali pola jawaban berbobot tertinggi." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024 dan mencerminkan skenario pelayanan yang sering diuji dalam SKD." },
    ],
  },
  "jejaring-kerja": {
    namaLengkap: "Jejaring Kerja",
    kategori: "tkp",
    kodeKategori: "TKP",
    metaTitle: "15 Contoh Soal TKP Jejaring Kerja CPNS 2025",
    introParagraf:
      "Soal TKP Jejaring Kerja mengukur kemampuan peserta membangun relasi profesional, berkolaborasi dalam tim, dan berkomunikasi efektif lintas unit. Jawaban terbaik menunjukkan inisiatif, keterbukaan, dan orientasi tujuan bersama.",
    faq: [
      { pertanyaan: "Bagaimana cara menjawab soal TKP Jejaring Kerja?", jawaban: "Pilih jawaban yang mencerminkan: (1) proaktif membangun komunikasi, (2) kolaboratif dan inklusif, (3) solutif menghadapi hambatan koordinasi, (4) memanfaatkan jaringan untuk kepentingan organisasi, bukan pribadi." },
      { pertanyaan: "Berapa soal TKP dalam SKD CPNS?", jawaban: "SKD memuat 45 soal TKP dengan passing grade 166. Bobot 1–5 per soal." },
      { pertanyaan: "Apa yang dimaksud jejaring kerja dalam konteks ASN?", jawaban: "Jejaring kerja ASN adalah kemampuan membangun dan memelihara hubungan profesional dengan rekan, atasan, bawahan, dan pihak eksternal untuk mencapai tujuan organisasi secara efektif." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Jejaring kerja adalah salah satu komponen utama TKP SKD CPNS." },
    ],
  },
  "sosial-budaya": {
    namaLengkap: "Sosial Budaya",
    kategori: "tkp",
    kodeKategori: "TKP",
    metaTitle: "15 Contoh Soal TKP Sosial Budaya CPNS 2025",
    introParagraf:
      "Soal TKP Sosial Budaya mengukur kepekaan peserta terhadap keberagaman suku, agama, budaya, dan nilai-nilai kemasyarakatan. ASN yang baik harus inklusif, toleran, dan aktif menjaga harmoni sosial.",
    faq: [
      { pertanyaan: "Bagaimana cara menjawab soal TKP Sosial Budaya?", jawaban: "Pilih jawaban yang menunjukkan: (1) menghargai perbedaan tanpa diskriminasi, (2) adaptif terhadap budaya lokal, (3) aktif berpartisipasi dalam kehidupan masyarakat, dan (4) menjaga toleransi dan persatuan." },
      { pertanyaan: "Berapa soal TKP dalam SKD CPNS?", jawaban: "SKD memuat 45 soal TKP dengan passing grade 166. Bobot 1–5 per soal." },
      { pertanyaan: "Nilai sosial budaya apa yang diharapkan dari ASN?", jawaban: "ASN diharapkan: toleran terhadap perbedaan agama/suku/budaya, adaptif di lingkungan baru, peduli terhadap masyarakat, menghindari prasangka, dan mendorong kerukunan di lingkungan kerja maupun tempat tinggal." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024 dan mencerminkan skenario sosial budaya yang diuji dalam SKD." },
    ],
  },
  tik: {
    namaLengkap: "Teknologi Informasi & Komunikasi",
    kategori: "tkp",
    kodeKategori: "TKP",
    metaTitle: "15 Contoh Soal TKP Teknologi Informasi CPNS 2025",
    introParagraf:
      "Soal TKP Teknologi Informasi (TIK) mengukur sikap peserta dalam memanfaatkan teknologi secara bertanggung jawab: keamanan data, literasi digital, adaptasi sistem baru, dan etika media sosial sebagai ASN.",
    faq: [
      { pertanyaan: "Bagaimana cara menjawab soal TKP TIK CPNS?", jawaban: "Pilih jawaban yang mencerminkan: (1) menjaga keamanan data dan akun, (2) adaptif terhadap teknologi baru, (3) bertanggung jawab di media sosial, (4) proaktif melapor gangguan dan melindungi data warga." },
      { pertanyaan: "Berapa soal TKP dalam SKD CPNS?", jawaban: "SKD memuat 45 soal TKP dengan passing grade 166. Bobot 1–5 per soal." },
      { pertanyaan: "Apa prinsip etika TIK untuk ASN yang sering diuji?", jawaban: "Prinsip utama: (1) tidak membagikan data pribadi warga tanpa izin, (2) menjaga kerahasiaan kata sandi, (3) tidak menyebarkan hoaks, (4) bertindak profesional di media sosial, dan (5) melaporkan ancaman siber." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. TIK semakin penting dalam TKP seiring digitalisasi layanan publik." },
    ],
  },
  profesionalisme: {
    namaLengkap: "Profesionalisme",
    kategori: "tkp",
    kodeKategori: "TKP",
    metaTitle: "15 Contoh Soal TKP Profesionalisme CPNS 2025",
    introParagraf:
      "Soal TKP Profesionalisme mengukur integritas, disiplin, etos kerja, dan tanggung jawab peserta sebagai calon ASN. Jawaban terbaik mencerminkan akuntabilitas, komitmen terhadap mutu, dan orientasi perbaikan berkelanjutan.",
    faq: [
      { pertanyaan: "Bagaimana cara menjawab soal TKP Profesionalisme?", jawaban: "Pilih jawaban yang menunjukkan: (1) bertanggung jawab atas pekerjaan dan kesalahan, (2) menolak korupsi/gratifikasi, (3) proaktif meningkatkan kompetensi, (4) mengelola prioritas dengan baik, dan (5) menghormati prosedur." },
      { pertanyaan: "Berapa soal TKP dalam SKD CPNS?", jawaban: "SKD memuat 45 soal TKP dengan passing grade 166. Bobot 1–5 per soal." },
      { pertanyaan: "Apa ciri-ciri ASN profesional yang sering diuji dalam TKP?", jawaban: "Ciri ASN profesional dalam soal TKP: jujur mengakui kesalahan, menolak gratifikasi, tepat waktu dan disiplin, proaktif belajar hal baru, dan mengutamakan kepentingan organisasi di atas kepentingan pribadi." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Profesionalisme adalah salah satu aspek terbesar dalam TKP SKD CPNS." },
    ],
  },
  "anti-radikalisme": {
    namaLengkap: "Anti-Radikalisme",
    kategori: "tkp",
    kodeKategori: "TKP",
    metaTitle: "15 Contoh Soal TKP Anti-Radikalisme CPNS 2025",
    introParagraf:
      "Soal TKP Anti-Radikalisme mengukur sikap peserta dalam menolak paham ekstrem, menjaga toleransi, dan mendukung keberagaman sebagai bagian dari NKRI. ASN harus menjadi garda terdepan moderasi dan cinta tanah air.",
    faq: [
      { pertanyaan: "Bagaimana cara menjawab soal TKP Anti-Radikalisme?", jawaban: "Pilih jawaban yang mencerminkan: (1) menolak dengan tegas ajakan ekstremisme, (2) mendorong dialog dan moderasi, (3) menjaga netralitas dan toleransi, (4) melapor melalui jalur resmi, dan (5) mengedukasi dengan santun." },
      { pertanyaan: "Berapa soal TKP dalam SKD CPNS?", jawaban: "SKD memuat 45 soal TKP dengan passing grade 166. Bobot 1–5 per soal." },
      { pertanyaan: "Apa yang dimaksud radikalisme dalam konteks CPNS?", jawaban: "Radikalisme adalah paham yang mendorong perubahan mendasar dengan cara-cara ekstrem termasuk kekerasan. ASN dilarang berafiliasi dengan organisasi terlarang dan wajib melaporkan indikasi radikalisasi sesuai prosedur." },
      { pertanyaan: "Apakah soal ini keluar di ujian sesungguhnya?", jawaban: "Soal disusun berdasarkan kisi-kisi resmi BKN 2024. Anti-radikalisme adalah komponen yang semakin menonjol dalam TKP SKD CPNS." },
    ],
  },
};

// ─── Category info ─────────────────────────────────────────────────────────

interface KategoriInfo {
  kode: string;
  namaLengkap: string;
  ambangLulus: number;
  jumlahSoalSkd: number;
  warna: string;
  topikList: string[];
}

const KATEGORI_INFO: Record<string, KategoriInfo> = {
  twk: {
    kode: "TWK",
    namaLengkap: "Tes Wawasan Kebangsaan",
    ambangLulus: 65,
    jumlahSoalSkd: 30,
    warna: "bg-duo-red",
    topikList: ["pancasila", "uud-1945", "nkri-bhinneka", "integritas-nasionalisme", "bela-negara", "bahasa-indonesia"],
  },
  tiu: {
    kode: "TIU",
    namaLengkap: "Tes Intelegensi Umum",
    ambangLulus: 80,
    jumlahSoalSkd: 35,
    warna: "bg-duo-blue",
    topikList: ["analogi", "silogisme", "penalaran-analitis", "deret-angka", "aritmetika-perbandingan", "soal-cerita"],
  },
  tkp: {
    kode: "TKP",
    namaLengkap: "Tes Karakteristik Pribadi",
    ambangLulus: 166,
    jumlahSoalSkd: 45,
    warna: "bg-duo-orange",
    topikList: ["pelayanan-publik", "jejaring-kerja", "sosial-budaya", "tik", "profesionalisme", "anti-radikalisme"],
  },
};

const TOPIK_NAMA: Record<string, string> = {
  pancasila: "Pancasila",
  "uud-1945": "UUD 1945",
  "nkri-bhinneka": "NKRI & Bhinneka",
  "integritas-nasionalisme": "Integritas & Nasionalisme",
  "bela-negara": "Bela Negara",
  "bahasa-indonesia": "Bahasa Indonesia",
  analogi: "Analogi Verbal",
  silogisme: "Silogisme",
  "penalaran-analitis": "Penalaran Analitis",
  "deret-angka": "Deret Angka",
  "aritmetika-perbandingan": "Aritmetika & Perbandingan",
  "soal-cerita": "Soal Cerita",
  "pelayanan-publik": "Pelayanan Publik",
  "jejaring-kerja": "Jejaring Kerja",
  "sosial-budaya": "Sosial Budaya",
  tik: "Teknologi Informasi",
  profesionalisme: "Profesionalisme",
  "anti-radikalisme": "Anti-Radikalisme",
};

// ─── generateStaticParams ──────────────────────────────────────────────────

export function generateStaticParams() {
  const twkTopics = ["pancasila", "uud-1945", "nkri-bhinneka", "integritas-nasionalisme", "bela-negara", "bahasa-indonesia"];
  const tiuTopics = ["analogi", "silogisme", "penalaran-analitis", "deret-angka", "aritmetika-perbandingan", "soal-cerita"];
  const tkpTopics = ["pelayanan-publik", "jejaring-kerja", "sosial-budaya", "tik", "profesionalisme", "anti-radikalisme"];

  return [
    ...twkTopics.map((topik) => ({ kategori: "twk", topik })),
    ...tiuTopics.map((topik) => ({ kategori: "tiu", topik })),
    ...tkpTopics.map((topik) => ({ kategori: "tkp", topik })),
  ];
}

// ─── generateMetadata ──────────────────────────────────────────────────────

export async function generateMetadata(props: {
  params: Promise<{ kategori: string; topik: string }>;
}): Promise<Metadata> {
  const { topik } = await props.params;
  const info = TOPIK_MAP[topik];
  if (!info) return {};
  const deskripsi = deskripsiMeta(info.introParagraf);
  return {
    title: info.metaTitle,
    description: deskripsi,
    openGraph: {
      type: "website",
      title: info.metaTitle,
      description: deskripsi,
      url: `${SITE_URL}/bank-soal/${info.kategori}/${topik}`,
      siteName: "MasterCPNS",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: info.metaTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: info.metaTitle,
      description: deskripsi,
      images: [OG_IMAGE],
    },
    alternates: { canonical: `${SITE_URL}/bank-soal/${info.kategori}/${topik}` },
  };
}

// ─── Page component ────────────────────────────────────────────────────────

export default async function TopikPage(props: {
  params: Promise<{ kategori: string; topik: string }>;
}) {
  const { kategori, topik } = await props.params;

  const topikInfo = TOPIK_MAP[topik];
  const kategoriInfo = KATEGORI_INFO[kategori];

  if (!topikInfo || !kategoriInfo) notFound();

  // Get questions for this topic — import at build time, no DB query
  const soalTkp = [...soalTkpA, ...soalTkpB];
  const allSoal =
    kategori === "twk" ? soalTwk : kategori === "tiu" ? soalTiu : soalTkp;
  const soal = allSoal.filter((q) => q.topic === topik);

  // Other topics in same category for related links
  const relatedTopics = kategoriInfo.topikList.filter((t) => t !== topik);

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: topikInfo.faq.map((f) => ({
      "@type": "Question",
      name: f.pertanyaan,
      acceptedAnswer: { "@type": "Answer", text: f.jawaban },
    })),
  };

  return (
    <main className="flex-1">
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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

      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-duo-muted" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link href="/" className="hover:text-duo-green">Beranda</Link></li>
            <li>/</li>
            <li><Link href="/bank-soal" className="hover:text-duo-green">Bank Soal</Link></li>
            <li>/</li>
            <li>
              <Link href={`/bank-soal/${kategori}`} className="hover:text-duo-green">
                {kategoriInfo.kode}
              </Link>
            </li>
            <li>/</li>
            <li className="font-semibold text-duo-blue">{topikInfo.namaLengkap}</li>
          </ol>
        </nav>

        {/* Hero */}
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <span className={`rounded-xl px-3 py-1 text-xs font-black text-white ${kategoriInfo.warna}`}>
              {kategoriInfo.kode}
            </span>
          </div>
          <h1 className="mb-4 text-2xl font-black leading-tight sm:text-3xl">
            Soal {topikInfo.namaLengkap} CPNS — {soal.length} Contoh Soal SKD {topikInfo.namaLengkap}
          </h1>
          <p className="text-base text-duo-muted">{topikInfo.introParagraf}</p>
        </section>

        {/* Exam Info Box */}
        <section className="mb-8 rounded-2xl border-2 border-duo-gray bg-duo-gray/10 p-5">
          <div className="grid gap-3 sm:grid-cols-3 text-center">
            <div>
              <p className="text-lg font-black">{kategoriInfo.kode}</p>
              <p className="text-xs text-duo-muted">Kategori</p>
            </div>
            <div>
              <p className="text-lg font-black">{kategoriInfo.jumlahSoalSkd}</p>
              <p className="text-xs text-duo-muted">Soal dalam SKD</p>
            </div>
            <div>
              <p className="text-lg font-black">{kategoriInfo.ambangLulus}</p>
              <p className="text-xs text-duo-muted">Passing grade {kategoriInfo.kode}</p>
            </div>
          </div>
        </section>

        {/* Questions */}
        <section className="mb-10">
          <h2 className="mb-6 text-xl font-black">
            {soal.length} Contoh Soal {topikInfo.namaLengkap}
          </h2>

          <div className="flex flex-col gap-6">
            {soal.map((q, idx) => (
              <div key={q.code}>
                {/* CTA every 5 questions */}
                {idx > 0 && idx % 5 === 0 && (
                  <div className="mb-6 rounded-2xl border-2 border-duo-green bg-duo-green/5 p-5 text-center">
                    <p className="mb-2 font-black">Ingin lihat jawaban &amp; pembahasan?</p>
                    <p className="mb-3 text-sm text-duo-muted">
                      Daftar gratis di MasterCPNS untuk akses pembahasan lengkap semua soal.
                    </p>
                    <Link
                      href="/daftar"
                      className="inline-block rounded-xl bg-duo-green px-6 py-2 text-sm font-black uppercase text-white shadow-[0_3px_0_var(--color-duo-green-dark)] transition active:translate-y-0.5 active:shadow-none"
                    >
                      Daftar Gratis →
                    </Link>
                  </div>
                )}

                {/* Question card */}
                <div className="rounded-2xl border-2 border-duo-gray bg-white p-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wide text-duo-muted">
                    Soal {idx + 1} dari {soal.length}
                  </p>
                  <p className="mb-4 font-semibold leading-relaxed">{q.prompt}</p>
                  <ol className="flex flex-col gap-2">
                    {q.options.map((opt) => (
                      <li
                        key={opt.label}
                        className="flex gap-3 rounded-xl border border-duo-gray/50 px-4 py-3 text-sm"
                      >
                        <span className="shrink-0 font-black">{opt.label}.</span>
                        <span className="text-duo-muted">{opt.content}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Big CTA */}
        <section className="mb-10 rounded-3xl border-2 border-duo-green bg-duo-green/5 p-8 text-center">
          <h2 className="mb-2 text-xl font-black sm:text-2xl">
            Sudah coba soal-soal ini?
          </h2>
          <p className="mb-6 text-duo-muted">
            Latihan lebih banyak di MasterCPNS — 2.200+ soal, pembahasan lengkap, simulasi CAT BKN, XP &amp; streak harian. Gratis untuk mulai.
          </p>
          <Link
            href="/daftar"
            className="inline-block rounded-2xl bg-duo-green px-10 py-3 font-black uppercase tracking-wide text-white shadow-[0_4px_0_var(--color-duo-green-dark)] transition active:translate-y-1 active:shadow-none"
          >
            Daftar Gratis Sekarang →
          </Link>
        </section>

        {/* Related Topics */}
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-black">Topik Lain dalam {kategoriInfo.kode}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTopics.map((t) => (
              <Link
                key={t}
                href={`/bank-soal/${kategori}/${t}`}
                className="rounded-2xl border-2 border-duo-gray bg-white p-4 text-sm font-semibold transition hover:border-duo-blue hover:text-duo-blue"
              >
                {TOPIK_NAMA[t] ?? t} →
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-10">
          <h2 className="mb-6 text-xl font-black">Pertanyaan Umum tentang Soal {topikInfo.namaLengkap} CPNS</h2>
          <div className="flex flex-col gap-4">
            {topikInfo.faq.map((f, i) => (
              <div key={i} className="rounded-2xl border-2 border-duo-gray bg-white p-5">
                <h3 className="mb-2 font-black">{f.pertanyaan}</h3>
                <p className="text-sm text-duo-muted">{f.jawaban}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <footer className="border-t-2 border-duo-gray py-8 mt-4">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 text-center text-sm text-duo-muted">
          <div className="flex flex-wrap justify-center gap-4 font-bold">
            <Link href="/" className="hover:text-duo-green">Beranda</Link>
            <Link href="/bank-soal" className="hover:text-duo-green">Bank Soal</Link>
            <Link href={`/bank-soal/${kategori}`} className="hover:text-duo-green">
              Soal {kategoriInfo.kode}
            </Link>
            <Link href="/daftar" className="hover:text-duo-blue">Daftar Gratis</Link>
          </div>
          <p>MasterCPNS — teman belajar SKD-mu. Bukan aplikasi resmi BKN.</p>
        </div>
      </footer>
    </main>
  );
}
