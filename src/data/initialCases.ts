import { SchoolProfile, StudentCase } from '../types/bk';

export const DEFAULT_SCHOOL_PROFILE: SchoolProfile = {
  namaSekolah: 'SMP Negeri 1 Kota Pontianak',
  alamatSekolah:
    'Jl. Jenderal Urip No. 15, Tengah, Kec. Pontianak Kota, Kota Pontianak, Kalimantan Barat 78111',
  tahunAjaran: '2026/2027 · Semester Ganjil',
  namaGuruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
  nipGuruBK: '19720415 199802 2 003',
  namaKepalaSekolah: 'H. Ahmad Fauzi, S.Pd., M.Pd.',
  nipKepalaSekolah: '19690810 199412 1 002',
};

export const CLASS_OPTIONS: string[] = [
  '7A', '7B', '7C', '7D', '7E', '7F', '7G', '7H',
  '8A', '8B', '8C', '8D', '8E', '8F', '8G', '8H',
  '9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H',
];

export const CATEGORY_OPTIONS = [
  'Pribadi',
  'Sosial',
  'Akademik',
  'Karier',
  'Kedisiplinan',
  'Kehadiran',
] as const;

export const REFERRAL_SOURCES = [
  'Wali Kelas',
  'Guru Mata Pelajaran',
  'Orang Tua / Wali',
  'Inisiatif Murid Sendiri',
  'Temuan Guru BK',
  'Tim Kesiswaan',
] as const;

export const COUNSELING_METHODS = [
  'Konseling Individu',
  'Konseling Kelompok',
  'Home Visit',
  'Panggilan Orang Tua',
  'Koordinasi Wali Kelas',
  'Observasi',
] as const;

