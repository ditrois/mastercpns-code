import type { QuestionSeed } from "./types";

export const soalTkpA: QuestionSeed[] = [
  // ── Pelayanan Publik ──────────────────────────────────────────────
  {
    code: "tkp-pelayanan-publik-001",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Anda adalah pegawai di kantor kelurahan. Seorang warga lanjut usia tampak kebingungan mengisi formulir permohonan surat keterangan secara daring melalui komputer layanan mandiri, sementara antrean di loket Anda sedang tidak ramai. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi C paling tepat karena mencerminkan nilai berorientasi pelayanan: mendampingi warga sampai tuntas sekaligus memberdayakannya agar memahami prosesnya, bukan sekadar melempar tanggung jawab.",
    options: [
      {
        label: "A",
        content:
          "Meminta beliau datang kembali di lain waktu bersama anggota keluarga yang lebih paham teknologi.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Memberikan panduan tertulis langkah pengisian dan mempersilakan beliau mencobanya sendiri.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Mendampingi beliau mengisi formulir langkah demi langkah sambil menjelaskan agar beliau memahami prosesnya.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Melanjutkan pekerjaan lain karena pengisian formulir merupakan tanggung jawab pemohon.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengarahkan beliau kepada petugas lain yang saat itu terlihat tidak sibuk.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-002",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Antrean di kantor pelayanan menumpuk karena salah satu loket tutup akibat petugasnya sakit mendadak. Anda petugas administrasi belakang yang menguasai pekerjaan loket tersebut. Sikap Anda adalah …",
    explanation:
      "Opsi A paling ideal karena proaktif dan solutif: berinisiatif menutup kesenjangan layanan sekaligus menjaga transparansi informasi kepada warga yang menunggu.",
    options: [
      {
        label: "A",
        content:
          "Berinisiatif membuka loket pengganti sementara dan menginformasikan perkiraan waktu tunggu kepada warga.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Mengumumkan permohonan maaf atas gangguan layanan dan meminta warga bersabar menunggu.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Tetap mengerjakan tugas administrasi karena pelayanan loket bukan tugas pokok Anda.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Melaporkan situasi kepada atasan dan menawarkan diri membantu di loket bila diizinkan.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Menyarankan sebagian warga datang kembali esok hari saat petugas sudah lengkap.",
        weight: 2,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-003",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Seorang warga menyelipkan amplop berisi uang sebagai \"tanda terima kasih\" sambil meminta berkasnya diproses lebih cepat dari pemohon lain. Sikap Anda adalah …",
    explanation:
      "Opsi E paling tepat karena menegakkan integritas sekaligus mengedukasi warga: menolak dengan sopan, menegaskan layanan gratis, dan menjaga keadilan urutan pelayanan.",
    options: [
      {
        label: "A",
        content:
          "Menolak dengan singkat lalu langsung memanggil pemohon berikutnya.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Menolak pemberian itu dan melaporkan kejadiannya kepada atasan sebagai catatan.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Menerimanya karena diberikan secara sukarela dan tidak akan memengaruhi proses.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menolaknya dan meminta rekan lain yang melanjutkan pelayanan warga tersebut.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Menolak dengan sopan sambil menjelaskan bahwa layanan tidak dipungut biaya dan berkas diproses sesuai urutan.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-004",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Lima belas menit sebelum loket tutup, seorang ibu datang dari desa yang jauh untuk mengurus dokumen yang dibutuhkan anaknya mendaftar sekolah esok pagi. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi B paling ideal karena berorientasi pelayanan: warga datang masih dalam jam layanan dan kebutuhannya mendesak, sehingga menyelesaikan pelayanan saat itu adalah sikap melayani yang tepat.",
    options: [
      {
        label: "A",
        content:
          "Menerima berkasnya dan berjanji memprosesnya pertama kali esok pagi.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Tetap melayaninya sampai selesai karena masih dalam jam layanan dan kebutuhannya mendesak.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menjelaskan bahwa loket segera tutup dan memintanya datang lebih awal esok hari.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Menutup loket tepat waktu karena aturan jam layanan harus ditegakkan tanpa kecuali.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Berkonsultasi dahulu dengan atasan apakah pelayanan dapat diperpanjang untuk kasus tersebut.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-005",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Sebuah unggahan warga di media sosial yang mengeluhkan lambatnya pelayanan di unit Anda menjadi viral, padahal sebagian faktanya keliru. Sikap Anda adalah …",
    explanation:
      "Opsi D paling tepat karena solutif dan akuntabel: menempuh jalur resmi untuk klarifikasi yang santun sekaligus menjadikan keluhan sebagai bahan perbaikan layanan, bukan sekadar membela diri.",
    options: [
      {
        label: "A",
        content:
          "Menunggu arahan pimpinan sebelum melakukan tindakan apa pun.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mengabaikan unggahan itu karena media sosial bukan kanal pengaduan resmi.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Membalas unggahan dengan menegaskan bahwa warga tersebut salah paham.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Melaporkan kepada pimpinan dan mengusulkan klarifikasi resmi yang santun disertai perbaikan pada layanan yang dikeluhkan.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Menghubungi warga tersebut secara langsung untuk meminta maaf dan menjelaskan duduk perkaranya.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-006",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Anda menemukan bahwa daftar persyaratan layanan di papan pengumuman kantor berbeda dengan yang tercantum di situs resmi, sehingga beberapa warga harus bolak-balik melengkapi berkas. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi A paling ideal karena menyelesaikan dua hal sekaligus: kebutuhan warga saat itu terlayani dengan informasi yang benar dan akar masalahnya dituntaskan dengan mengusulkan penyeragaman informasi.",
    options: [
      {
        label: "A",
        content:
          "Menyampaikan informasi yang benar kepada warga saat itu dan mengusulkan pembaruan kedua kanal agar seragam.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Menjelaskan kepada warga bahwa yang berlaku adalah versi papan pengumuman di kantor.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Melaporkan perbedaan itu kepada pengelola informasi agar segera diperbaiki.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Membiarkannya karena pemutakhiran informasi bukan wewenang Anda.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menyarankan warga menelepon kantor lebih dulu untuk memastikan persyaratan sebelum datang.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-007",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Anda memperhatikan rekan kerja di loket sebelah sering mendahulukan kenalannya tanpa melalui antrean, sementara warga lain sudah menunggu lama. Sikap Anda adalah …",
    explanation:
      "Opsi C paling tepat karena menjaga integritas dan keadilan pelayanan dengan cara yang santun: mengingatkan rekan secara pribadi lebih efektif dan menjaga hubungan kerja daripada mendiamkan atau mempermalukannya.",
    options: [
      {
        label: "A",
        content:
          "Diam saja, tetapi memastikan Anda sendiri tetap melayani sesuai urutan antrean.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Mengangkat persoalan ini dalam rapat unit agar menjadi perhatian bersama.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Mengingatkan rekan tersebut secara pribadi dengan santun bahwa semua warga berhak dilayani sesuai urutan.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Membiarkannya karena itu urusan rekan tersebut dengan atasannya.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menegurnya langsung di depan warga agar kebiasaan itu segera berhenti.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-008",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Seorang warga pengguna kursi roda datang mengurus dokumen, tetapi loket layanan berada di lantai dua dan kantor belum memiliki lift maupun jalur landai. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi E paling ideal karena melayani kebutuhan warga saat itu juga sekaligus proaktif mengusulkan perbaikan fasilitas agar kelompok difabel terlayani setara di kemudian hari.",
    options: [
      {
        label: "A",
        content:
          "Meminta warga menunggu sementara Anda menanyakan kebijakan penanganannya kepada atasan.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Menyarankan warga mengurus keperluannya di kantor lain yang fasilitasnya lebih lengkap.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Meminta warga mewakilkan pengurusan kepada anggota keluarganya untuk naik ke lantai dua.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Meminta petugas loket lantai dua turun agar warga tersebut dapat dilayani di lantai dasar.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Memfasilitasi pelayanannya di lantai dasar saat itu juga dan mengusulkan penyediaan fasilitas serta alur layanan ramah difabel.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-009",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Aplikasi antrean daring di kantor Anda tiba-tiba mengalami gangguan pada hari yang sangat ramai, sehingga warga mulai resah karena nomor antrean tidak keluar. Sikap Anda adalah …",
    explanation:
      "Opsi D paling tepat karena adaptif dan solutif: menyiapkan alternatif manual agar layanan tetap berjalan, menjaga transparansi informasi kepada warga, dan melaporkan gangguan agar segera ditangani.",
    options: [
      {
        label: "A",
        content:
          "Meminta warga menunggu dengan tenang sampai aplikasi kembali normal.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Melaporkan gangguan kepada tim TI dan menanyakan perkiraan waktu perbaikannya.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Menjelaskan kepada warga bahwa gangguan adalah tanggung jawab tim TI, bukan petugas loket.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mengalihkan ke pencatatan antrean manual sementara, menginformasikan kondisinya kepada warga, dan melaporkan gangguan ke tim TI.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Mengumumkan permohonan maaf atas gangguan dan meminta warga bersabar.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-010",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Seorang warga memohon berkasnya tetap diproses meski kurang satu dokumen persyaratan, dengan alasan rumahnya sangat jauh dari kantor. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi B paling ideal karena memadukan empati dengan kepatuhan prosedur: warga dibantu mencari jalan keluar yang sah tanpa Anda melanggar aturan kelengkapan berkas.",
    options: [
      {
        label: "A",
        content:
          "Menanyakan kepada atasan apakah tersedia mekanisme khusus untuk kondisi seperti ini.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Menjelaskan kekurangan berkas dengan empati dan menawarkan opsi penyusulan dokumen secara daring bila aturan memungkinkan.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Memproses berkasnya karena iba dengan jarak yang harus ditempuh warga tersebut.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Mengembalikan berkas disertai daftar persyaratan lengkap untuk kunjungan berikutnya.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Menolak berkas karena aturan tetap aturan dan tidak perlu penjelasan panjang.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-011",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Anda bertugas di loket pengaduan dan menerima banyak keluhan warga tentang ketidakjelasan besaran biaya layanan, sampai muncul dugaan pungutan liar. Sikap Anda adalah …",
    explanation:
      "Opsi E paling tepat karena menyentuh akar masalah dengan transparansi: keluhan direkap dan dilaporkan, lalu diusulkan publikasi tarif resmi agar dugaan pungutan liar tidak terulang.",
    options: [
      {
        label: "A",
        content:
          "Menjawab setiap keluhan dengan menjelaskan besaran biaya resmi satu per satu.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Menganggap keluhan itu hal biasa karena warga memang sering berprasangka.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Merekap seluruh keluhan dan melaporkannya kepada pimpinan unit.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Meminta warga mengajukan keluhannya secara tertulis agar dapat diproses.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Merekap keluhan, melaporkannya kepada pimpinan, dan mengusulkan publikasi rincian tarif resmi di loket serta kanal daring.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-012",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Seorang warga marah dan menuding Anda sengaja mempersulit urusannya, padahal ia keliru memahami prosedur layanan. Sikap Anda adalah …",
    explanation:
      "Opsi C paling ideal karena mengedepankan empati dan pengendalian diri: mendengarkan sampai tuntas meredakan emosi warga, lalu penjelasan yang tenang dan sederhana meluruskan kesalahpahaman.",
    options: [
      {
        label: "A",
        content:
          "Meminta warga menenangkan diri dahulu dan kembali setelah emosinya reda.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Meminta bantuan rekan senior untuk ikut menjelaskan prosedur kepada warga tersebut.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Mendengarkan keluhannya sampai selesai, lalu menjelaskan prosedur dengan tenang dan bahasa yang sederhana.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Menjawab dengan nada tinggi agar warga memahami bahwa Anda tidak bersalah.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengalihkan pelayanan warga tersebut kepada petugas loket yang lain.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-013",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Atasan meminta seluruh petugas mengikuti rapat internal satu jam sebelum layanan tutup, padahal ruang tunggu masih penuh warga yang mengantre. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi A paling tepat karena solutif dan tetap menghormati atasan: mengusulkan pembagian giliran membuat kepentingan warga dan kebutuhan rapat sama-sama terpenuhi.",
    options: [
      {
        label: "A",
        content:
          "Mengusulkan kepada atasan agar sebagian petugas tetap melayani dan mengikuti rapat secara bergiliran.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Mengikuti rapat sesuai perintah karena arahan atasan harus dijalankan.",
        weight: 3,
      },
      {
        label: "C",
        content: "Tidak menghadiri rapat tanpa memberi tahu siapa pun.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Meminta warga yang belum terlayani untuk datang kembali esok hari.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Menyelesaikan dahulu pelayanan warga yang sudah dipanggil, lalu menyusul ke rapat.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-014",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Hasil survei kepuasan masyarakat menunjukkan unit kerja Anda memperoleh nilai terendah se-instansi. Sikap Anda adalah …",
    explanation:
      "Opsi D paling ideal karena akuntabel dan kolaboratif: menelaah keluhan utama bersama tim lalu menyusun rencana perbaikan terukur menunjukkan orientasi pada peningkatan kualitas layanan, bukan pembelaan diri.",
    options: [
      {
        label: "A",
        content:
          "Meragukan hasil survei karena respondennya belum tentu mewakili seluruh pengguna layanan.",
        weight: 1,
      },
      {
        label: "B",
        content:
          "Menunggu arahan pimpinan mengenai langkah perbaikan yang harus dilakukan.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menganggap hasil itu wajar karena beban kerja unit Anda memang paling berat.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Mengajak tim menelaah butir keluhan utama dan menyusun rencana perbaikan yang terukur.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Memperbaiki cara pelayanan Anda sendiri agar penilaian berikutnya membaik.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-pelayanan-publik-015",
    category: "TKP",
    topic: "pelayanan-publik",
    prompt:
      "Sebagai petugas lapangan, Anda menemukan banyak warga di desa terpencil tidak mengurus dokumen kependudukan karena jarak ke kantor sangat jauh dan biaya perjalanan mahal. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi B paling tepat karena proaktif menjemput bola: layanan keliling terjadwal menyelesaikan akar masalah akses sehingga hak warga atas layanan kependudukan tetap terpenuhi.",
    options: [
      {
        label: "A",
        content:
          "Menitipkan formulir kepada kepala desa agar dibagikan kepada warga yang membutuhkan.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mengusulkan dan membantu menyiapkan layanan keliling terjadwal ke desa-desa tersebut.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menganggapnya pilihan warga sendiri karena layanan di kantor selalu terbuka.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menunggu program resmi dari pusat karena layanan keliling membutuhkan anggaran.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Menyampaikan data warga yang belum terlayani kepada pimpinan sebagai bahan kebijakan.",
        weight: 4,
      },
    ],
  },
  // ── Jejaring Kerja ────────────────────────────────────────────────
  {
    code: "tkp-jejaring-kerja-001",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Anda mengerjakan proyek lintas unit dan membutuhkan data dari unit lain, tetapi unit tersebut lambat merespons padahal tenggat semakin dekat. Sikap Anda adalah …",
    explanation:
      "Opsi D paling ideal karena kolaboratif dan solutif: berkomunikasi langsung untuk memahami kendala mitra kerja lalu menyepakati jadwal bersama lebih efektif daripada sekadar menunggu atau mengeluh.",
    options: [
      {
        label: "A",
        content:
          "Mengerjakan bagian lain lebih dulu sambil menunggu data dikirimkan.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Melaporkan hambatan tersebut kepada pimpinan proyek agar ditindaklanjuti.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Menyiapkan alasan keterlambatan karena sumber masalahnya bukan pada Anda.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menghubungi langsung penanggung jawab unit tersebut untuk memahami kendalanya dan menyepakati jadwal pengiriman data.",
        weight: 5,
      },
      {
        label: "E",
        content: "Mengirimkan surel pengingat resmi kepada unit tersebut.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-002",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Dua rekan dalam tim Anda berselisih paham dan tidak mau saling berbicara, sehingga koordinasi pekerjaan mulai terganggu. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi B paling tepat karena mengedepankan kolaborasi: menjadi penengah yang mempertemukan keduanya untuk mencari titik temu menjaga keutuhan tim dan kelancaran pekerjaan.",
    options: [
      {
        label: "A",
        content:
          "Menjadi perantara pesan pekerjaan di antara keduanya agar tugas tetap berjalan.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mengajak keduanya berbicara bersama untuk mencari titik temu demi tujuan tim.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Membiarkan mereka karena konflik pribadi bukan urusan Anda.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Memihak rekan yang menurut Anda benar agar persoalan cepat selesai.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Melaporkan situasi tersebut kepada ketua tim agar segera dimediasi.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-003",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Anda menemukan cara kerja baru yang terbukti memangkas waktu pemrosesan berkas hingga separuhnya. Sikap Anda adalah …",
    explanation:
      "Opsi A paling ideal karena mencerminkan semangat berbagi pengetahuan dalam jejaring kerja: mendokumentasikan dan membagikan temuan membuat manfaatnya dirasakan seluruh tim, bukan hanya diri sendiri.",
    options: [
      {
        label: "A",
        content:
          "Membagikannya kepada seluruh tim dan mendokumentasikannya agar dapat diterapkan bersama.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Menceritakannya hanya kepada rekan terdekat yang kebetulan bertanya.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menyimpannya sampai momen penilaian kinerja agar menjadi nilai tambah Anda di mata pimpinan.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Melaporkannya kepada atasan agar dipertimbangkan menjadi prosedur baru.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Menggunakannya sendiri karena rekan lain belum tentu bersedia mengubah kebiasaan.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-004",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Instansi lain mengajak unit Anda berkolaborasi dalam sebuah program bersama, tetapi beban kerja tim Anda sedang tinggi-tingginya. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi E paling tepat karena kolaboratif sekaligus realistis: membahas prioritas bersama tim memastikan kerja sama tetap terjalin tanpa mengorbankan tugas utama.",
    options: [
      {
        label: "A",
        content:
          "Menolak ajakan tersebut karena pekerjaan internal lebih penting untuk diselesaikan.",
        weight: 1,
      },
      {
        label: "B",
        content:
          "Menerima ajakan itu dan mengerjakannya sendiri di luar jam kerja.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menerima ajakan itu, tetapi berkontribusi seadanya saja.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Meminta penundaan kolaborasi sampai beban kerja tim menurun.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Membahasnya bersama tim untuk mengatur prioritas dan menyepakati bentuk kontribusi yang realistis.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-005",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Seorang pegawai baru yang dipindahkan dari unit lain tampak kesulitan memahami alur kerja dan belum mengenal siapa pun di ruangan Anda. Sikap Anda adalah …",
    explanation:
      "Opsi C paling ideal karena membangun relasi profesional: mendampingi memahami alur kerja sekaligus memperkenalkannya kepada rekan-rekan terkait mempercepat adaptasi dan memperkuat jejaring internal.",
    options: [
      {
        label: "A",
        content:
          "Memintanya mempelajari sendiri dokumen prosedur yang sudah tersedia.",
        weight: 2,
      },
      {
        label: "B",
        content: "Menjawab pertanyaannya kapan pun ia datang bertanya.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mendampinginya memahami alur kerja dan memperkenalkannya kepada rekan-rekan yang terkait dengan tugasnya.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Membiarkannya beradaptasi sendiri sebagaimana Anda dahulu mengalaminya.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengusulkan kepada atasan agar ia diberi mentor pendamping resmi.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-006",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Rapat koordinasi antarbidang di kantor Anda selalu berlangsung lama tanpa menghasilkan keputusan maupun tindak lanjut yang jelas. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi B paling tepat karena proaktif memperbaiki kualitas koordinasi: agenda tertulis, batas waktu, dan notulen dengan penanggung jawab membuat rapat menghasilkan tindak lanjut nyata.",
    options: [
      {
        label: "A",
        content: "Tetap hadir dan mengikuti jalannya rapat seperti biasa.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mengusulkan agenda tertulis, batas waktu pembahasan, dan notulen berisi penanggung jawab tindak lanjut.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Mencari alasan untuk tidak hadir karena rapat itu hanya membuang waktu.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mengerjakan tugas lain selama rapat berlangsung agar waktu tidak terbuang.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Menyampaikan usulan perbaikan format rapat kepada atasan Anda.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-007",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Anda dimutasi ke tim baru yang budaya kerjanya jauh berbeda: serba cepat dan hampir seluruh koordinasi dilakukan melalui aplikasi pesan. Sikap Anda adalah …",
    explanation:
      "Opsi D paling ideal karena adaptif: aktif mempelajari cara kerja tim dan menyesuaikan diri secepatnya menunjukkan kemampuan berjejaring di lingkungan kerja yang baru.",
    options: [
      {
        label: "A",
        content:
          "Meminta tim menyesuaikan sebagian cara kerjanya dengan kebiasaan Anda.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Bekerja seperti biasa sambil perlahan-lahan mengamati kebiasaan tim.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mengajukan permohonan kembali ke unit lama karena merasa tidak cocok.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mempelajari cara kerja tim secara aktif, bertanya bila perlu, dan menyesuaikan diri secepatnya.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Meminta rekan senior menjelaskan hal-hal paling penting yang harus Anda kuasai.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-008",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Rekan dari unit lain meminta Anda mengirimkan salinan data yang aksesnya terbatas, dengan alasan kebutuhan pekerjaan yang mendesak. Sikap Anda adalah …",
    explanation:
      "Opsi A paling tepat karena menjaga integritas tanpa mematikan kolaborasi: mengarahkan ke mekanisme resmi sambil membantu mempercepat prosesnya membuat aturan ditaati dan kebutuhan rekan tetap terlayani.",
    options: [
      {
        label: "A",
        content:
          "Mengarahkannya mengajukan permintaan melalui mekanisme resmi dan membantu mempercepat prosesnya.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Mengirimkan data itu secara diam-diam karena ia rekan yang Anda percaya.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Menolaknya mentah-mentah tanpa penjelasan karena aturannya sudah jelas.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Menanyakan lebih dulu kepada atasan Anda apakah data tersebut boleh dibagikan.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Meminta rekan itu membuat pernyataan tertulis bahwa data hanya dipakai untuk keperluan dinas.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-009",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Dalam sebuah rapat, seorang rekan memaparkan gagasan Anda tanpa menyebut sumbernya dan mendapat pujian dari pimpinan. Sikap Anda adalah …",
    explanation:
      "Opsi C paling ideal karena menjaga hubungan profesional sekaligus menegakkan keterbukaan: berbicara empat mata menyelesaikan persoalan tanpa mempermalukan rekan dan mendorong budaya saling menghargai kontribusi.",
    options: [
      {
        label: "A",
        content:
          "Menyampaikan di forum rapat bahwa gagasan itu sebenarnya berasal dari Anda.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Tetap fokus menyempurnakan gagasan tersebut agar hasilnya baik bagi organisasi.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Berbicara empat mata dengan rekan tersebut secara baik-baik dan mendorong keterbukaan kontribusi di tim.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Menyimpan kekesalan dan tidak lagi berbagi gagasan dengannya.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Melaporkan kepada atasan bahwa gagasan tersebut berasal dari Anda.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-010",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Instansi Anda mengadakan forum silaturahmi dengan berbagai instansi lain. Anda cenderung pemalu dan belum mengenal siapa pun di acara tersebut. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi E paling tepat karena memanfaatkan kesempatan membangun jejaring: berkenalan seluas mungkin dan bertukar kontak membuka peluang kolaborasi antarinstansi di kemudian hari.",
    options: [
      {
        label: "A",
        content:
          "Menemani rekan sekantor dan berbincang dalam kelompok yang sudah Anda kenal.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Hadir sebentar untuk mengisi daftar kehadiran lalu kembali menyelesaikan pekerjaan.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Tidak menghadirinya karena forum semacam itu kurang bermanfaat bagi pekerjaan Anda.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Berkenalan dengan beberapa peserta yang bidang tugasnya berkaitan langsung dengan Anda.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Memanfaatkan forum untuk berkenalan seluas mungkin dan bertukar kontak untuk kerja sama di kemudian hari.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-011",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Dalam grup percakapan tim gabungan, seorang anggota hampir tidak pernah merespons sehingga tugas yang menjadi bagiannya sering tertinggal. Sikap Anda adalah …",
    explanation:
      "Opsi A paling ideal karena empatik dan solutif: menghubungi secara pribadi untuk memahami kendala membuka jalan keluar tanpa mempermalukan yang bersangkutan di depan tim.",
    options: [
      {
        label: "A",
        content:
          "Menghubunginya secara pribadi untuk memahami kendalanya dan menawarkan bantuan.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Menandainya di grup setiap kali ada tugas yang menjadi tanggung jawabnya.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mengambil alih tugas-tugasnya agar pekerjaan tim tidak terhambat.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Menyindirnya di grup agar anggota lain tahu siapa penghambat pekerjaan.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menyampaikan kondisi ini kepada ketua tim gabungan untuk ditindaklanjuti.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-012",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Tenggat sebuah proyek bersama harus mundur karena bagian yang dikerjakan unit Anda terlambat selesai. Sikap Anda adalah …",
    explanation:
      "Opsi E paling tepat karena akuntabel dan kolaboratif: keterbukaan atas kondisi, rencana percepatan bersama, dan pembaruan progres berkala memulihkan kepercayaan mitra kerja.",
    options: [
      {
        label: "A",
        content:
          "Menjelaskan bahwa keterlambatan terjadi karena beban kerja unit Anda terlalu banyak.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Meminta maaf kepada tim gabungan dan berjanji segera menyelesaikannya.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menghindari rapat evaluasi agar tidak menjadi sasaran kritik.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Bekerja lembur seorang diri untuk mengejar ketertinggalan tersebut.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Menginformasikan kondisi secara terbuka, menyusun rencana percepatan bersama tim, dan memperbarui progres secara berkala.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-013",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Anggota termuda di tim Anda jarang didengar pendapatnya. Dalam rapat hari ini, usulannya kembali dipotong sebelum selesai dipaparkan. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi B paling ideal karena kolaboratif dan inklusif: memastikan setiap anggota mendapat ruang bicara memperkaya gagasan tim dan menumbuhkan rasa dihargai.",
    options: [
      {
        label: "A",
        content:
          "Menemuinya setelah rapat dan memintanya agar tidak berkecil hati.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Meminta forum memberi kesempatan ia menyelesaikan paparannya karena setiap gagasan layak didengar.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Menganggapnya wajar karena pegawai baru memang perlu lebih banyak mendengar.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menyampaikan kembali usulan itu atas nama Anda agar dipertimbangkan forum.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Mengusulkan kepada pemimpin rapat aturan giliran bicara agar semua anggota didengar.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-014",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Menjelang evaluasi perpanjangan kerja sama yang Anda tangani, mitra kerja mengirimkan parsel mahal ke kantor Anda. Sikap Anda adalah …",
    explanation:
      "Opsi C paling tepat karena menegakkan integritas secara utuh: menolak sesuai aturan gratifikasi, melaporkannya, dan menegaskan objektivitas evaluasi menjaga relasi tetap profesional.",
    options: [
      {
        label: "A",
        content:
          "Menerimanya lalu membagikan isinya kepada seluruh rekan agar tidak menjadi milik pribadi.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Menyerahkan keputusan kepada atasan apakah parsel itu boleh diterima.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mengembalikannya sesuai aturan gratifikasi, melaporkannya kepada unit yang berwenang, dan menyampaikan kepada mitra bahwa evaluasi berjalan objektif.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Menerimanya karena menolak dapat merusak hubungan baik dengan mitra.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengembalikan parsel itu kepada mitra disertai penjelasan yang sopan.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-jejaring-kerja-015",
    category: "TKP",
    topic: "jejaring-kerja",
    prompt:
      "Anda menyadari dua unit di instansi Anda sedang mengembangkan aplikasi yang fungsinya hampir sama secara terpisah, sehingga terjadi duplikasi pekerjaan dan anggaran. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi D paling ideal karena membangun sinergi antarunit: menginisiasi pertemuan melalui jalur atasan untuk menggabungkan pengembangan membuat sumber daya organisasi dipakai secara efisien.",
    options: [
      {
        label: "A",
        content:
          "Menyampaikannya kepada atasan unit Anda saja karena itu batas kewenangan Anda.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Tidak ikut campur karena setiap unit memiliki perencanaannya masing-masing.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Menceritakan temuan itu kepada rekan-rekan sebagai bahan perbincangan.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Menginisiasi pertemuan kedua unit melalui atasan untuk menjajaki penggabungan pengembangan agar sumber daya efisien.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Mengirimkan telaah tertulis kepada kedua unit mengenai potensi duplikasi tersebut.",
        weight: 4,
      },
    ],
  },
  // ── Sosial Budaya ─────────────────────────────────────────────────
  {
    code: "tkp-sosial-budaya-001",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Anda ditugaskan ke daerah baru yang adat istiadatnya sangat berbeda dengan kebiasaan di kampung halaman Anda. Sikap Anda adalah …",
    explanation:
      "Opsi E paling tepat karena adaptif dan menghargai keberagaman: mempelajari adat setempat dan membaur dengan masyarakat memperlancar tugas sekaligus mencerminkan kepekaan sosial budaya.",
    options: [
      {
        label: "A",
        content:
          "Menjalankan tugas dari rumah dinas dan membatasi interaksi di luar urusan pekerjaan.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Berinteraksi seperlunya sambil menjaga sikap agar tidak menyinggung siapa pun.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mempertahankan seluruh kebiasaan Anda karena adat adalah pilihan pribadi masing-masing.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Bertanya kepada rekan asli daerah itu mengenai pantangan yang harus dihindari.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Mempelajari adat setempat, menghadiri kegiatan masyarakat, dan membaur dengan tetap menghormati nilai yang berlaku.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-002",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Sebagian anggota tim Anda sedang berpuasa, sementara anggota lain mengusulkan perayaan keberhasilan proyek dalam bentuk makan siang bersama. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi C paling ideal karena peka terhadap keberagaman: mengubah bentuk acara menjadi buka puasa bersama membuat seluruh anggota tim dapat ikut merayakan tanpa ada yang terpinggirkan.",
    options: [
      {
        label: "A",
        content: "Mengikuti saja keputusan mayoritas anggota tim.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mengusulkan agar anggota yang berpuasa tidak perlu hadir dalam acara itu.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Mengusulkan acara diganti menjadi buka puasa bersama agar semua anggota dapat ikut merayakan.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Tetap mendukung makan siang karena anggota yang berpuasa pasti bisa memaklumi.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Mengusulkan perayaan ditunda sampai bulan puasa selesai.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-003",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Warga di sekitar kantor Anda menggelar upacara adat yang menutup jalan utama menuju kantor layanan selama satu hari penuh. Sikap Anda adalah …",
    explanation:
      "Opsi B paling tepat karena menghormati tradisi masyarakat sekaligus menjaga keberlangsungan layanan: koordinasi dengan panitia adat dan perangkat setempat menghasilkan solusi yang menguntungkan kedua pihak.",
    options: [
      {
        label: "A",
        content:
          "Mengumumkan lebih awal kepada masyarakat mengenai akses alternatif menuju kantor.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Berkoordinasi dengan panitia adat dan perangkat setempat untuk mengatur akses layanan tanpa mengganggu jalannya upacara.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Meminta panitia memindahkan sebagian rangkaian upacara agar jalan tetap terbuka.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Melaporkan penutupan jalan itu kepada aparat karena mengganggu pelayanan publik.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menjalankan layanan seperti biasa dan memaklumi bila warga tidak dapat datang.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-004",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Di grup percakapan warga kompleks tempat Anda tinggal, beredar candaan berisi stereotip negatif tentang sebuah keluarga pendatang dari suku lain. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi D paling ideal karena meluruskan prasangka dengan cara membangun: menanggapi secara santun sekaligus mengusulkan kegiatan bersama membuat warga saling mengenal dan stereotip terkikis.",
    options: [
      {
        label: "A",
        content:
          "Diam saja karena menanggapinya bisa memicu perdebatan panjang di grup.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Ikut menimpali sesekali agar tetap diterima dalam pergaulan warga.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Menegur pengirim pesan itu secara pribadi agar berhenti mengirim candaan serupa.",
        weight: 3,
      },
      {
        label: "D",
        content:
          "Meluruskan stereotip itu dengan santun di grup dan mengusulkan kegiatan bersama agar warga mengenal keluarga tersebut.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Menghubungi pengurus RT agar mengingatkan warga menjaga etika berkomunikasi di grup.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-005",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Kantor Anda mengadakan perayaan hari besar keagamaan yang dianut mayoritas pegawai, sementara Anda satu-satunya yang berbeda keyakinan. Sikap Anda adalah …",
    explanation:
      "Opsi A paling tepat karena mewujudkan toleransi aktif: membantu kelancaran acara pada bagian yang tidak bertentangan dengan keyakinan menunjukkan penghormatan tulus terhadap rekan yang merayakan.",
    options: [
      {
        label: "A",
        content:
          "Membantu kelancaran acara pada bagian yang tidak bertentangan dengan keyakinan Anda sebagai wujud toleransi.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Hadir sebentar sekadar menunjukkan penghormatan, lalu kembali bekerja.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mengajukan keberatan karena kantor seharusnya netral dari kegiatan keagamaan.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Mengambil cuti pada hari itu agar terhindar dari situasi yang canggung.",
        weight: 2,
      },
      {
        label: "E",
        content:
          "Mengucapkan selamat kepada rekan-rekan yang merayakannya.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-006",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Warga lingkungan Anda mengadakan kerja bakti membersihkan saluran air pada hari Minggu, bertepatan dengan rencana istirahat Anda setelah sepekan lembur. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi C paling ideal karena menunjukkan kepekaan sosial: ikut kerja bakti mempererat kebersamaan dengan warga, sementara waktu istirahat masih dapat diatur setelahnya.",
    options: [
      {
        label: "A",
        content:
          "Menitipkan konsumsi kepada tetangga sebagai pengganti kehadiran Anda.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Datang di awal kegiatan untuk membantu sebentar sebelum beristirahat.",
        weight: 4,
      },
      {
        label: "C",
        content:
          "Ikut kerja bakti karena kebersamaan dengan warga penting dan istirahat dapat diatur setelahnya.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Meminta izin tidak hadir kepada ketua RT dengan menjelaskan kondisi Anda.",
        weight: 3,
      },
      {
        label: "E",
        content:
          "Tidak hadir tanpa memberi kabar karena hari libur adalah hak pribadi.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-007",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Seorang rekan baru yang berasal dari daerah lain sering ditertawakan logat bicaranya oleh beberapa rekan saat rapat. Sikap Anda adalah …",
    explanation:
      "Opsi E paling tepat karena membela martabat rekan dengan cara yang mendidik: mengingatkan bahwa keragaman logat adalah kekayaan bangsa menghentikan candaan yang menyakiti tanpa memperkeruh suasana.",
    options: [
      {
        label: "A",
        content:
          "Menghibur rekan tersebut secara pribadi agar tidak berkecil hati.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Menganggapnya candaan biasa selama rekan itu tidak menyampaikan keberatan.",
        weight: 2,
      },
      {
        label: "C",
        content: "Ikut tertawa agar suasana rapat tetap cair.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Melaporkan kebiasaan itu kepada atasan bila terus berulang.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Mengingatkan rekan-rekan dengan santun bahwa keragaman logat adalah kekayaan dan candaan semacam itu dapat menyakiti.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-008",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Anda melayani seorang warga lanjut usia yang hanya fasih berbahasa daerah yang tidak Anda kuasai, sehingga komunikasi tersendat. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi D paling ideal karena menyelesaikan kebutuhan saat itu dan akar masalahnya: bantuan penerjemah dari rekan ditambah usulan daftar petugas penutur bahasa lokal membuat layanan inklusif secara berkelanjutan.",
    options: [
      {
        label: "A",
        content:
          "Memintanya datang kembali bersama keluarga yang dapat berbahasa Indonesia.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Berkomunikasi dengan gerakan tangan sederhana dan menuliskan hal-hal penting.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Melayaninya seadanya karena kendala bahasa bukan tanggung jawab petugas.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Meminta bantuan rekan yang menguasai bahasa daerah itu dan mengusulkan daftar petugas penutur bahasa lokal untuk situasi serupa.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Memanggil rekan yang memahami bahasa daerah tersebut untuk membantu menerjemahkan.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-009",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Tetangga Anda yang berbeda agama mengalami musibah kebakaran kecil di dapur rumahnya. Sikap Anda adalah …",
    explanation:
      "Opsi A paling tepat karena mencerminkan kepekaan sosial dan kemanusiaan: menolong sesama dalam keadaan darurat dilakukan segera tanpa memandang perbedaan latar belakang.",
    options: [
      {
        label: "A",
        content:
          "Segera membantu memadamkan api dan menawarkan bantuan kebutuhan mendesak tanpa memandang perbedaan.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Menunggu koordinasi dari pengurus RT untuk menyalurkan bantuan.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Mendoakannya dari rumah karena khawatir kehadiran Anda tidak diharapkan.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Mengabari warga lain agar bersama-sama memberikan bantuan.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Tidak terlibat karena keluarga itu lebih dekat dengan komunitasnya sendiri.",
        weight: 1,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-010",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Panitia festival budaya daerah meminta instansi Anda mengirimkan relawan, dan kegiatannya berlangsung pada akhir pekan. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi B paling ideal karena berpartisipasi aktif dalam kehidupan masyarakat: menjadi relawan festival mendukung pelestarian budaya sekaligus mempererat hubungan instansi dengan warga.",
    options: [
      {
        label: "A",
        content:
          "Bersedia ikut apabila ada rekan lain yang juga mendaftar sebagai relawan.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Mendaftar sebagai relawan karena festival itu sarana melestarikan budaya dan mempererat hubungan dengan masyarakat.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Membantu sebatas menyebarkan informasi festival melalui media sosial.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Menolak karena akhir pekan adalah waktu pribadi yang harus dihormati.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Membantu persiapan pada hari kerja meskipun tidak dapat hadir pada hari pelaksanaan.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-011",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Setelah pindah tugas ke daerah baru, warga sering mengundang Anda makan dengan hidangan khas yang asing bagi Anda; menjamu tamu adalah tradisi penghormatan di sana. Sikap Anda adalah …",
    explanation:
      "Opsi D paling tepat karena adaptif dan santun: menghadiri undangan dan menghargai hidangan menghormati tradisi tuan rumah, sementara pantangan pribadi tetap dapat disampaikan dengan baik.",
    options: [
      {
        label: "A",
        content:
          "Menghindari undangan makan agar tidak menyinggung karena menolak hidangan.",
        weight: 2,
      },
      {
        label: "B",
        content:
          "Hadir, tetapi hanya makan seperlunya tanpa memberi komentar apa pun.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menyampaikan terus terang bahwa Anda tidak cocok dengan makanan daerah tersebut.",
        weight: 1,
      },
      {
        label: "D",
        content:
          "Menghadiri undangan, menghargai hidangan yang disajikan, dan menyampaikan pantangan pribadi secara santun bila ada.",
        weight: 5,
      },
      {
        label: "E",
        content:
          "Bertanya lebih dulu kepada rekan setempat tentang tata krama menghadiri jamuan.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-012",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Sebuah konten viral yang menyudutkan kelompok etnis tertentu beredar luas, dan beberapa rekan kantor ikut membagikannya di media sosial. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi A paling ideal karena menjaga persatuan dan bertindak bijak di ruang digital: tidak ikut menyebarkan, memeriksa fakta, dan mengingatkan rekan secara santun memutus rantai penyebaran kebencian.",
    options: [
      {
        label: "A",
        content:
          "Tidak ikut menyebarkannya, memeriksa faktanya, dan mengingatkan rekan secara santun bahwa ASN wajib menjaga persatuan.",
        weight: 5,
      },
      {
        label: "B",
        content:
          "Membiarkan rekan-rekan karena akun pribadi adalah ranah masing-masing.",
        weight: 2,
      },
      {
        label: "C",
        content:
          "Melaporkan konten tersebut melalui fitur pelaporan di platform media sosial.",
        weight: 4,
      },
      {
        label: "D",
        content:
          "Ikut membagikannya karena kontennya memang sedang ramai diperbincangkan.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Membisukan pemberitahuan dari rekan-rekan yang membagikan konten itu.",
        weight: 3,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-013",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Musyawarah warga tentang penggunaan dana lingkungan terbelah menjadi dua kubu dan suasananya memanas. Anda termasuk warga yang dipercaya menjadi penengah. Sikap Anda adalah …",
    explanation:
      "Opsi C paling tepat karena mengedepankan musyawarah mufakat: menampung aspirasi kedua pihak dan mengarahkan pembahasan pada kepentingan bersama meredakan ketegangan dan menghasilkan keputusan yang diterima semua.",
    options: [
      {
        label: "A",
        content:
          "Mengusulkan pemungutan suara secepatnya agar perdebatan segera berakhir.",
        weight: 2,
      },
      {
        label: "B",
        content: "Menunda pembahasan sampai suasana lebih kondusif.",
        weight: 3,
      },
      {
        label: "C",
        content:
          "Menengahi dengan menampung aspirasi kedua pihak dan mengarahkan musyawarah pada kepentingan bersama hingga tercapai mufakat.",
        weight: 5,
      },
      {
        label: "D",
        content:
          "Mendukung kubu yang sejalan dengan pandangan Anda agar keputusan cepat diambil.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Meminta ketua RW hadir untuk mengambil keputusan akhir.",
        weight: 4,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-014",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Anda memperhatikan anak-anak di lingkungan tempat tinggal Anda tidak lagi mengenal permainan dan kesenian tradisional daerahnya. Yang sebaiknya Anda lakukan adalah …",
    explanation:
      "Opsi E paling ideal karena proaktif melestarikan budaya bersama masyarakat: menggagas kegiatan rutin bersama warga dan karang taruna memberi dampak berkelanjutan dibanding keprihatinan sesaat.",
    options: [
      {
        label: "A",
        content:
          "Menceritakan permainan tradisional kepada anak-anak di sekitar rumah bila ada kesempatan.",
        weight: 3,
      },
      {
        label: "B",
        content:
          "Menganggapnya hal yang lumrah karena zaman memang terus berubah.",
        weight: 1,
      },
      {
        label: "C",
        content:
          "Mengunggah keprihatinan Anda mengenai hal itu di media sosial.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Mengusulkan kepada karang taruna agar membuat kegiatan permainan tradisional.",
        weight: 4,
      },
      {
        label: "E",
        content:
          "Menggagas bersama warga dan karang taruna kegiatan rutin pengenalan permainan serta kesenian tradisional bagi anak-anak.",
        weight: 5,
      },
    ],
  },
  {
    code: "tkp-sosial-budaya-015",
    category: "TKP",
    topic: "sosial-budaya",
    prompt:
      "Seorang rekan kerja menolak ditugaskan satu tim dengan pegawai yang berasal dari kelompok daerah tertentu karena prasangka pribadi. Sikap Anda adalah …",
    explanation:
      "Opsi B paling tepat karena menumbuhkan sikap nondiskriminatif melalui dialog: memahami kekhawatiran rekan lalu mengajaknya menilai orang berdasarkan kinerja mengikis prasangka tanpa konfrontasi.",
    options: [
      {
        label: "A",
        content:
          "Melaporkan sikap itu kepada atasan karena berpotensi diskriminatif.",
        weight: 4,
      },
      {
        label: "B",
        content:
          "Mengajaknya berdialog untuk memahami kekhawatirannya dan meyakinkannya menilai rekan berdasarkan kinerja, bukan latar belakang.",
        weight: 5,
      },
      {
        label: "C",
        content:
          "Mengusulkan susunan tim diubah agar konflik tidak sampai terjadi.",
        weight: 2,
      },
      {
        label: "D",
        content:
          "Memakluminya karena kenyamanan tim juga penting bagi kinerja.",
        weight: 1,
      },
      {
        label: "E",
        content:
          "Menyerahkan persoalan itu kepada rekan tersebut dan atasannya.",
        weight: 3,
      },
    ],
  },
];
