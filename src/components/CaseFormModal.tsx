import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  CLASS_OPTIONS,
  REFERRAL_SOURCES,
} from '../data/initialCases';
import {
  CaseCategory,
  HandlingStatus,
  PriorityLevel,
  StudentCase,
} from '../types/bk';
import { generateNextCaseCode, getTodayISO } from '../utils/formatters';

interface CaseFormModalProps {
  isOpen: boolean;
  editingCase: StudentCase | null;
  existingCases: StudentCase[];
  defaultCounselorName: string;
  onClose: () => void;
  onSave: (savedCase: StudentCase, isEdit: boolean) => void;
}

export const CaseFormModal: React.FC<CaseFormModalProps> = ({
  isOpen,
  editingCase,
  existingCases,
  defaultCounselorName,
  onClose,
  onSave,
}) => {
  const [namaMurid, setNamaMurid] = useState('');
  const [nisn, setNisn] = useState('');
  const [kelas, setKelas] = useState('7A');
  const [waliKelas, setWaliKelas] = useState('');
  const [namaOrtu, setNamaOrtu] = useState('');
  const [kontakOrtu, setKontakOrtu] = useState('');
  const [tanggalLapor, setTanggalLapor] = useState(getTodayISO());
  const [sumberRujukan, setSumberRujukan] = useState<string>('Wali Kelas');
  const [kategori, setKategori] = useState<CaseCategory>('Akademik');
  const [prioritas, setPrioritas] = useState<PriorityLevel>('Sedang');
  const [status, setStatus] = useState<HandlingStatus>('Belum Ditangani');
  const [permasalahan, setPermasalahan] = useState('');
  const [hasilPenanganan, setHasilPenanganan] = useState('');
  const [rencanaTindakLanjut, setRencanaTindakLanjut] = useState('');
  const [targetPemantauan, setTargetPemantauan] = useState(getTodayISO());
  const [catatanPemantauan, setCatatanPemantauan] = useState('');
  const [pihakTerlibat, setPihakTerlibat] = useState('');
  const [guruBK, setGuruBK] = useState(defaultCounselorName);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    if (editingCase) {
      setNamaMurid(editingCase.namaMurid);
      setNisn(editingCase.nisn);
      setKelas(editingCase.kelas);
      setWaliKelas(editingCase.waliKelas);
      setNamaOrtu(editingCase.namaOrtu);
      setKontakOrtu(editingCase.kontakOrtu);
      setTanggalLapor(editingCase.tanggalLapor);
      setSumberRujukan(editingCase.sumberRujukan);
      setKategori(editingCase.kategori);
      setPrioritas(editingCase.prioritas);
      setStatus(editingCase.status);
      setPermasalahan(editingCase.permasalahan);
      setHasilPenanganan(editingCase.hasilPenanganan);
      setRencanaTindakLanjut(editingCase.rencanaTindakLanjut);
      setTargetPemantauan(editingCase.targetPemantauan);
      setCatatanPemantauan(editingCase.catatanPemantauan);
      setPihakTerlibat(editingCase.pihakTerlibat);
      setGuruBK(editingCase.guruBK || defaultCounselorName);
    } else {
      const today = getTodayISO();
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      const nextWeekISO = nextWeek.toISOString().slice(0, 10);

      setNamaMurid('');
      setNisn('');
      setKelas('7A');
      setWaliKelas('');
      setNamaOrtu('');
      setKontakOrtu('');
      setTanggalLapor(today);
      setSumberRujukan('Wali Kelas');
      setKategori('Akademik');
      setPrioritas('Sedang');
      setStatus('Belum Ditangani');
      setPermasalahan('');
      setHasilPenanganan('');
      setRencanaTindakLanjut('');
      setTargetPemantauan(nextWeekISO);
      setCatatanPemantauan('');
      setPihakTerlibat('');
      setGuruBK(defaultCounselorName);
    }
  }, [isOpen, editingCase, defaultCounselorName]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaMurid.trim()) {
      setErrorMessage('Nama lengkap murid wajib diisi.');
      return;
    }
    if (!permasalahan.trim()) {
      setErrorMessage('Catatan permasalahan wajib diisi.');
      return;
    }

    const tingkat = (kelas.charAt(0) as '7' | '8' | '9') || '7';
    const nowISO = new Date().toISOString();

    const record: StudentCase = {
      id: editingCase ? editingCase.id : `case-${Date.now()}`,
      kodeKasus: editingCase
        ? editingCase.kodeKasus
        : generateNextCaseCode(existingCases),
      namaMurid: namaMurid.trim(),
      nisn: nisn.trim(),
      kelas,
      tingkat,
      waliKelas: waliKelas.trim(),
      namaOrtu: namaOrtu.trim(),
      kontakOrtu: kontakOrtu.trim(),
      tanggalLapor,
      sumberRujukan,
      kategori,
      prioritas,
      status,
      permasalahan: permasalahan.trim(),
      hasilPenanganan: hasilPenanganan.trim(),
      rencanaTindakLanjut: rencanaTindakLanjut.trim(),
      targetPemantauan,
      catatanPemantauan: catatanPemantauan.trim(),
      pihakTerlibat: pihakTerlibat.trim(),
      guruBK: guruBK.trim() || defaultCounselorName,
      riwayatPenanganan: editingCase ? editingCase.riwayatPenanganan : [],
      updatedAt: nowISO,
    };

    onSave(record, Boolean(editingCase));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-form-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="case-form-title" className="text-base font-bold text-slate-900">
              {editingCase
                ? `Ubah Catatan Murid · ${editingCase.kodeKasus}`
                : 'Catat Murid Membutuhkan Perhatian BK'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              SMP Negeri 1 Kota Pontianak · Formulir Pencatatan & Rencana Tindak Lanjut
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-6">
          {errorMessage && (
            <div
              role="alert"
              className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800"
            >
              {errorMessage}
            </div>
          )}

          {/* Bagian 1: Identitas Murid */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-500 tracking-wide">
              1. Identitas Peserta Didik & Pelaporan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-6">
                <label htmlFor="namaMurid" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Nama Lengkap Murid <span className="text-rose-600">*</span>
                </label>
                <input
                  id="namaMurid"
                  type="text"
                  required
                  value={namaMurid}
                  onChange={(e) => setNamaMurid(e.target.value)}
                  placeholder="Contoh: Muhammad Rizky Pratama"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="nisn" className="block text-xs font-medium text-slate-700 mb-1.5">
                  NISN / NIS
                </label>
                <input
                  id="nisn"
                  type="text"
                  value={nisn}
                  onChange={(e) => setNisn(e.target.value)}
                  placeholder="012xxxxxxx"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="kelas" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Kelas <span className="text-rose-600">*</span>
                </label>
                <select
                  id="kelas"
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                >
                  {CLASS_OPTIONS.map((k) => (
                    <option key={k} value={k}>
                      Kelas {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label htmlFor="waliKelas" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Wali Kelas
                </label>
                <input
                  id="waliKelas"
                  type="text"
                  value={waliKelas}
                  onChange={(e) => setWaliKelas(e.target.value)}
                  placeholder="Nama wali kelas"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="namaOrtu" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Nama Orang Tua / Wali
                </label>
                <input
                  id="namaOrtu"
                  type="text"
                  value={namaOrtu}
                  onChange={(e) => setNamaOrtu(e.target.value)}
                  placeholder="Nama orang tua / wali"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="kontakOrtu" className="block text-xs font-medium text-slate-700 mb-1.5">
                  No. Telepon / WhatsApp Ortu
                </label>
                <input
                  id="kontakOrtu"
                  type="text"
                  value={kontakOrtu}
                  onChange={(e) => setKontakOrtu(e.target.value)}
                  placeholder="08xx-xxxx-xxxx"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="tanggalLapor" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Tanggal Pencatatan
                </label>
                <input
                  id="tanggalLapor"
                  type="date"
                  value={tanggalLapor}
                  onChange={(e) => setTanggalLapor(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="sumberRujukan" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Sumber Rujukan
                </label>
                <select
                  id="sumberRujukan"
                  value={sumberRujukan}
                  onChange={(e) => setSumberRujukan(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                >
                  {REFERRAL_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="kategori" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Bidang Masalah BK
                </label>
                <select
                  id="kategori"
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as CaseCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                >
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="prioritas" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Tingkat Prioritas
                </label>
                <select
                  id="prioritas"
                  value={prioritas}
                  onChange={(e) => setPrioritas(e.target.value as PriorityLevel)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                >
                  <option value="Tinggi">Tinggi</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Rendah">Rendah</option>
                </select>
              </div>
            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Bagian 2: Permasalahan & Penanganan */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xs font-semibold text-slate-500 tracking-wide">
                2. Catatan Permasalahan & Hasil Penanganan BK
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600">Status:</span>
                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                  {(['Belum Ditangani', 'Proses', 'Selesai'] as HandlingStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatus(st)}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          status === st
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="permasalahan" className="block text-xs font-medium text-slate-700 mb-1.5">
                Deskripsi Permasalahan / Kondisi Murid <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="permasalahan"
                rows={3}
                required
                value={permasalahan}
                onChange={(e) => setPermasalahan(e.target.value)}
                placeholder="Jelaskan keluhan, temuan awal, atau kebutuhan pendampingan murid secara objektif..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="hasilPenanganan" className="block text-xs font-medium text-slate-700 mb-1.5">
                Hasil Penanganan BK
              </label>
              <textarea
                id="hasilPenanganan"
                rows={3}
                value={hasilPenanganan}
                onChange={(e) => setHasilPenanganan(e.target.value)}
                placeholder="Ringkasan hasil layanan konseling, asesmen, atau mediasi yang sudah dilaksanakan..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
              />
            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Bagian 3: Rencana Tindak Lanjut & Pemantauan */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-500 tracking-wide">
              3. Rencana Tindak Lanjut & Pemantauan
            </h3>
            <div>
              <label htmlFor="rencanaTindakLanjut" className="block text-xs font-medium text-slate-700 mb-1.5">
                Rencana Tindak Lanjut (RTL)
              </label>
              <textarea
                id="rencanaTindakLanjut"
                rows={2}
                value={rencanaTindakLanjut}
                onChange={(e) => setRencanaTindakLanjut(e.target.value)}
                placeholder="Langkah lanjutan yang akan dilakukan (misal: panggilan orang tua, home visit, koordinasi wali kelas)..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-4">
                <label htmlFor="targetPemantauan" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Target Tanggal Pemantauan
                </label>
                <input
                  id="targetPemantauan"
                  type="date"
                  value={targetPemantauan}
                  onChange={(e) => setTargetPemantauan(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="pihakTerlibat" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Pihak Terlibat
                </label>
                <input
                  id="pihakTerlibat"
                  type="text"
                  value={pihakTerlibat}
                  onChange={(e) => setPihakTerlibat(e.target.value)}
                  placeholder="Wali Kelas, Orang Tua, Kesiswaan"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="guruBK" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Guru BK Penanggung Jawab
                </label>
                <input
                  id="guruBK"
                  type="text"
                  value={guruBK}
                  onChange={(e) => setGuruBK(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="catatanPemantauan" className="block text-xs font-medium text-slate-700 mb-1.5">
                Catatan Perkembangan Pemantauan
              </label>
              <input
                id="catatanPemantauan"
                type="text"
                value={catatanPemantauan}
                onChange={(e) => setCatatanPemantauan(e.target.value)}
                placeholder="Perkembangan terkini setelah intervensi atau rencana observasi..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/25 focus:border-teal-600"
              />
            </div>
          </section>

          {/* Footer Buttons inside form */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {editingCase ? 'Simpan Perubahan' : 'Simpan Catatan Murid'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
