import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { HandlingStatus, StudentCase } from '../types/bk';
import {
  formatTanggalPendek,
  getStatusVisual,
  getTodayISO,
  isOverdueMonitoring,
} from '../utils/formatters';

interface CaseTableProps {
  cases: StudentCase[];
  totalUnfilteredCount: number;
  onSelectCase: (studentCase: StudentCase) => void;
  onEditCase: (studentCase: StudentCase) => void;
  onDeleteCase: (studentCase: StudentCase) => void;
  onQuickStatusChange: (id: string, nextStatus: HandlingStatus) => void;
  onPrintSingleCase: (studentCase: StudentCase) => void;
  onCreateNew: () => void;
}

const StatusIcon: React.FC<{ status: HandlingStatus }> = ({ status }) => {
  switch (status) {
    case 'Belum Ditangani':
      return <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />;
    case 'Proses':
      return <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />;
    case 'Selesai':
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />;
  }
};

export const CaseTable: React.FC<CaseTableProps> = ({
  cases,
  totalUnfilteredCount,
  onSelectCase,
  onEditCase,
  onDeleteCase,
  onQuickStatusChange,
  onPrintSingleCase,
  onCreateNew,
}) => {
  const todayISO = getTodayISO();

  if (cases.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl py-14 px-6 text-center">
        <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
          <FileText className="w-5 h-5" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          {totalUnfilteredCount === 0
            ? 'Belum ada catatan murid'
            : 'Tidak ada data murid yang sesuai filter'}
        </h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
          {totalUnfilteredCount === 0
            ? 'Mulai catat peserta didik yang membutuhkan layanan bimbingan dan konseling agar mudah dipantau dan ditindaklanjuti.'
            : 'Coba ubah kata kunci pencarian atau pilih filter status, tingkat kelas, atau kategori lainnya.'}
        </p>
        {totalUnfilteredCount === 0 && (
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Catat Murid Pertama
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[12px] font-semibold text-slate-600">
              <th className="py-3 px-4 whitespace-nowrap">Kode / Tgl</th>
              <th className="py-3 px-4 whitespace-nowrap">Murid & Kelas</th>
              <th className="py-3 px-4 whitespace-nowrap">Bidang & Permasalahan</th>
              <th className="py-3 px-4 whitespace-nowrap">Tindak Lanjut & Pantau</th>
              <th className="py-3 px-4 whitespace-nowrap">Status Penanganan</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {cases.map((item) => {
              const visual = getStatusVisual(item.status);
              const overdue = isOverdueMonitoring(item, todayISO);

              return (
                <tr
                  key={item.id}
                  onClick={() => onSelectCase(item)}
                  className="hover:bg-slate-50/90 transition-colors cursor-pointer group"
                >
                  {/* Kode & Tanggal */}
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <div className="font-mono text-xs font-medium text-slate-800 tabular-nums">
                      {item.kodeKasus}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {formatTanggalPendek(item.tanggalLapor)}
                    </div>
                  </td>

                  {/* Murid & Kelas (unboxed metadata with typographic separator) */}
                  <td className="py-3.5 px-4 align-top min-w-[200px]">
                    <div className="font-semibold text-slate-900 group-hover:text-teal-800 transition-colors">
                      {item.namaMurid}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span className="font-medium text-slate-700">Kelas {item.kelas}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">NISN {item.nisn || '-'}</span>
                    </div>
                  </td>

                  {/* Bidang & Permasalahan */}
                  <td className="py-3.5 px-4 align-top max-w-[300px]">
                    <div className="text-xs text-slate-500 mb-0.5 flex items-center gap-1.5">
                      <span className="font-semibold text-slate-700">{item.kategori}</span>
                      <span aria-hidden="true">·</span>
                      <span>Prioritas {item.prioritas}</span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.permasalahan}
                    </p>
                  </td>

                  {/* Rencana Tindak Lanjut & Pemantauan */}
                  <td className="py-3.5 px-4 align-top max-w-[260px]">
                    <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                      {item.rencanaTindakLanjut || 'Belum ada rencana tindak lanjut'}
                    </p>
                    <div className="text-xs mt-1 flex items-center gap-1.5 tabular-nums">
                      <span className={overdue ? 'text-rose-700 font-medium' : 'text-slate-500'}>
                        Pantau: {formatTanggalPendek(item.targetPemantauan)}
                        {overdue ? ' (Lewat Tenggat)' : ''}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="text-slate-500">
                        {item.riwayatPenanganan.length} sesi
                      </span>
                    </div>
                  </td>

                  {/* Status Penanganan */}
                  <td
                    className="py-3.5 px-4 align-top whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <StatusIcon status={item.status} />
                      <select
                        aria-label={`Ubah status penanganan ${item.namaMurid}`}
                        value={item.status}
                        onChange={(e) =>
                          onQuickStatusChange(item.id, e.target.value as HandlingStatus)
                        }
                        className={`text-xs font-semibold bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 cursor-pointer ${visual.textColor}`}
                      >
                        <option value="Belum Ditangani">Belum Ditangani</option>
                        <option value="Proses">Proses</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                    </div>
                  </td>

                  {/* Aksi */}
                  <td
                    className="py-3.5 px-4 align-top text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectCase(item)}
                        title="Lihat Detail & Riwayat"
                        aria-label={`Lihat detail ${item.namaMurid}`}
                        className="p-2 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditCase(item)}
                        title="Ubah Data Kasus"
                        aria-label={`Ubah data ${item.namaMurid}`}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrintSingleCase(item)}
                        title="Cetak Lembar Konseling"
                        aria-label={`Cetak lembar konseling ${item.namaMurid}`}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCase(item)}
                        title="Hapus Catatan"
                        aria-label={`Hapus catatan ${item.namaMurid}`}
                        className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
