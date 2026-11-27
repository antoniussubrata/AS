import React, { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { SchoolProfile } from '../types/bk';

interface SchoolSettingsModalProps {
  isOpen: boolean;
  profile: SchoolProfile;
  totalCases: number;
  onClose: () => void;
  onSaveProfile: (next: SchoolProfile) => void;
  onExportCSV: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onResetSampleData: () => void;
}

export const SchoolSettingsModal: React.FC<SchoolSettingsModalProps> = ({
  isOpen,
  profile,
  totalCases,
  onClose,
  onSaveProfile,
  onExportCSV,
  onExportJSON,
  onImportJSON,
  onResetSampleData,
}) => {
  const [form, setForm] = useState<SchoolProfile>(profile);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setForm(profile);
      setConfirmReset(false);
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="settings-modal-title" className="text-base font-bold text-slate-900">
              Identitas Laporan &amp; Pengelolaan Data
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pengaturan kop surat cetak dan pencadangan data lokal ({totalCases} catatan)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-6">
          {/* Backup & Export */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-500">
              Ekspor &amp; Cadangan Data
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onExportCSV}
                className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-teal-700" />
                Ekspor CSV / Excel
              </button>
              <button
                type="button"
                onClick={onExportJSON}
                className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-teal-700" />
                Cadangan JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-slate-600" />
                Impor JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImportJSON(file);
                    e.target.value = '';
                  }
                }}
              />
            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Profil Sekolah & Guru BK */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-500">
              Identitas Pejabat Penandatangan Laporan Cetak
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Sekolah
                </label>
                <input
                  type="text"
                  value={form.namaSekolah}
                  onChange={(e) => setForm({ ...form, namaSekolah: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alamat Sekolah
                </label>
                <input
                  type="text"
                  value={form.alamatSekolah}
                  onChange={(e) => setForm({ ...form, alamatSekolah: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tahun Ajaran / Semester
                </label>
                <input
                  type="text"
                  value={form.tahunAjaran}
                  onChange={(e) => setForm({ ...form, tahunAjaran: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Guru BK
                </label>
                <input
                  type="text"
                  value={form.namaGuruBK}
                  onChange={(e) => setForm({ ...form, namaGuruBK: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  NIP Guru BK
                </label>
                <input
                  type="text"
                  value={form.nipGuruBK}
                  onChange={(e) => setForm({ ...form, nipGuruBK: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Kepala Sekolah
                </label>
                <input
                  type="text"
                  value={form.namaKepalaSekolah}
                  onChange={(e) =>
                    setForm({ ...form, namaKepalaSekolah: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  NIP Kepala Sekolah
                </label>
                <input
                  type="text"
                  value={form.nipKepalaSekolah}
                  onChange={(e) =>
                    setForm({ ...form, nipKepalaSekolah: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Pulihkan Data Contoh Awal
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetSampleData();
                        setConfirmReset(false);
                        onClose();
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md"
                    >
                      Ya, Pulihkan Contoh
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-xs text-slate-500 hover:text-slate-700"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                >
                  Simpan Identitas
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