export const INITIAL_CASES: StudentCase[] = [
  {
    id: 'case-001',
    kodeKasus: 'BK-2026-001',
    namaMurid: 'Muhammad Rizky Pratama',
    nisn: '0124893102',
    kelas: '8C',
    tingkat: '8',
    waliKelas: 'Nurul Hidayati, S.Pd.',
    namaOrtu: 'Hendra Pratama',
    kontakOrtu: '0812-5678-2341',
    tanggalLapor: '2026-11-18',
    sumberRujukan: 'Wali Kelas',
    kategori: 'Kehadiran',
    prioritas: 'Tinggi',
    status: 'Proses',
    permasalahan:
      'Murid tercatat tidak hadir tanpa keterangan sebanyak 4 hari dalam dua pekan terakhir dan sering datang terlambat pada jam pertama.',
    hasilPenanganan:
      'Telah dilaksanakan konseling individu pertama. Murid mengaku kesulitan bangun pagi karena membantu usaha warung keluarga hingga malam hari dan merasa canggung mengejar pelajaran yang tertinggal.',
    rencanaTindakLanjut:
      'Menghubungi orang tua untuk menyepakati jadwal belajar di rumah serta berkoordinasi dengan guru mapel terkait tugas susulan.',
    targetPemantauan: '2026-11-28',
    catatanPemantauan:
      'Kehadiran mulai membaik pada 3 hari terakhir, masih dipantau konsistensi jam masuk pagi.',
    pihakTerlibat: 'Wali Kelas 8C, Orang Tua Murid, Guru Matematika',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [
      {
        id: 'log-101',
        tanggal: '2026-11-19',
        metode: 'Konseling Individu',
        ringkasan: 'Pendekatan awal dan penggalian faktor penyebab ketidakhadiran.',
        hasil: 'Murid terbuka menyampaikan kondisi di rumah dan bersedia membuat jadwal harian.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
      {
        id: 'log-102',
        tanggal: '2026-11-22',
        metode: 'Koordinasi Wali Kelas',
        ringkasan: 'Sinkronisasi presensi harian pagi bersama wali kelas 8C.',
        hasil: 'Wali kelas melakukan pengecekan kehadiran pukul 07.15 WIB selama 2 pekan.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
    ],
    updatedAt: '2026-11-24T09:30:00',
  },
  {
    id: 'case-002',
    kodeKasus: 'BK-2026-002',
    namaMurid: 'Aisyah Putri Salsabila',
    nisn: '0135901245',
    kelas: '7B',
    tingkat: '7',
    waliKelas: 'Dwi Santoso, S.Pd.',
    namaOrtu: 'Rina Kusuma',
    kontakOrtu: '0852-4510-8892',
    tanggalLapor: '2026-11-24',
    sumberRujukan: 'Guru Mata Pelajaran',
    kategori: 'Sosial',
    prioritas: 'Tinggi',
    status: 'Belum Ditangani',
    permasalahan:
      'Murid tampak menarik diri dari kerja kelompok di kelas dan terlihat menangis saat jam istirahat karena merasa dikucilkan oleh teman sebaya.',
    hasilPenanganan:
      'Belum dilakukan sesi konseling resmi; laporan baru diterima dari guru Bahasa Indonesia.',
    rencanaTindakLanjut:
      'Melakukan observasi kelas dan memanggil murid secara persuasif ke ruang BK untuk asesmen awal kondisi sosial-emosional.',
    targetPemantauan: '2026-11-27',
    catatanPemantauan: 'Menunggu jadwal konseling individu sesi pertama besok pagi.',
    pihakTerlibat: 'Wali Kelas 7B, Guru Bahasa Indonesia',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [],
    updatedAt: '2026-11-24T13:15:00',
  },
  {
    id: 'case-003',
    kodeKasus: 'BK-2026-003',
    namaMurid: 'Kevin Wijaya',
    nisn: '0119023481',
    kelas: '9A',
    tingkat: '9',
    waliKelas: 'Sri Wahyuni, M.Pd.',
    namaOrtu: 'Budi Wijaya',
    kontakOrtu: '0811-5700-3190',
    tanggalLapor: '2026-10-12',
    sumberRujukan: 'Inisiatif Murid Sendiri',
    kategori: 'Karier',
    prioritas: 'Sedang',
    status: 'Selesai',
    permasalahan:
      'Kebingungan menentukan pilihan sekolah lanjutan antara SMA Negeri jurusan IPA atau SMK bidang Rekayasa Perangkat Lunak serta kekhawatiran terhadap perbedaan harapan orang tua.',
    hasilPenanganan:
      'Dilaksanakan eksplorasi minat bakat, penelusuran nilai rapor semester 1–4, serta diskusi bersama orang tua. Keluarga mencapai kesepakatan mendukung minat murid pada bidang informatika.',
    rencanaTindakLanjut:
      'Memberikan informasi jadwal PPDB SMA/SMK Kota Pontianak pada semester genap.',
    targetPemantauan: '2026-11-15',
    catatanPemantauan:
      'Murid sudah mantap memilih jalur peminatan dan mengikuti ekstrakurikuler KIR komputer.',
    pihakTerlibat: 'Orang Tua Murid, Wali Kelas 9A',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [
      {
        id: 'log-201',
        tanggal: '2026-10-14',
        metode: 'Konseling Individu',
        ringkasan: 'Pemetaan minat, bakat, dan portofolio nilai rapor.',
        hasil: 'Skor minat tinggi di bidang logika dan teknologi informasi.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
      {
        id: 'log-202',
        tanggal: '2026-10-28',
        metode: 'Panggilan Orang Tua',
        ringkasan: 'Mediasi perencanaan studi lanjut bersama ayah murid.',
        hasil: 'Orang tua memahami potensi anak dan menyepakati pilihan studi lanjut.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
    ],
    updatedAt: '2026-11-15T11:00:00',
  },
  {
    id: 'case-004',
    kodeKasus: 'BK-2026-004',
    namaMurid: 'Nadia Safitri',
    nisn: '0128741290',
    kelas: '8F',
    tingkat: '8',
    waliKelas: 'Rizky Ramadhan, S.Pd.',
    namaOrtu: 'Yuliawati',
    kontakOrtu: '0813-4822-1904',
    tanggalLapor: '2026-11-05',
    sumberRujukan: 'Wali Kelas',
    kategori: 'Akademik',
    prioritas: 'Sedang',
    status: 'Proses',
    permasalahan:
      'Penurunan nilai drastis pada mata pelajaran IPA dan Matematika selama penilaian tengah semester serta kurang fokus saat pembelajaran berlangsung.',
    hasilPenanganan:
      'Dari sesi konseling ditemukan murid mengalami kelelahan akibat penggunaan gawai larut malam dan belum memiliki teknik mencatat yang efektif.',
    rencanaTindakLanjut:
      'Pendampingan penyusunan jadwal belajar mandiri (metode Pomodoro) dan evaluasi nilai ulangan harian berikutnya.',
    targetPemantauan: '2026-12-03',
    catatanPemantauan:
      'Sudah mulai mengumpulkan tugas IPA tepat waktu; evaluasi ulangan harian dijadwalkan pekan depan.',
    pihakTerlibat: 'Wali Kelas 8F, Guru IPA, Orang Tua',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [
      {
        id: 'log-301',
        tanggal: '2026-11-07',
        metode: 'Konseling Individu',
        ringkasan: 'Identifikasi kebiasaan belajar di rumah dan manajemen waktu gawai.',
        hasil: 'Murid berkomitmen membatasi penggunaan gawai pukul 21.00 WIB.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
    ],
    updatedAt: '2026-11-20T10:45:00',
  },
  {
    id: 'case-005',
    kodeKasus: 'BK-2026-005',
    namaMurid: 'Fajar Maulana',
    nisn: '0115648923',
    kelas: '9D',
    tingkat: '9',
    waliKelas: 'Agus Setiawan, S.Pd.',
    namaOrtu: 'Syahrul Maulana',
    kontakOrtu: '0853-8911-4402',
    tanggalLapor: '2026-09-21',
    sumberRujukan: 'Tim Kesiswaan',
    kategori: 'Kedisiplinan',
    prioritas: 'Sedang',
    status: 'Selesai',
    permasalahan:
      'Beberapa kali melanggar tata tertib kelengkapan seragam dan terlibat perselisihan verbal dengan murid kelas lain saat jam olahraga.',
    hasilPenanganan:
      'Dilakukan mediasi damai antar murid serta pembinaan komitmen kedisiplinan. Kedua pihak saling memaafkan dan menandatangani surat perjanjian pembinaan.',
    rencanaTindakLanjut:
      'Pemantauan berkala oleh tim kesiswaan selama satu bulan pasca mediasi.',
    targetPemantauan: '2026-10-30',
    catatanPemantauan:
      'Selama 4 minggu berturut-turut tidak ada pelanggaran tata tertib dan hubungan sosial membaik.',
    pihakTerlibat: 'Tim Kesiswaan, Wali Kelas 9D, Guru PJOK',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [
      {
        id: 'log-401',
        tanggal: '2026-09-22',
        metode: 'Konseling Kelompok',
        ringkasan: 'Mediasi restoratif antara dua murid yang berselisih.',
        hasil: 'Tercapai kesepakatan damai dan saling menghargai.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
      {
        id: 'log-402',
        tanggal: '2026-10-15',
        metode: 'Observasi',
        ringkasan: 'Pemantauan kedisiplinan apel pagi dan interaksi di kelas.',
        hasil: 'Atribut seragam lengkap dan sikap kooperatif.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
    ],
    updatedAt: '2026-10-31T08:20:00',
  },
  {
    id: 'case-006',
    kodeKasus: 'BK-2026-006',
    namaMurid: 'Clarissa Aurelia Tan',
    nisn: '0137712048',
    kelas: '7E',
    tingkat: '7',
    waliKelas: 'Mardiana, S.Pd.',
    namaOrtu: 'Susanti Tan',
    kontakOrtu: '0812-5600-9912',
    tanggalLapor: '2026-08-29',
    sumberRujukan: 'Orang Tua / Wali',
    kategori: 'Pribadi',
    prioritas: 'Sedang',
    status: 'Selesai',
    permasalahan:
      'Kecemasan berlebih saat diminta berbicara di depan kelas (presentasi) hingga mengalami gemetar dan enggan masuk pada hari jadwal presentasi.',
    hasilPenanganan:
      'Latihan relaksasi pernapasan dan teknik berbicara bertahap (desensitisasi sistematis) dari kelompok kecil ke kelas penuh. Murid berhasil menyelesaikan presentasi IPS dengan baik.',
    rencanaTindakLanjut:
      'Penguatan kepercayaan diri melalui partisipasi aktif di kegiatan pramuka atau OSIS.',
    targetPemantauan: '2026-10-10',
    catatanPemantauan:
      'Orang tua melaporkan anak sudah jauh lebih tenang dan antusias berangkat ke sekolah.',
    pihakTerlibat: 'Orang Tua, Wali Kelas 7E, Guru IPS',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [
      {
        id: 'log-501',
        tanggal: '2026-09-02',
        metode: 'Konseling Individu',
        ringkasan: 'Latihan teknik relaksasi dan penyusunan skrip presentasi singkat.',
        hasil: 'Murid berani berlatih presentasi di depan Guru BK.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
    ],
    updatedAt: '2026-10-11T14:00:00',
  },
  {
    id: 'case-007',
    kodeKasus: 'BK-2026-007',
    namaMurid: 'Dimas Aditya Saputra',
    nisn: '0122398411',
    kelas: '8A',
    tingkat: '8',
    waliKelas: 'Yuliana, S.Pd.',
    namaOrtu: 'Suharto',
    kontakOrtu: '0815-2219-0731',
    tanggalLapor: '2026-11-25',
    sumberRujukan: 'Temuan Guru BK',
    kategori: 'Pribadi',
    prioritas: 'Tinggi',
    status: 'Belum Ditangani',
    permasalahan:
      'Murid tampak murung dan mengalami penurunan motivasi belajar sejak kedua orang tuanya menghadapi konflik rumah tangga.',
    hasilPenanganan:
      'Baru dilakukan sapaan singkat di selasar sekolah; murid menyatakan bersedia berbicara lebih lanjut di ruang BK.',
    rencanaTindakLanjut:
      'Menjadwalkan sesi konseling individu secara tertutup untuk memberikan dukungan emosional dan memetakan kebutuhan pendampingan.',
    targetPemantauan: '2026-11-29',
    catatanPemantauan: 'Prioritas pemanggilan konseling minggu ini.',
    pihakTerlibat: 'Wali Kelas 8A',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [],
    updatedAt: '2026-11-25T10:15:00',
  },
  {
    id: 'case-008',
    kodeKasus: 'BK-2026-008',
    namaMurid: 'Siti Khadijah',
    nisn: '0118904512',
    kelas: '9G',
    tingkat: '9',
    waliKelas: 'Hendra Gunawan, S.Pd.',
    namaOrtu: 'Abdul Karim',
    kontakOrtu: '0813-5092-7761',
    tanggalLapor: '2026-07-24',
    sumberRujukan: 'Wali Kelas',
    kategori: 'Akademik',
    prioritas: 'Rendah',
    status: 'Selesai',
    permasalahan:
      'Kesulitan beradaptasi dengan target persiapan asesmen akhir jenjang dan kebingungan membagi waktu antara les tambahan dan kegiatan ekstrakurikuler.',
    hasilPenanganan:
      'Penyusunan matriks prioritas belajar mingguan dan konsultasi bersama wali kelas. Nilai try-out meningkat pada bulan Oktober.',
    rencanaTindakLanjut: 'Pemantauan berkala menjelang ujian praktik semester genap.',
    targetPemantauan: '2026-10-20',
    catatanPemantauan: 'Jadwal belajar berjalan konsisten dan stabil.',
    pihakTerlibat: 'Wali Kelas 9G',
    guruBK: 'Dra. Hj. Siti Rahmawati, M.Pd.',
    riwayatPenanganan: [
      {
        id: 'log-601',
        tanggal: '2026-07-27',
        metode: 'Konseling Individu',
        ringkasan: 'Menyusun jadwal belajar mingguan yang seimbang.',
        hasil: 'Murid memiliki jadwal harian tertulis.',
        pencatat: 'Dra. Hj. Siti Rahmawati, M.Pd.',
      },
    ],
    updatedAt: '2026-10-21T09:10:00',
  },
];
