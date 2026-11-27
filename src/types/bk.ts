export type HandlingStatus = 'Belum Ditangani' | 'Proses' | 'Selesai';

export type CaseCategory =
  | 'Pribadi'
  | 'Sosial'
  | 'Akademik'
  | 'Karier'
  | 'Kedisiplinan'
  | 'Kehadiran';

export type PriorityLevel = 'Tinggi' | 'Sedang' | 'Rendah';

export type CounselingMethod =
  | 'Konseling Individu'
  | 'Konseling Kelompok'
  | 'Home Visit'
  | 'Panggilan Orang Tua'
  | 'Koordinasi Wali Kelas'
  | 'Observasi';

export interface CounselingLog {
  id: string;
  tanggal: string;
  metode: CounselingMethod;
  ringkasan: string;
  hasil: string;
  pencatat: string;
}

export interface StudentCase {
  id: string;
  kodeKasus: string;
  namaMurid: string;
  nisn: string;
  kelas: string;
  tingkat: '7' | '8' | '9';
  waliKelas: string;
  namaOrtu: string;
  kontakOrtu: string;
  tanggalLapor: string;
  sumberRujukan: string;
  kategori: CaseCategory;
  prioritas: PriorityLevel;
  status: HandlingStatus;
  permasalahan: string;
  hasilPenanganan: string;
  rencanaTindakLanjut: string;
  targetPemantauan: string;
  catatanPemantauan: string;
  pihakTerlibat: string;
  guruBK: string;
  riwayatPenanganan: CounselingLog[];
  updatedAt: string;
}

export interface SchoolProfile {
  namaSekolah: string;
  alamatSekolah: string;
  tahunAjaran: string;
  namaGuruBK: string;
  nipGuruBK: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
}
