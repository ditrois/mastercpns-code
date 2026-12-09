import type { QuestionSeed } from "./types";

export const soalTkpB: QuestionSeed[] = [
  // ─────────────────────────────────────────────────────────────
  // Topik: tik (Teknologi Informasi) — 15 soal
  // ─────────────────────────────────────────────────────────────
  {
    code: "tkp-tik-001",
    category: "TKP",
    topic: "tik",
    prompt:
      "Instansi Anda baru meluncurkan aplikasi antrean daring untuk seluruh layanan. Seorang warga lanjut usia tampak kebingungan mendaftar melalui ponselnya dan hampir menyerah untuk pulang. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena mencerminkan orientasi pelayanan sekaligus solutif: warga terbantu saat itu juga dan usulan panduan serta loket bantuan digital mencegah masalah serupa terulang. Membiarkan warga mencoba sendiri (opsi D) adalah sikap paling buruk karena mengabaikan kewajiban ASN untuk melayani semua lapisan masyarakat.",
    options: [
      {
        label: "A",
        content:
          "Menyarankan warga tersebut meminta bantuan anggota keluarganya yang lebih paham teknologi di rumah.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Membantu warga tersebut mendaftar sampai selesai agar ia tetap terlayani hari itu.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Membimbing warga tersebut langkah demi langkah sampai berhasil, lalu mengusulkan panduan sederhana dan loket bantuan digital bagi pengguna yang kesulitan.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Membiarkan warga mencoba sendiri karena setiap orang memang harus belajar aplikasi baru.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengarahkan warga ke petugas informasi karena pendaftaran bukan bagian dari tugas Anda.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-tik-002",
    category: "TKP",
    topic: "tik",
    prompt:
      "Anda menyadari beberapa rekan kerja menuliskan kata sandi aplikasi kepegawaian pada kertas yang ditempel di monitor masing-masing sehingga mudah dibaca siapa pun. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena menggabungkan teguran persuasif kepada rekan dengan usulan perbaikan sistemik berupa sosialisasi keamanan akun, sesuai nilai ASN yang proaktif menjaga keamanan data. Menganggapnya bukan urusan Anda (opsi C) paling buruk karena membiarkan risiko kebocoran data instansi.",
    options: [
      {
        label: "A",
        content:
          "Mengingatkan rekan-rekan secara baik-baik tentang risiko keamanan data dan mengusulkan kepada atasan sosialisasi praktik pengamanan akun di unit kerja.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Melaporkan kebiasaan itu ke pengelola TI tanpa berbicara terlebih dahulu dengan rekan-rekan.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Tidak ikut campur karena pengelolaan kata sandi adalah urusan pribadi masing-masing pegawai.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mengingatkan rekan-rekan agar menyimpan kata sandi di tempat yang tidak terlihat orang lain.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Hanya memastikan kata sandi milik Anda sendiri tersimpan dengan aman.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-tik-003",
    category: "TKP",
    topic: "tik",
    prompt:
      "Sebuah pesan berantai berisi informasi keliru tentang persyaratan layanan di instansi Anda beredar luas di grup WhatsApp warga dan mulai banyak ditanyakan pemohon. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena menempuh langkah verifikasi lalu klarifikasi melalui kanal resmi instansi sehingga informasi benar tersebar luas dan kredibel. Mengabaikan hoaks (opsi B) paling buruk karena membiarkan warga dirugikan oleh informasi yang salah.",
    options: [
      {
        label: "A",
        content:
          "Meneruskan pesan tersebut kepada atasan dan menunggu arahan lebih lanjut.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mengabaikannya karena pesan berantai seperti itu biasanya hilang dengan sendirinya.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Mengirimkan klarifikasi pribadi berisi informasi yang benar ke grup tempat pesan itu beredar.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Menjelaskan informasi yang benar hanya jika ada warga yang bertanya langsung kepada Anda.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Memverifikasi informasi ke unit terkait, lalu berkoordinasi dengan tim humas agar klarifikasi resmi segera disebarkan melalui kanal instansi.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-tik-004",
    category: "TKP",
    topic: "tik",
    prompt:
      "Rekan satu tim meminta kata sandi akun sistem keuangan Anda karena akunnya bermasalah, padahal ada data yang harus selesai diinput hari ini. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena menjaga integritas dan keamanan akun tanpa mengorbankan penyelesaian pekerjaan: kata sandi tetap rahasia, akun rekan diurus pemulihannya, dan input data tetap berjalan di bawah kendali Anda. Memberikan kata sandi atas dasar saling percaya (opsi D) paling buruk karena melanggar prinsip keamanan informasi.",
    options: [
      {
        label: "A",
        content:
          "Menolak memberikan kata sandi dan menyarankan rekan segera melapor ke admin sistem.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Menolak secara santun, membantu rekan menghubungi admin agar akunnya dipulihkan, dan menawarkan penginputan data melalui akun Anda dengan Anda yang mengoperasikan.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Memberikan kata sandi kepada rekan, lalu segera menggantinya setelah pekerjaan selesai.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Memberikan kata sandi karena kalian saling percaya dan pekerjaan harus selesai hari ini.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Memberi tahu atasan tentang kendala akun rekan agar dicarikan jalan keluar.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-tik-005",
    category: "TKP",
    topic: "tik",
    prompt:
      "Sistem antrean digital di loket pelayanan tiba-tiba tidak bisa diakses ketika antrean warga sedang panjang-panjangnya. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena memadukan pelaporan gangguan, keberlangsungan layanan lewat prosedur manual, dan komunikasi kepada warga — wujud sikap adaptif dan berorientasi pelayanan. Menghentikan pelayanan sambil menunggu instruksi (opsi B) paling buruk karena pasif dan merugikan warga yang sudah menunggu.",
    options: [
      {
        label: "A",
        content:
          "Melaporkan gangguan ke tim TI dan meminta warga bersabar menunggu sampai sistem pulih.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Menunggu instruksi atasan sambil menghentikan pelayanan untuk sementara.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Langsung melayani tanpa nomor antrean agar cepat selesai meskipun berisiko tidak tertib.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Segera melaporkan gangguan ke tim TI, mengaktifkan pencatatan antrean manual agar pelayanan tetap berjalan, dan menginformasikan perkiraan waktu tunggu kepada warga.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Meminta warga datang kembali esok hari ketika sistem sudah kembali normal.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-tik-006",
    category: "TKP",
    topic: "tik",
    prompt:
      "Unit Anda memulai program digitalisasi arsip, tetapi seorang pegawai senior menolak beralih karena merasa cara manual lebih aman dan sudah puluhan tahun terbiasa. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena mengedepankan dialog empatik, edukasi manfaat, dan pendampingan selama transisi sehingga perubahan diterima tanpa konflik — cerminan sikap adaptif sekaligus menghargai rekan. Mengerjakan sendiri bagian beliau (opsi D) paling buruk karena membiarkan penolakan berlanjut dan tidak menyelesaikan akar masalah.",
    options: [
      {
        label: "A",
        content:
          "Mengajak pegawai senior berdiskusi untuk memahami kekhawatirannya, menunjukkan manfaat dan keamanan sistem baru, serta menawarkan pendampingan selama masa transisi.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Membiarkan beliau tetap bekerja secara manual asalkan target unit tercapai.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Menawarkan diri melatih pegawai senior mengoperasikan sistem arsip digital.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Mengerjakan sendiri bagian digitalisasi milik beliau agar tidak timbul konflik.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menyampaikan kepada atasan agar pegawai senior tersebut diberi pemahaman khusus.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-tik-007",
    category: "TKP",
    topic: "tik",
    prompt:
      "Anda ditugaskan mengelola akun media sosial resmi instansi. Sebuah unggahan mendapat banyak komentar keluhan pedas dari warga soal lambatnya layanan. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena keluhan direspons santun, diteruskan ke unit terkait untuk ditindaklanjuti, dan warga diberi kabar perkembangannya — pelayanan publik yang responsif dan transparan. Menghapus komentar pedas (opsi C) paling buruk karena menutup partisipasi publik dan berpotensi memperburuk kepercayaan.",
    options: [
      {
        label: "A",
        content:
          "Meneruskan tangkapan layar komentar ke unit terkait tanpa membalas warga di kolom komentar.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Membalas komentar dengan permintaan maaf dan penjelasan standar dari instansi.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Menghapus komentar-komentar pedas agar citra instansi tetap terjaga.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menanggapi keluhan secara santun sesuai pedoman, mencatat pokok masalahnya, meneruskan ke unit terkait, lalu menginformasikan perkembangan penanganannya kepada warga.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Menonaktifkan kolom komentar untuk sementara agar keluhan tidak semakin melebar.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-tik-008",
    category: "TKP",
    topic: "tik",
    prompt:
      "Anda melihat rekan kerja menyalin berkas berisi data pribadi para pemohon layanan ke flashdisk miliknya untuk dikerjakan di rumah tanpa izin siapa pun. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena mengingatkan langsung dengan dasar aturan kerahasiaan data sekaligus menawarkan mekanisme kerja yang aman, sehingga masalah selesai tanpa mempermalukan rekan. Menganggap hal itu wajar (opsi E) paling buruk karena menormalisasi pelanggaran perlindungan data warga.",
    options: [
      {
        label: "A",
        content:
          "Diam saja, tetapi memastikan Anda sendiri tidak pernah melakukan hal serupa.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Mengingatkan rekan bahwa data warga bersifat rahasia dan tidak boleh dipindahkan ke perangkat pribadi tanpa izin, lalu menyarankan mekanisme kerja aman sesuai kebijakan pengelola data.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menyarankan rekan meminta izin atasan dan menggunakan perangkat yang disetujui sebelum membawa data ke luar kantor.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Melaporkan kebiasaan rekan itu langsung kepada atasan tanpa berbicara dengannya.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Menganggapnya wajar karena pekerjaan memang harus selesai meski dibawa pulang.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-tik-009",
    category: "TKP",
    topic: "tik",
    prompt:
      "Beberapa rekan kantor menerima surel yang mengatasnamakan pengelola sistem dan meminta pembaruan kata sandi melalui tautan yang mencurigakan. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena mencegah korban lebih banyak dengan peringatan cepat sekaligus melibatkan tim TI untuk peringatan resmi — proaktif melindungi keamanan sistem instansi. Membuka tautan untuk memastikan (opsi C) paling buruk karena tindakan impulsif yang justru berisiko membuat akun Anda diretas.",
    options: [
      {
        label: "A",
        content:
          "Melaporkan surel mencurigakan tersebut ke tim TI instansi.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Menghapus surel itu dari kotak masuk Anda dan melanjutkan pekerjaan.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Mencoba membuka tautannya terlebih dahulu untuk memastikan kebenaran isinya.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Memperingatkan rekan-rekan satu ruangan saja agar berhati-hati terhadap surel itu.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Segera memperingatkan rekan-rekan agar tidak mengeklik tautan itu dan melaporkannya ke tim TI supaya diterbitkan peringatan resmi.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-tik-010",
    category: "TKP",
    topic: "tik",
    prompt:
      "Instansi mengganti proses persuratan manual dengan aplikasi tata naskah dinas elektronik. Anda belum menguasai aplikasinya, sementara pekerjaan persuratan terus berdatangan. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena menunjukkan kemauan belajar mandiri, keaktifan bertanya, dan komitmen tetap bekerja dengan sistem baru — sikap adaptif terhadap perubahan teknologi. Meminta rekan mengerjakan bagian Anda (opsi A) paling buruk karena menghindar dari tanggung jawab dan menghambat pengembangan diri.",
    options: [
      {
        label: "A",
        content:
          "Meminta rekan yang sudah mahir mengerjakan bagian Anda sampai Anda merasa benar-benar siap.",
        weight: 1,
      },
      {
        label: "B",
        content:
          "Meminta izin atasan untuk sementara tetap memakai cara manual sampai ada pelatihan resmi.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mempelajari aplikasi secara mandiri melalui panduan, aktif bertanya kepada rekan yang mahir, dan tetap menyelesaikan pekerjaan dengan aplikasi baru meski awalnya lambat.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Meminta rekan yang mahir mengajari Anda pada waktu senggang.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Tetap menggunakan cara manual secara diam-diam karena hasil akhirnya sama saja.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-tik-011",
    category: "TKP",
    topic: "tik",
    prompt:
      "Anda melihat rekan mengunggah foto dokumen permohonan warga — lengkap dengan NIK dan alamat — ke media sosial pribadinya sebagai bukti sedang lembur. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena unggahan segera dihapus sehingga risiko penyalahgunaan data warga terhenti, disertai edukasi tentang kewajiban ASN menjaga kerahasiaan informasi. Tidak ikut campur (opsi D) paling buruk karena membiarkan data pribadi warga terekspos dan berpotensi disalahgunakan.",
    options: [
      {
        label: "A",
        content:
          "Melaporkan unggahan itu kepada atasan agar segera ditindaklanjuti.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Segera meminta rekan menghapus unggahan itu, menjelaskan risiko penyalahgunaan data pribadi warga, dan mengingatkan kewajiban ASN menjaga kerahasiaan informasi.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Mengomentari unggahan itu dengan candaan agar rekan menyadarinya sendiri.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Tidak ikut campur karena itu adalah akun media sosial pribadi rekan Anda.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Meminta rekan menghapus unggahan tersebut secepatnya.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-tik-012",
    category: "TKP",
    topic: "tik",
    prompt:
      "Sebuah video yang memotong konteks pernyataan pimpinan instansi Anda menjadi viral dan memicu komentar negatif. Anda kebetulan memiliki rekaman utuh acara tersebut. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena klarifikasi disalurkan melalui tim humas sebagai kanal resmi sehingga akurat, terkoordinasi, dan tidak memperkeruh keadaan. Membiarkannya begitu saja (opsi C) paling buruk karena pasif membiarkan reputasi instansi dirusak informasi yang menyesatkan.",
    options: [
      {
        label: "A",
        content:
          "Membalas satu per satu komentar negatif di media sosial untuk membela pimpinan.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Mengunggah penjelasan berisi konteks lengkap kejadian melalui akun pribadi Anda.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Membiarkannya saja karena isu viral biasanya cepat berlalu.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menunggu arahan pimpinan sebelum melakukan tindakan apa pun.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Menyampaikan informasi dan rekaman utuh kepada tim humas agar klarifikasi resmi segera disusun, tanpa ikut berdebat di kolom komentar.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-tik-013",
    category: "TKP",
    topic: "tik",
    prompt:
      "Seseorang yang mengaku dari lembaga penelitian menghubungi Anda dan meminta salinan basis data penerima bantuan sosial untuk keperluan riset, tanpa surat permohonan resmi. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena menolak permintaan tanpa dasar resmi, mengarahkan pada prosedur permohonan data yang sah, dan melaporkan kejadian sebagai antisipasi penyalahgunaan — integritas dan kepatuhan prosedur berjalan bersamaan. Memberikan data begitu saja (opsi B) paling buruk karena melanggar perlindungan data pribadi warga.",
    options: [
      {
        label: "A",
        content:
          "Menolak memberikan data karena tidak ada surat permohonan resmi.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Memberikan data tersebut karena penelitian merupakan kepentingan yang baik.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Menolak memberikan data, mengarahkan pemohon menempuh prosedur permohonan data resmi, lalu melaporkan permintaan itu kepada atasan sebagai antisipasi.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Memberikan data yang sebagian sudah Anda samarkan karena menilai risetnya bermanfaat.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Menanyakan terlebih dahulu kepada atasan apakah data itu boleh diberikan.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-tik-014",
    category: "TKP",
    topic: "tik",
    prompt:
      "Jaringan internet kantor sering terputus sehingga penginputan permohonan layanan daring warga tersendat hampir setiap hari. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena gangguan didokumentasikan dan dilaporkan agar diperbaiki tuntas, sambil disiapkan alternatif sementara supaya layanan warga tidak terhenti — solutif dan berorientasi pelayanan. Sekadar mengeluh kepada rekan tanpa melapor (opsi C) paling buruk karena tidak menghasilkan perbaikan apa pun.",
    options: [
      {
        label: "A",
        content:
          "Menggunakan koneksi internet pribadi Anda setiap kali jaringan kantor terputus.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Melaporkan gangguan ke unit TI setiap kali kejadian itu terulang.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Mengeluhkan kondisi tersebut kepada sesama rekan tanpa pernah melapor.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mendokumentasikan pola gangguan, melaporkannya ke unit TI, dan mengusulkan alternatif sementara seperti pengaturan jadwal input agar layanan warga tidak terhenti.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Menunda seluruh penginputan sampai jaringan benar-benar stabil kembali.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-tik-015",
    category: "TKP",
    topic: "tik",
    prompt:
      "Anda berhasil membuat formula otomatis pada aplikasi lembar kerja yang memangkas waktu rekapitulasi data unit dari dua hari menjadi dua jam. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena inovasi dibagikan kepada seluruh tim dan diusulkan menjadi prosedur bersama sehingga manfaatnya dirasakan organisasi, bukan pribadi — cerminan kolaborasi dan orientasi mutu. Merahasiakannya demi terlihat unggul (opsi C) paling buruk karena egois dan menghambat kemajuan tim.",
    options: [
      {
        label: "A",
        content:
          "Membagikan cara kerja formula itu kepada seluruh tim dan mengusulkan kepada atasan agar dijadikan prosedur bersama, lengkap dengan panduan penggunaannya.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Melaporkan inovasi itu kepada atasan agar dicatat sebagai prestasi pribadi Anda.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Merahasiakannya agar kinerja Anda selalu tampak paling unggul di unit.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mengajari rekan yang datang meminta bantuan menggunakan formula tersebut.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Menggunakannya untuk pekerjaan sendiri dan menjelaskannya hanya jika ada yang bertanya.",
        weight: 2,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // Topik: profesionalisme — 15 soal
  // ─────────────────────────────────────────────────────────────
  {
    code: "tkp-profesionalisme-001",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Laporan triwulan unit Anda harus diserahkan besok pagi, tetapi sore ini atasan memberi tugas mendadak mendampingi rapat lintas unit hingga malam. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena menunjukkan manajemen prioritas yang matang dan komunikasi terbuka kepada atasan sehingga kedua tugas selesai tanpa mengorbankan mutu. Meminta tenggat diundur sambil berdalih bukan salah Anda (opsi B) paling buruk karena menghindar dari tanggung jawab.",
    options: [
      {
        label: "A",
        content:
          "Mendampingi rapat sesuai perintah, lalu menyelesaikan laporan pada malam harinya.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Meminta tenggat laporan diundur karena tugas mendadak itu bukan kesalahan Anda.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Menyusun ulang prioritas, mengomunikasikan kondisi kepada atasan, dan menyelesaikan keduanya dengan pembagian waktu yang jelas, termasuk lembur bila diperlukan.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Menyerahkan laporan seadanya agar kedua tugas sama-sama dianggap selesai.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Meminta rekan setim menggantikan Anda mendampingi rapat agar laporan bisa selesai.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-002",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Anda menemukan kesalahan perhitungan pada laporan yang kemarin sudah Anda serahkan dan ternyata telah diteruskan atasan kepada pimpinan. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena kesalahan segera diakui secara jujur, dikoreksi, dan diikuti perbaikan prosedur agar tidak terulang — wujud integritas dan akuntabilitas ASN. Berdiam diri (opsi E) paling buruk karena membiarkan pimpinan mengambil keputusan berdasarkan data yang keliru.",
    options: [
      {
        label: "A",
        content:
          "Segera memberi tahu atasan tentang kesalahan itu, menyampaikan koreksinya, meminta maaf, dan memperbaiki prosedur kerja agar tidak terulang.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Memperbaiki laporan dan mengirimkan revisinya kepada atasan.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Memperbaiki angka itu diam-diam pada arsip Anda dan berharap tidak ada yang menyadarinya.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Menunggu momen yang tepat untuk menyampaikan kesalahan itu kepada atasan.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Berdiam diri karena laporan sudah telanjur berada di tangan pimpinan.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-003",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Setelah pengurusan izin selesai sesuai prosedur, seorang pemohon menitipkan amplop berisi uang \"tanda terima kasih\" melalui petugas keamanan untuk Anda. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena selain menolak dan mengembalikan pemberian, Anda juga melaporkannya sesuai ketentuan pelaporan gratifikasi sehingga integritas terjaga secara prosedural. Menerima dengan alasan diberikan tanpa syarat (opsi D) paling buruk karena gratifikasi terkait jabatan tetap dilarang.",
    options: [
      {
        label: "A",
        content:
          "Menerimanya, lalu menyumbangkan uang tersebut untuk kegiatan sosial kantor.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Menyerahkan amplop itu kepada atasan agar beliau yang memutuskan penanganannya.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mengembalikan amplop itu kepada pemohon disertai penjelasan yang sopan.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Menerimanya karena diberikan setelah layanan selesai dan tanpa syarat apa pun.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menolak pemberian itu, mengembalikannya dengan penjelasan bahwa ASN dilarang menerima gratifikasi, dan melaporkan kejadian tersebut sesuai ketentuan pelaporan gratifikasi.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-004",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Dalam rapat evaluasi, atasan mengkritik hasil kerja Anda dengan nada tinggi di hadapan seluruh rekan. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena kritik diterima dengan kepala dingin, ditindaklanjuti dengan klarifikasi personal dan rencana perbaikan — profesional serta menjaga hubungan kerja. Membantah di depan forum (opsi D) paling buruk karena impulsif dan memperkeruh suasana rapat.",
    options: [
      {
        label: "A",
        content:
          "Menjelaskan kendala yang Anda hadapi saat itu juga di dalam forum rapat.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mendengarkan kritik dengan tenang, mencatat poin perbaikannya, lalu menemui atasan setelah rapat untuk mengklarifikasi hal yang belum jelas dan menyampaikan rencana perbaikan.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menerima kritik itu dan langsung memperbaiki pekerjaan sesuai catatan rapat.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Membantah di depan forum karena merasa dipermalukan oleh cara atasan menegur.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Diam saja sambil memendam perasaan bahwa cara atasan menegur tidak adil.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-005",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Anda mengetahui seorang rekan sekantor beberapa kali menitipkan presensi kepada rekan lain padahal ia datang terlambat. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena mengedepankan teguran persuasif dengan dasar aturan disiplin, sekaligus menegaskan konsekuensi jalur resmi bila terus berulang — integritas ditegakkan tanpa langsung memutus hubungan baik. Memaklumi perbuatan itu (opsi A) paling buruk karena membiarkan pelanggaran disiplin menjadi kebiasaan.",
    options: [
      {
        label: "A",
        content:
          "Memaklumi karena sesekali datang terlambat adalah hal yang manusiawi.",
        weight: 1,
      },
      {
        label: "B",
        content:
          "Mengingatkan rekan bahwa perbuatannya dapat berujung pada hukuman disiplin.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Menjauh dari urusan itu agar hubungan pertemanan tetap terjaga.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Menegur rekan itu secara pribadi, mengingatkan bahwa titip presensi melanggar disiplin ASN, dan mendorongnya berhenti sebelum Anda sampaikan melalui jalur resmi.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Melaporkannya langsung kepada atasan tanpa berbicara dahulu dengan rekan tersebut.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-006",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Sebuah perusahaan yang sedang mengurus perizinan di unit Anda menawari Anda pekerjaan sampingan sebagai konsultan dengan honor yang menggiurkan. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena tawaran ditolak tegas atas dasar konflik kepentingan dan diinformasikan kepada atasan sebagai langkah mitigasi — integritas dijaga secara transparan. Menerima diam-diam (opsi E) paling buruk karena menempatkan kepentingan pribadi di atas objektivitas tugas.",
    options: [
      {
        label: "A",
        content:
          "Menolak tawaran tersebut secara tegas karena berbenturan dengan tugas Anda, lalu menginformasikannya kepada atasan sebagai langkah mitigasi konflik kepentingan.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Menerimanya selama pekerjaan sampingan itu dikerjakan di luar jam kantor.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Meminta pendapat atasan terlebih dahulu apakah tawaran itu boleh diterima.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Menolak tawaran itu dengan alasan kesibukan tanpa menyinggung soal konflik kepentingan.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Menerimanya secara diam-diam karena honornya sangat membantu kebutuhan keluarga.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-007",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Kantor menawarkan pelatihan daring peningkatan kompetensi, tetapi jadwalnya bersamaan dengan periode pekerjaan Anda yang sedang padat. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena pengembangan diri tetap dikejar melalui perencanaan waktu yang realistis dan koordinasi dengan atasan sehingga pekerjaan tidak terbengkalai. Tidak mendaftar karena tidak memengaruhi gaji (opsi C) paling buruk karena mengabaikan kewajiban ASN untuk terus meningkatkan kompetensi.",
    options: [
      {
        label: "A",
        content:
          "Mendaftar tetapi mengikutinya seperlunya saja, yang penting mendapat sertifikat.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Menunda keikutsertaan ke angkatan pelatihan berikutnya dan fokus pada pekerjaan.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Tidak mendaftar karena pelatihan itu tidak memengaruhi gaji Anda.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Tetap mendaftar setelah menyusun pembagian waktu yang realistis dan berkoordinasi dengan atasan agar pelatihan dan pekerjaan sama-sama berjalan.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Mendaftar dan mengejar materi melalui rekaman ketika beban pekerjaan mulai longgar.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-008",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Target pekerjaan Anda pekan ini selesai lebih cepat dari jadwal, sementara beberapa rekan satu tim masih kewalahan mengejar tenggat. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena bantuan diarahkan ke rekan yang paling membutuhkan melalui koordinasi dengan ketua tim sehingga pembagian tugas tetap tertib dan target tim tercapai bersama. Menikmati waktu senggang (opsi C) paling buruk karena mengabaikan keberhasilan tim demi kenyamanan pribadi.",
    options: [
      {
        label: "A",
        content:
          "Langsung membantu rekan terdekat yang terlihat paling kesulitan.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Menawarkan bantuan kepada rekan yang bebannya paling berat setelah berkoordinasi dengan ketua tim agar pembagian tugas tetap tertib.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menikmati waktu senggang karena target pribadi Anda sudah terpenuhi.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menggunakan sisa waktu untuk memeriksa ulang dan menyempurnakan hasil kerja Anda sendiri.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Menunggu rekan meminta bantuan terlebih dahulu agar tidak dianggap ikut campur.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-009",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Paman Anda datang ke kantor dan meminta berkas permohonannya diproses lebih dahulu karena Anda bekerja di unit tersebut. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena prosedur dan asas keadilan pelayanan ditegakkan dengan santun, sambil tetap membantu secara wajar melalui pengecekan kelengkapan berkas. Mendahulukan berkas paman (opsi B) paling buruk karena merupakan bentuk penyalahgunaan kedudukan untuk kepentingan keluarga.",
    options: [
      {
        label: "A",
        content:
          "Meminta rekan lain yang memproses berkas paman agar Anda tidak dianggap berpihak.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mendahulukan berkas paman karena beliau masih keluarga dekat Anda.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Menolak mendahulukan dan mempersilakan paman mengikuti antrean seperti pemohon lain.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Memprosesnya sesuai urutan, tetapi memberi paman kabar perkembangan berkas setiap hari secara khusus.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Menjelaskan dengan santun bahwa semua permohonan diproses sesuai urutan dan prosedur, lalu membantu memastikan berkas paman lengkap agar tidak bolak-balik.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-010",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Hasil survei kepuasan masyarakat menunjukkan nilai unit Anda menurun, terutama pada aspek ketepatan waktu layanan. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena masalah dianalisis bersama tim, diikuti usulan perbaikan alur kerja dan target waktu yang dipantau — orientasi mutu dan perbaikan berkelanjutan. Menyalahkan unit lain (opsi D) paling buruk karena melempar tanggung jawab tanpa upaya perbaikan.",
    options: [
      {
        label: "A",
        content:
          "Menunggu arahan atasan mengenai tindak lanjut hasil survei tersebut.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mempercepat penyelesaian bagian pekerjaan Anda sendiri agar tidak menjadi penyebab keterlambatan.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Mengajak tim mengevaluasi titik-titik keterlambatan, mengusulkan perbaikan alur kerja, dan menetapkan target waktu layanan yang dipantau bersama.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Menyalahkan unit lain yang sering terlambat memasok data ke unit Anda.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menganggap penurunan itu wajar karena jumlah pemohon memang sedang meningkat.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-011",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Menjelang jam pulang, atasan meminta Anda menyiapkan bahan paparan untuk besok pagi, padahal Anda sudah berjanji menjemput anak sekolah sore itu. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena kondisi pribadi dikomunikasikan secara terbuka disertai alternatif solusi sehingga tugas tetap tuntas tanpa mengingkari tanggung jawab keluarga. Menolak mentah-mentah dengan dalih di luar jam kerja (opsi A) paling buruk karena kaku dan mengabaikan kebutuhan organisasi yang mendesak.",
    options: [
      {
        label: "A",
        content:
          "Menolak karena permintaan mendadak di luar jam kerja bukan kewajiban Anda.",
        weight: 1,
      },
      {
        label: "B",
        content:
          "Menyampaikan kondisi Anda kepada atasan, mengusulkan solusi seperti mengerjakan dari rumah malam ini atau berbagi tugas, dan memastikan bahan siap sebelum besok pagi.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Meminta rekan lain menggantikan Anda menyiapkan bahan paparan itu.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Menjemput anak terlebih dahulu, lalu kembali mengerjakan bahan hingga selesai malam itu.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Mengerjakannya seadanya agar Anda bisa segera pulang menjemput anak.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-012",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Anda keliru menginput nomor rekening seorang penerima bantuan sehingga pencairannya tertunda. Warga tersebut datang ke kantor dengan wajah kecewa. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena kesalahan diakui jujur, langsung diperbaiki hari itu juga, dan warga dikabari hasilnya — akuntabilitas dan pelayanan prima berjalan beriringan. Menyalahkan data warga (opsi D) paling buruk karena melempar kesalahan kepada pihak yang justru dirugikan.",
    options: [
      {
        label: "A",
        content:
          "Meminta maaf kepada warga dan segera memperbaiki data rekening yang keliru.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Menjelaskan bahwa keterlambatan seperti ini biasa terjadi di dalam sistem.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Meneruskan persoalan itu ke bagian yang menangani perbaikan data.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Mengatakan bahwa kesalahan kemungkinan berasal dari data yang diberikan warga sendiri.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Meminta maaf, menjelaskan duduk persoalannya dengan jujur, segera mengurus perbaikan data hari itu juga, dan mengabari warga begitu pencairan berhasil.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-013",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Pegawai baru di tim Anda berulang kali menanyakan hal-hal dasar yang sebenarnya sudah pernah dijelaskan, sehingga pekerjaan Anda sering terjeda. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena pembimbingan dilakukan terstruktur disertai catatan panduan sehingga pegawai baru cepat mandiri dan gangguan pekerjaan berkurang secara permanen. Menjawab sekenanya agar ia segan bertanya (opsi D) paling buruk karena mematikan semangat belajar rekan dan merusak kerja sama tim.",
    options: [
      {
        label: "A",
        content:
          "Mengarahkannya untuk bertanya kepada pegawai lain yang lebih senggang.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Menjawab setiap pertanyaannya dengan sabar meskipun pekerjaan Anda terjeda.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Meluangkan waktu khusus untuk membimbingnya secara terstruktur dan membuatkan catatan panduan agar ia mandiri, sambil tetap terbuka jika muncul kendala baru.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Menjawab sekenanya agar ia menjadi segan untuk bertanya lagi.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Memintanya mencatat setiap penjelasan supaya tidak menanyakan hal yang sama berulang kali.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-014",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Anda ditunjuk memimpin rapat pukul 08.00, tetapi di perjalanan ban kendaraan Anda bocor dan diperkirakan Anda terlambat sekitar 30 menit. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena rapat tetap berjalan tepat waktu melalui pendelegasian yang jelas dan komunikasi dini kepada peserta — disiplin waktu dan tanggung jawab tetap terjaga meski ada kendala. Menjadikan ban bocor sebagai pembenaran (opsi E) paling buruk karena menghindari tanggung jawab atas kelancaran rapat.",
    options: [
      {
        label: "A",
        content:
          "Bergegas menuju kantor tanpa mengabari siapa pun agar peserta tidak panik.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Meminta rapat berjalan tanpa Anda dan membaca notulanya setelah tiba di kantor.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mengabari peserta bahwa rapat mundur 30 menit dan meminta maaf atas keterlambatan.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Segera menghubungi peserta, meminta wakil Anda membuka rapat sesuai agenda yang telah Anda kirimkan, dan bergabung secepatnya begitu tiba.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Menjadikan ban bocor sebagai alasan bahwa keterlambatan bukan tanggung jawab Anda.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-profesionalisme-015",
    category: "TKP",
    topic: "profesionalisme",
    prompt:
      "Usulan penyederhanaan alur kerja yang telah Anda susun dengan matang ditolak atasan tanpa penjelasan yang rinci. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena penolakan disikapi dengan kedewasaan profesional: memahami pertimbangan atasan, memperbaiki usulan, dan mengajukannya kembali dengan data pendukung. Menyebarkan kekecewaan bahwa atasan antikritik (opsi C) paling buruk karena merusak kepercayaan dan suasana kerja.",
    options: [
      {
        label: "A",
        content:
          "Meminta waktu untuk memahami pertimbangan atasan, memperbaiki usulan berdasarkan masukan itu, dan mengajukannya kembali pada momen yang tepat dengan data pendukung.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Meminta rekan senior menyampaikan ulang usulan itu atas nama tim.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menyampaikan kekecewaan Anda kepada rekan-rekan bahwa atasan antikritik.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menerima keputusan atasan dan menyimpan usulan itu untuk diajukan kembali kelak.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Berhenti membuat usulan apa pun karena merasa tidak dihargai.",
        weight: 2,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // Topik: anti-radikalisme — 15 soal
  // ─────────────────────────────────────────────────────────────
  {
    code: "tkp-anti-radikalisme-001",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Di grup WhatsApp kantor, seorang rekan membagikan tautan artikel yang memprovokasi kebencian terhadap kelompok agama tertentu. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena mengedepankan teguran persuasif secara pribadi, pelurusan informasi dengan santun, dan eskalasi ke atasan hanya bila berulang — mencegah penyebaran kebencian tanpa konfrontasi terbuka. Membiarkannya sebagai sekadar bahan diskusi (opsi B) paling buruk karena menormalisasi konten provokatif di lingkungan kerja.",
    options: [
      {
        label: "A",
        content:
          "Melaporkan langsung kepada atasan tanpa berkomunikasi dahulu dengan rekan tersebut.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Membiarkannya karena menganggap tautan itu sekadar bahan diskusi biasa.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Mengingatkan rekan itu secara pribadi agar tidak menyebarkan konten seperti itu, meluruskan isinya dengan santun di grup bila diperlukan, dan melaporkan kepada atasan jika terus berulang.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Menegur rekan tersebut secara pribadi agar menghapus pesan itu dan tidak mengulanginya.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Keluar dari grup agar tidak ikut terlibat dalam perdebatan.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-002",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Rekan kerja mengajak Anda mengikuti kajian rutin di luar kantor yang setelah Anda telusuri, materinya kerap merendahkan penganut keyakinan lain. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena menolak dengan santun sekaligus mengedukasi rekan tentang bahaya materi intoleran dan mengajaknya lebih kritis memilih forum — penolakan yang tetap merangkul. Ikut bergabung karena tidak enak menolak (opsi D) paling buruk karena membuka pintu keterpaparan paham intoleran.",
    options: [
      {
        label: "A",
        content:
          "Menolak ajakan itu dengan santun, menyampaikan alasan Anda tentang bahaya materi yang merendahkan kelompok lain, dan mengajak rekan lebih kritis memilih forum.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Menolak ajakan itu sambil mulai menjauhi rekan tersebut dalam urusan pekerjaan.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Menolak ajakan tersebut dengan alasan kesibukan tanpa memperpanjang pembahasan.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Ikut bergabung karena diajak teman dekat dan merasa tidak enak menolak.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menghadiri kajian itu sekali untuk memastikan sendiri sebelum memutuskan menolak.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-003",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Anda melihat pegawai muda di unit Anda kerap membagikan ulang unggahan yang membenarkan kekerasan atas nama keyakinan di akun media sosialnya. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena pendekatan dialog dari hati ke hati lebih efektif menjangkau pegawai yang mulai terpapar, sambil tetap menyiapkan jalur resmi melalui atasan atau pembina kepegawaian bila tanda-tandanya menguat. Menyindirnya di media sosial (opsi C) paling buruk karena konfrontasi publik justru dapat membuatnya semakin tertutup.",
    options: [
      {
        label: "A",
        content:
          "Berhenti mengikuti akunnya agar Anda tidak terpapar unggahan serupa.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Mengingatkannya bahwa unggahan seperti itu melanggar kode etik ASN dan dapat berujung hukuman disiplin.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Menyindirnya melalui media sosial agar ia sadar telah salah jalan.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Melaporkannya langsung kepada atasan tanpa pernah berbicara dengannya.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Mengajaknya berbincang dari hati ke hati untuk memahami pemikirannya, memberikan sudut pandang yang menyejukkan, dan melibatkan atasan atau pembina kepegawaian bila tanda-tandanya menguat.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-004",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Panitia acara keagamaan kantor mengusulkan seorang penceramah yang dikenal sering melontarkan ujaran yang merendahkan kelompok lain. Anda salah satu anggota panitia. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena keberatan disampaikan terbuka di forum disertai bukti rekam jejak dan solusi alternatif penceramah yang merangkul — menjaga kantor dari bibit intoleransi secara konstruktif. Tidak hadir tanpa menyampaikan alasan (opsi C) paling buruk karena menghindar tanpa upaya mencegah dampak buruk acara.",
    options: [
      {
        label: "A",
        content:
          "Menyampaikan keberatan kepada ketua panitia secara pribadi dan menyerahkan keputusan sepenuhnya kepadanya.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Menyampaikan keberatan dalam forum panitia disertai rekam jejak penceramah itu, lalu mengusulkan alternatif penceramah yang menyejukkan dan merangkul semua pihak.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Memilih tidak hadir pada acara itu tanpa menyampaikan alasan apa pun.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mengusulkan nama penceramah pengganti tanpa membahas rekam jejak calon sebelumnya.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Mengikuti saja keputusan panitia karena Anda bukan pengambil keputusan akhir.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-005",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Seorang rekan menolak tergabung dalam satu kelompok kerja dengan pegawai yang berbeda keyakinan dan meminta susunan tim diubah. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena mengutamakan dialog tentang profesionalitas dan toleransi, menegaskan dasar kompetensi dalam penyusunan tim, dan melibatkan atasan bila penolakan berlanjut. Menuruti permintaan itu (opsi E) paling buruk karena mengakomodasi sikap intoleran di lingkungan kerja.",
    options: [
      {
        label: "A",
        content:
          "Menegaskan kepada rekan bahwa penolakan atas dasar keyakinan bertentangan dengan nilai dasar ASN.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Mengusulkan rotasi kecil pada susunan tim agar konflik cepat mereda.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Menyerahkan persoalan itu kepada atasan selaku penanggung jawab tim.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Mengajak rekan itu berdialog tentang pentingnya profesionalitas dan toleransi dalam bekerja, menegaskan bahwa komposisi tim didasarkan pada kompetensi, dan melibatkan atasan bila ia tetap menolak.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Menuruti permintaannya demi kelancaran pekerjaan tim.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-006",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Anda menerima pesan berantai berisi seruan memboikot dan memusuhi warga dari kelompok tertentu, lengkap dengan permintaan untuk meneruskannya ke sebanyak mungkin orang. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena rantai penyebaran diputus, pengirim diedukasi tentang dampak dan jerat hukum ujaran kebencian, dan konten dilaporkan melalui kanal aduan resmi. Meneruskannya ke grup lain meski untuk meminta pendapat (opsi C) paling buruk karena tetap memperluas penyebaran konten kebencian.",
    options: [
      {
        label: "A",
        content:
          "Tidak meneruskan pesan itu, mengingatkan pengirimnya tentang dampak dan jerat hukum ujaran kebencian, serta melaporkan kontennya melalui kanal aduan resmi.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Menghapus pesan itu tanpa menanggapi pengirimnya sama sekali.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Meneruskannya ke grup kecil untuk menanyakan pendapat teman-teman Anda.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menghapus pesan itu dan mengingatkan pengirim agar berhenti menyebarkannya.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Membiarkan pesan itu tanpa membacanya tuntas karena tidak ingin terlibat.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-007",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Di lingkungan tempat tinggal Anda, sekelompok warga berencana menghalangi kegiatan ibadah tetangga yang berbeda agama. Sebagai ASN yang dituakan di lingkungan itu, sikap Anda …",
    explanation:
      "Opsi D paling ideal karena mengedepankan dialog bersama tokoh masyarakat, mengingatkan hak beribadah setiap warga, dan berkoordinasi dengan aparat berwenang bila potensi gangguan berlanjut — pencegahan non-konfrontatif melalui jalur yang tepat. Meminta tetangga yang berbeda agama mengalah (opsi C) paling buruk karena mengorbankan hak warga demi ketenangan semu.",
    options: [
      {
        label: "A",
        content:
          "Menasihati beberapa warga yang Anda kenal agar tidak ikut-ikutan dalam rencana itu.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Menghubungi ketua RT/RW agar persoalan diselesaikan melalui musyawarah warga.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Meminta tetangga yang berbeda agama itu mengalah demi ketenangan lingkungan.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mengajak tokoh masyarakat dan pengurus lingkungan berdialog untuk meredakan situasi, mengingatkan hak setiap warga untuk beribadah, dan berkoordinasi dengan aparat berwenang bila potensi gangguan berlanjut.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Tidak melibatkan diri karena khawatir posisi Anda sebagai ASN disalahartikan.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-008",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Teman lama menghubungi Anda dan mengajak bergabung dengan organisasi yang telah dinyatakan terlarang oleh pemerintah, dengan iming-iming \"perjuangan yang lebih bermakna\". Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena penolakan disampaikan tegas dengan dasar komitmen ASN terhadap Pancasila dan NKRI, disertai kesiapan melapor kepada pihak berwenang bila ajakan berlanjut — sesuai prosedur resmi, bukan main hakim sendiri. Menyatakan tertarik agar teman senang (opsi D) paling buruk karena memberi celah keterlibatan pada organisasi terlarang.",
    options: [
      {
        label: "A",
        content:
          "Menolak ajakan itu, tetapi tetap sesekali menghadiri pertemuan mereka demi menjaga pertemanan.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Menolak dengan tegas, menjelaskan komitmen Anda sebagai ASN terhadap Pancasila dan NKRI, dan melaporkan ajakan tersebut kepada pihak berwenang bila terus berlanjut.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menolak ajakan itu dan memutus pembicaraan mengenai topik tersebut.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Menyatakan tertarik agar teman senang, meskipun Anda belum berniat aktif.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengalihkan pembicaraan tanpa memberikan jawaban yang jelas.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-009",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Saat makan siang bersama, obrolan beberapa rekan berubah menjadi olok-olok terhadap adat suku salah satu pegawai yang kebetulan tidak berada di tempat. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena mengingatkan dengan cara bersahabat bahwa gurauan itu melukai, lalu mengalihkan pembicaraan sehingga keberagaman tetap dihormati tanpa merusak suasana. Ikut tertawa (opsi D) paling buruk karena melanggengkan perundungan berbasis identitas di tempat kerja.",
    options: [
      {
        label: "A",
        content:
          "Tidak ikut tertawa dan menyampaikan bahwa candaan tersebut sudah berlebihan.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Diam saja dan memilih meninggalkan meja makan lebih awal.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Mengalihkan topik pembicaraan tanpa menanggapi olok-olok itu.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Ikut tertawa agar tidak dianggap kaku oleh rekan-rekan.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengingatkan dengan cara bersahabat bahwa gurauan itu melukai dan tidak pantas, lalu mengalihkan pembicaraan ke topik lain agar suasana tetap cair.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-010",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Mahasiswa magang di unit Anda tampak sering menonton video ceramah yang mengarah pada pembenaran aksi kekerasan, bahkan pada jam istirahat kantor. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena memadukan pendekatan personal yang terbuka, penawaran sudut pandang kebangsaan yang moderat, dan pelibatan pembimbing magang untuk pemantauan — pencegahan dini tanpa menghakimi. Membiarkannya karena bukan pegawai (opsi A) paling buruk karena mengabaikan tanggung jawab moral mencegah paham kekerasan berkembang.",
    options: [
      {
        label: "A",
        content:
          "Membiarkannya karena ia bukan pegawai dan hanya sementara berada di kantor.",
        weight: 1,
      },
      {
        label: "B",
        content:
          "Memberi tahu pembimbing magangnya tanpa pernah berbicara langsung dengannya.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mendekatinya secara personal untuk berdiskusi terbuka tentang isi video itu, menawarkan bacaan dan sudut pandang kebangsaan yang moderat, serta menginformasikan kepada pembimbing magangnya agar ikut memantau.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Membatasi interaksi Anda dengannya agar tidak ikut terbawa pengaruh.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Mengingatkannya bahwa konten semacam itu berbahaya dan tidak pantas ditonton di lingkungan kantor.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-011",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Seorang rekan mengedarkan petisi penolakan terhadap calon kepala unit baru semata-mata karena latar belakang etnisnya, lalu meminta tanda tangan Anda. Sikap Anda …",
    explanation:
      "Opsi B paling ideal karena menolak dengan penjelasan bahwa penilaian pejabat harus berdasarkan kompetensi, sekaligus mengingatkan bahwa petisi berbasis etnis mencederai persatuan di tempat kerja. Menandatangani karena mengikuti mayoritas (opsi D) paling buruk karena ikut melegitimasi diskriminasi.",
    options: [
      {
        label: "A",
        content:
          "Meminta waktu berpikir untuk menghindari perdebatan dengan rekan tersebut.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Menolak menandatangani, menjelaskan bahwa penilaian pejabat harus berdasarkan kompetensi bukan etnis, dan mengingatkan bahwa petisi semacam itu mencederai persatuan di tempat kerja.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menolak menandatangani petisi itu tanpa memberikan banyak komentar.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Menandatanganinya karena mayoritas rekan sudah melakukannya lebih dulu.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menandatanganinya dengan catatan bahwa Anda tidak sepenuhnya setuju.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-012",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Menjelang pemilu, kerabat dekat meminta Anda membagikan ulang unggahan kampanye yang menjelekkan pasangan calon tertentu dengan sentimen agama. Sikap Anda …",
    explanation:
      "Opsi E paling ideal karena menolak dengan menjelaskan kewajiban netralitas ASN dan bahaya kampanye bermuatan sentimen agama, sambil mengedukasi kerabat untuk menyaring informasi. Membagikannya dengan dalih akun pribadi (opsi C) paling buruk karena netralitas ASN melekat pada pribadi, bukan hanya akun dinas.",
    options: [
      {
        label: "A",
        content:
          "Membagikannya secara terbatas hanya ke grup keluarga besar Anda.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Menolak permintaan itu dengan alasan ASN wajib bersikap netral.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Membagikannya karena dilakukan melalui akun pribadi, bukan akun dinas.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Tidak membagikannya, tetapi juga tidak menanggapi permintaan kerabat itu.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Menolak sambil menjelaskan kewajiban netralitas ASN dan bahaya kampanye bermuatan sentimen agama, lalu mengajak kerabat menyaring informasi sebelum menyebarkannya.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-013",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Dalam rapat panitia perayaan hari besar kantor, muncul usulan agar seluruh rangkaian acara hanya mengakomodasi tradisi satu kelompok agama karena dianggap mayoritas. Sikap Anda …",
    explanation:
      "Opsi C paling ideal karena menawarkan solusi konkret berupa konsep acara inklusif yang menghormati semua keyakinan pegawai, bukan sekadar menolak usulan. Menyetujui usulan eksklusif itu (opsi E) paling buruk karena meminggirkan pegawai minoritas dan merusak semangat kebersamaan.",
    options: [
      {
        label: "A",
        content:
          "Memilih mundur dari kepanitiaan agar terhindar dari polemik.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Mengingatkan panitia bahwa acara kantor seharusnya mengayomi seluruh pegawai.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Mengusulkan konsep acara yang inklusif dengan tetap menghormati semua keyakinan pegawai, disertai contoh kegiatan yang dapat diikuti bersama.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Mengusulkan agar keputusan akhirnya diserahkan kepada pimpinan.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Menyetujui usulan itu karena mayoritas pegawai memang berasal dari kelompok tersebut.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-014",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Anda menemukan selebaran tanpa identitas berisi ajakan menolak pemimpin dari kelompok tertentu tertempel di papan pengumuman kantor. Sikap Anda …",
    explanation:
      "Opsi D paling ideal karena selebaran segera dicabut agar tidak menyebar, dilaporkan kepada atasan dan keamanan internal untuk ditelusuri, serta diusulkan pencegahan agar tidak terulang — semuanya melalui jalur resmi. Memotret dan mengunggahnya ke media sosial (opsi E) paling buruk karena justru memperluas jangkauan konten provokatif.",
    options: [
      {
        label: "A",
        content:
          "Membiarkannya karena mencopot pengumuman bukan wewenang Anda.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Melepas selebaran itu dan melaporkannya kepada atasan Anda.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Melaporkan keberadaan selebaran itu ke bagian umum tanpa menyentuhnya.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Melepas selebaran itu, melaporkannya kepada atasan dan bagian keamanan internal untuk ditelusuri, serta mengusulkan pengawasan papan pengumuman agar tidak terulang.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Memotret selebaran itu dan mengunggahnya ke media sosial agar publik ikut menilai.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-anti-radikalisme-015",
    category: "TKP",
    topic: "anti-radikalisme",
    prompt:
      "Sahabat Anda di kantor berubah drastis: menarik diri dari kegiatan bersama, menyebut pemerintahan sebagai sistem yang haram diikuti, dan mulai mengajak pegawai lain berpandangan sama. Sikap Anda …",
    explanation:
      "Opsi A paling ideal karena merangkul lewat dialog personal tanpa menghakimi, melibatkan orang yang ia percaya, dan melaporkan perkembangan kepada atasan atau pembina kepegawaian agar penanganannya sesuai prosedur — bukan konfrontasi. Mendebatnya di depan pegawai lain (opsi D) paling buruk karena mempermalukannya secara terbuka dan berisiko membuatnya semakin tertutup.",
    options: [
      {
        label: "A",
        content:
          "Merangkulnya lewat dialog personal tanpa menghakimi, melibatkan orang yang ia percaya untuk mendampingi, dan melaporkan perkembangannya kepada atasan atau pembina kepegawaian agar ditangani sesuai prosedur.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Mengajaknya kembali aktif dalam kegiatan kantor tanpa menyinggung pandangannya.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menjaga jarak darinya sambil berharap ia berubah dengan sendirinya.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Mendebatnya di depan pegawai lain agar pengaruhnya tidak menyebar.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Melaporkan perubahan sikapnya kepada atasan agar segera ditangani secara resmi.",
        weight: 4,
      },
    ],
  },
];
