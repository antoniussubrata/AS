import { HandlingStatus, StudentCase } from '../types/bk';

const BULAN_PENDEK = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const BULAN_PANJANG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function formatTanggalPendek(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  const monthIdx = parseInt(month, 10) - 1;
  const dayNum = parseInt(day, 10);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(dayNum)) return isoDate;
  return `${dayNum} ${BULAN_PENDEK[monthIdx]} ${year}`;
}

export function formatTanggalPanjang(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  const monthIdx = parseInt(month, 10) - 1;
  const dayNum = parseInt(day, 10);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(dayNum)) return isoDate;
  return `${dayNum} ${BULAN_PANJANG[monthIdx]} ${year}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateNextCaseCode(existingCases: StudentCase[]): string {
  const year = new Date().getFullYear();
  let maxSeq = 0;
  for (const item of existingCases) {
    const match = item.kodeKasus.match(/(\d+)$/);
    if (match) {
      const seq = parseInt(match[1], 10);
      if (!Number.isNaN(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }
  return `BK-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
}

export function getStatusVisual(status: HandlingStatus): {
  textColor: string;
  surfaceColor: string;
  borderColor: string;
  barColor: string;
} {
  switch (status) {
    case 'Belum Ditangani':
      return {
        textColor: 'text-rose-700',
        surfaceColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
        barColor: '#DC2626',
      };
    case 'Proses':
      return {
        textColor: 'text-amber-700',
        surfaceColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        barColor: '#D97706',
      };
    case 'Selesai':
      return {
        textColor: 'text-emerald-700',
        surfaceColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        barColor: '#16A34A',
      };
  }
}

export function isOverdueMonitoring(item: StudentCase, referenceISO: string): boolean {
  if (item.status === 'Selesai' || !item.targetPemantauan) return false;
  return item.targetPemantauan < referenceISO;
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (str.includes(',') || str.includes('"') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCasesToCSV(cases: StudentCase[], filenamePrefix = 'Laporan_BK_SMPN1_Pontianak'): void {
  const headers = [
    'Kode Kasus',
    'Tanggal Lapor',
    'Nama Murid',
    'NISN',
    'Kelas',
    'Wali Kelas',
    'Orang Tua / Wali',
    'Kontak Ortu',
    'Sumber Rujukan',
    'Kategori Masalah',
    'Prioritas',
    'Status Penanganan',
    'Permasalahan',
    'Hasil Penanganan BK',
    'Rencana Tindak Lanjut',
    'Target Pemantauan',
    'Catatan Pemantauan',
    'Pihak Terlibat',
    'Jumlah Sesi Tercatat',
    'Guru BK',
  ];

  const rows = cases.map((c) => [
    c.kodeKasus,
    c.tanggalLapor,
    c.namaMurid,
    c.nisn,
    c.kelas,
    c.waliKelas,
    c.namaOrtu,
    c.kontakOrtu,
    c.sumberRujukan,
    c.kategori,
    c.prioritas,
    c.status,
    c.permasalahan,
    c.hasilPenanganan,
    c.rencanaTindakLanjut,
    c.targetPemantauan,
    c.catatanPemantauan,
    c.pihakTerlibat,
    c.riwayatPenanganan.length,
    c.guruBK,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenamePrefix}_${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportCasesToJSON(cases: StudentCase[], filenamePrefix = 'Cadangan_BK_SMPN1_Pontianak'): void {
  const payload = {
    aplikasi: 'BK Peduli Murid — SMP Negeri 1 Kota Pontianak',
    dieksportPada: new Date().toISOString(),
    jumlahData: cases.length,
    data: cases,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenamePrefix}_${getTodayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
