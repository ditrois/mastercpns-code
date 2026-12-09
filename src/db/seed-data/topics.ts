import type { KategoriSkd } from "@/lib/constants";

export type TopikSeed = {
  slug: string;
  judul: string;
  deskripsi: string;
  /** Jumlah soal wajib untuk topik ini (kelipatan 5 → pelajaran berisi 5 soal) */
  jumlahSoal: number;
};

// Urutan array = urutan unit di jalur belajar
export const TOPIK: Record<KategoriSkd, TopikSeed[]> = {
  TWK: [
    { slug: "pancasila", judul: "Pancasila", deskripsi: "Sejarah, kedudukan, dan pengamalan Pancasila", jumlahSoal: 100 },
    { slug: "uud-1945", judul: "UUD 1945", deskripsi: "Konstitusi, amendemen, dan lembaga negara", jumlahSoal: 100 },
    { slug: "nkri-bhinneka", judul: "NKRI & Bhinneka Tunggal Ika", deskripsi: "Keutuhan NKRI dan keberagaman", jumlahSoal: 100 },
    { slug: "integritas-nasionalisme", judul: "Integritas & Nasionalisme", deskripsi: "Kejujuran, antikorupsi, dan cinta tanah air", jumlahSoal: 100 },
    { slug: "bela-negara", judul: "Bela Negara", deskripsi: "Kesadaran dan wujud bela negara", jumlahSoal: 100 },
    { slug: "bahasa-indonesia", judul: "Bahasa Indonesia", deskripsi: "Kaidah dan pemahaman bahasa Indonesia", jumlahSoal: 100 },
  ],
  TIU: [
    { slug: "analogi", judul: "Analogi Verbal", deskripsi: "Hubungan makna antar kata", jumlahSoal: 100 },
    { slug: "silogisme", judul: "Silogisme", deskripsi: "Penarikan simpulan logis", jumlahSoal: 100 },
    { slug: "penalaran-analitis", judul: "Penalaran Analitis", deskripsi: "Analisis informasi dan urutan", jumlahSoal: 100 },
    { slug: "deret-angka", judul: "Deret Angka", deskripsi: "Pola bilangan dan barisan", jumlahSoal: 100 },
    { slug: "aritmetika-perbandingan", judul: "Aritmetika & Perbandingan", deskripsi: "Hitung dasar dan perbandingan kuantitatif", jumlahSoal: 135 },
    { slug: "soal-cerita", judul: "Soal Cerita", deskripsi: "Penerapan hitung dalam narasi", jumlahSoal: 135 },
  ],
  TKP: [
    { slug: "pelayanan-publik", judul: "Pelayanan Publik", deskripsi: "Sikap melayani masyarakat", jumlahSoal: 135 },
    { slug: "jejaring-kerja", judul: "Jejaring Kerja", deskripsi: "Kolaborasi dan komunikasi efektif", jumlahSoal: 135 },
    { slug: "sosial-budaya", judul: "Sosial Budaya", deskripsi: "Adaptasi dalam keberagaman", jumlahSoal: 135 },
    { slug: "tik", judul: "Teknologi Informasi", deskripsi: "Pemanfaatan TIK secara profesional", jumlahSoal: 135 },
    { slug: "profesionalisme", judul: "Profesionalisme", deskripsi: "Etos dan mutu kerja", jumlahSoal: 135 },
    { slug: "anti-radikalisme", judul: "Anti-Radikalisme", deskripsi: "Menangkal radikalisme dan intoleransi", jumlahSoal: 135 },
  ],
};

export const SOAL_PER_PELAJARAN = 5;
