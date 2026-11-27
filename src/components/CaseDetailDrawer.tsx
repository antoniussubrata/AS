import React, { useState } from 'react';
import {
  Calendar,
  Pencil,
  Plus,
  Printer,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { COUNSELING_METHODS } from '../data/initialCases';
import {
  CounselingLog,
  CounselingMethod,
  HandlingStatus,
  StudentCase,
} from '../types/bk';
import {
  formatTanggalPanjang,
  formatTanggalPendek,
  getStatusVisual,
  getTodayISO,
  isOverdueMonitoring,
} from '../utils/formatters';

interface CaseDetailDrawerProps {
  studentCase: StudentCase | null;
  defaultCounselorName: string;
  onClose: () => void;
  onEdit: (studentCase: StudentCase) => void;
  onDelete: (studentCase: StudentCase) => void;
  onStatusChange: (id: string, status: HandlingStatus) => void;
  onAddLog: (caseId: string, log: CounselingLog, updatedHasil?: string) => void;
  onPrintSingle: (studentCase: StudentCase) => void;
}

export const CaseDetailDrawer: React.FC<CaseDetailDrawerProps> = ({
  studentCase,
  defaultCounselorName,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onAddLog,
  onPrintSingle,
}) => {
  const [showAddLog, setShowAddLog] = useState(false);
  const [logTanggal, setLogTanggal] = useState(getTodayISO());
  const [logMetode, setLogMetode] = useState<CounselingMethod>('Konseling Individu');
  const [logRingkasan, setLogRingkasan] = useState('');
  const [logHasil, setLogHasil] = useState('');
  const [syncToMainResult, setSyncToMainResult] = useState(true);

  if (!studentCase) return null;

  const statusVisual = getStatusVisual(studentCase.status);
  const overdue = isOverdueMonitoring(studentCase, getTodayISO());

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logRingkasan.trim() || !logHasil.trim()) return;

    const newLog: CounselingLog = {
      id: `log-${Date.now()}`,
      tanggal: logTanggal,
      metode: logMetode,
      ringkasan: logRingkasan.trim(),
      hasil: logHasil.trim(),
      pencatat: studentCase.guruBK || defaultCounselorName,
    };

    onAddLog(
      studentCase.id,
      newLog,
      syncToMainResult ? logHasil.trim() : undefined
    );
    setLogRingkasan('');
    setLogHasil('');
    setShowAddLog(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-student-name"
    >
      <div className="bg-white w-full max-w-2xl h-full border-l border-slate-200 flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500 flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-700">{studentCase.kodeKasus}</span>
              <span aria-hidden="true">·</span>
              <span>Dilaporkan {formatTanggalPendek(studentCase.tanggalLapor)}</span>
              <span aria-hidden="true">·</span>
              <span>{studentCase.kategori}</span>
            </div>
            <h2
              id="drawer-student-name"
              className="text-xl font-bold text-slate-900 mt-1 truncate"
            >
              {studentCase.namaMurid}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Kelas {studentCase.kelas} · NISN {studentCase.nisn || '-'} · Wali Kelas:{' '}
              {studentCase.waliKelas || '-'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel detail"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action & Status Bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600">Status Penanganan:</span>
            <div className="inline-flex p-0.5 bg-white border border-slate-200 rounded-lg">
              {(['Belum Ditangani', 'Proses', 'Selesai'] as HandlingStatus[]).map(
                (st) => {
                  const active = studentCase.status === st;
                  const visual = getStatusVisual(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onStatusChange(studentCase.id, st)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? `${visual.surfaceColor} ${visual.textColor}`
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPrintSingle(studentCase)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Lembar
            </button>
            <button
              type="button"
              onClick={() => onEdit(studentCase)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" />
              Ubah
            </button>
            <button
              type="button"
              onClick={() => onDelete(studentCase)}
              aria-label="Hapus catatan murid"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-rose-700 bg-white border border-slate-200 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Kontak & Rujukan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="text-[11px] font-medium text-slate-500">Orang Tua / Wali</div>
              <div className="text-sm font-medium text-slate-900 mt-0.5">
                {studentCase.namaOrtu || '-'}
              </div>
              <div className="text-xs font-mono text-slate-600 mt-0.5 tabular-nums">
                {studentCase.kontakOrtu || 'Tidak ada kontak'}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Sumber Rujukan & Prioritas</div>
              <div className="text-sm font-medium text-slate-900 mt-0.5">
                {studentCase.sumberRujukan}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Prioritas {studentCase.prioritas} ·{' '}
                <span className={`font-semibold ${statusVisual.textColor}`}>
                  {studentCase.status}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Target Pemantauan</div>
              <div
                className={`text-sm font-mono font-semibold mt-0.5 tabular-nums flex items-center gap-1.5 ${
                  overdue ? 'text-rose-700' : 'text-slate-900'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                {formatTanggalPendek(studentCase.targetPemantauan)}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {overdue ? 'Sudah melewati jadwal pantau' : 'Jadwal evaluasi lanjutan'}
              </div>
            </div>
          </div>

          {/* Catatan Permasalahan */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
              Catatan Permasalahan
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {studentCase.permasalahan}
            </p>
          </div>

          {/* Hasil Penanganan BK */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
              Hasil Penanganan BK Terkini
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {studentCase.hasilPenanganan || 'Belum ada hasil penanganan yang dicatat.'}
            </p>
          </div>

          {/* Rencana Tindak Lanjut & Pemantauan */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-600 mb-1">
                Rencana Tindak Lanjut
              </h3>
              <p className="text-sm text-slate-900 leading-relaxed">
                {studentCase.rencanaTindakLanjut || 'Belum ditentukan.'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
              <div>
                <div className="text-[11px] font-medium text-slate-500">
                  Catatan Pemantauan
                </div>
                <div className="text-xs text-slate-800 mt-0.5 leading-relaxed">
                  {studentCase.catatanPemantauan || '-'}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-500">
                  Pihak Terlibat & Guru BK
                </div>
                <div className="text-xs text-slate-800 mt-0.5 leading-relaxed">
                  {studentCase.pihakTerlibat || '-'} · Guru BK: {studentCase.guruBK}
                </div>
              </div>
            </div>
          </div>

          {/* Riwayat Sesi Konseling & Pemantauan */}
          <div className="pt-2">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Riwayat Sesi Penanganan & Pemantauan
                </h3>
                <p className="text-xs text-slate-500">
                  {studentCase.riwayatPenanganan.length} catatan sesi tersimpan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddLog((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {showAddLog ? 'Tutup Form' : 'Tambah Catatan Sesi'}
              </button>
            </div>

            {showAddLog && (
              <form
                onSubmit={handleSaveLog}
                className="mb-5 p-4 border border-teal-200 bg-teal-50/40 rounded-xl space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="logTanggal"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Tanggal Sesi
                    </label>
                    <input
                      id="logTanggal"
                      type="date"
                      required
                      value={logTanggal}
                      onChange={(e) => setLogTanggal(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="logMetode"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Metode Layanan
                    </label>
                    <select
                      id="logMetode"
                      value={logMetode}
                      onChange={(e) => setLogMetode(e.target.value as CounselingMethod)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                    >
                      {COUNSELING_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="logRingkasan"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Ringkasan Kegiatan / Pembahasan
                  </label>
                  <input
                    id="logRingkasan"
                    type="text"
                    required
                    value={logRingkasan}
                    onChange={(e) => setLogRingkasan(e.target.value)}
                    placeholder="Contoh: Diskusi jadwal belajar dan hambatan di kelas"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="logHasil"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Hasil & Kesepakatan Sesi
                  </label>
                  <textarea
                    id="logHasil"
                    rows={2}
                    required
                    value={logHasil}
                    onChange={(e) => setLogHasil(e.target.value)}
                    placeholder="Catat respons murid atau komitmen tindak lanjut yang disepakati..."
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={syncToMainResult}
                      onChange={(e) => setSyncToMainResult(e.target.checked)}
                      className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                    />
                    Perbarui ringkasan hasil penanganan utama
                  </label>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Simpan Sesi
                  </button>
                </div>
              </form>
            )}

            {studentCase.riwayatPenanganan.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-xl py-6 px-4 text-center text-xs text-slate-500">
                Belum ada riwayat sesi konseling atau pemantauan tambahan. Klik
                &ldquo;Tambah Catatan Sesi&rdquo; untuk mendokumentasikan layanan.
              </div>
            ) : (
              <div className="space-y-3">
                {studentCase.riwayatPenanganan.map((log, index) => (
                  <div
                    key={log.id}
                    className="border border-slate-200 rounded-xl p-3.5 bg-white"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="font-semibold text-slate-800">
                        {String(index + 1).padStart(2, '0')}. {log.metode}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatTanggalPanjang(log.tanggal)}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-800">{log.ringkasan}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Hasil: {log.hasil}
                    </p>
                    <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span>Dicatat oleh {log.pencatat}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
