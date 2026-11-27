import React from 'react';
import { SchoolProfile, StudentCase } from '../types/bk';
import { formatTanggalPanjang, formatTanggalPendek, getTodayISO } from '../utils/formatters';

interface PrintReportViewProps {
  schoolProfile: SchoolProfile;
  cases: StudentCase[];
  singleCase: StudentCase | null;
  filterSummary: string;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({
  schoolProfile,
  cases,
  singleCase,
  filterSummary,
}) => {
  const todayLabel = formatTanggalPanjang(getTodayISO());
  const total = cases.length;
  const belum = cases.filter((c) => c.status === 'Belum Ditangani').length;
  const proses = cases.filter((c) => c.status === 'Proses').length;
  const selesai = cases.filter((c) => c.status === 'Selesai').length;

  return (
    <div className="hidden print:block text-slate-900 bg-white">
      {/* Kop Surat Resmi Sekolah */}
      <header className="border-b-2 border-slate-900 pb-3 mb-5 text-center">
        <p className="text-xs font-semibold tracking-wider text-slate-700">
          PEMERINTAH KOTA PONTIANAK · DINAS PENDIDIKAN DAN KEBUDAYAAN
        </p>
        <h1 className="text-xl font-bold text-slate-950 mt-0.5">
          {schoolProfile.namaSekolah.toUpperCase()}
        </h1>
        <p className="text-xs text-slate-700 mt-0.5">{schoolProfile.alamatSekolah}</p>
        <p className="text-xs font-semibold text-slate-800 mt-1">
          UNIT BIMBINGAN DAN KONSELING (BK PEDULI MURID) · {schoolProfile.tahunAjaran}
        </p>
      </header>

      {singleCase ? (
        /* Mode Cetak Individual per Murid */
        <div className="space-y-4">
          <div className="text-center mb-4">
            <h2 className="text-base font-bold underline">
              LEMBAR CATATAN KONSELING &amp; RENCANA TINDAK LANJUT PESERTA DIDIK
            </h2>
            <p className="text-xs font-mono text-slate-600 mt-1">
              Nomor Kasus: {singleCase.kodeKasus} · Tanggal Lapor:{' '}
              {formatTanggalPanjang(singleCase.tanggalLapor)}
            </p>
          </div>

          <table className="w-full text-xs border-collapse border border-slate-400">
            <tbody>
              <tr>
                <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50 w-44">
                  Nama Peserta Didik
                </td>
                <td className="border border-slate-300 px-3 py-1.5 font-semibold">
                  {singleCase.namaMurid}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50 w-36">
                  Kelas / NISN
                </td>
                <td className="border border-slate-300 px-3 py-1.5 font-mono">
                  {singleCase.kelas} / {singleCase.nisn || '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                  Wali Kelas
                </td>
                <td className="border border-slate-300 px-3 py-1.5">
                  {singleCase.waliKelas || '-'}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                  Bidang Masalah
                </td>
                <td className="border border-slate-300 px-3 py-1.5">
                  {singleCase.kategori} (Prioritas {singleCase.prioritas})
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                  Orang Tua / Wali
                </td>
                <td className="border border-slate-300 px-3 py-1.5">
                  {singleCase.namaOrtu || '-'} ({singleCase.kontakOrtu || '-'})
                </td>
                <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                  Status Penanganan
                </td>
                <td className="border border-slate-300 px-3 py-1.5 font-bold">
                  {singleCase.status}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border border-slate-300 p-3 space-y-2 text-xs">
            <div>
              <div className="font-bold text-slate-900">1. Deskripsi Permasalahan:</div>
              <p className="mt-0.5 leading-relaxed">{singleCase.permasalahan}</p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <div className="font-bold text-slate-900">2. Hasil Penanganan BK:</div>
              <p className="mt-0.5 leading-relaxed">
                {singleCase.hasilPenanganan || '-'}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <div className="font-bold text-slate-900">
                3. Rencana Tindak Lanjut &amp; Pemantauan (Target:{' '}
                {formatTanggalPanjang(singleCase.targetPemantauan)}):
              </div>
              <p className="mt-0.5 leading-relaxed">
                {singleCase.rencanaTindakLanjut || '-'}
              </p>
              {singleCase.catatanPemantauan && (
                <p className="mt-1 text-slate-700">
                  Catatan Pemantauan: {singleCase.catatanPemantauan}
                </p>
              )}
              <p className="mt-1 text-slate-700">
                Pihak Terlibat: {singleCase.pihakTerlibat || '-'}
              </p>
            </div>
          </div>

          <div className="print-avoid-break">
            <h3 className="text-xs font-bold mb-1.5">
              Riwayat Sesi Konseling &amp; Pemantauan ({singleCase.riwayatPenanganan.length}{' '}
              Sesi)
            </h3>
            {singleCase.riwayatPenanganan.length === 0 ? (
              <p className="text-xs text-slate-600 italic">
                Belum ada riwayat sesi tambahan yang tercatat.
              </p>
            ) : (
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">
                      Tanggal
                    </th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">
                      Metode
                    </th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">
                      Ringkasan &amp; Hasil
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {singleCase.riwayatPenanganan.map((log) => (
                    <tr key={log.id}>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-mono whitespace-nowrap">
                        {formatTanggalPendek(log.tanggal)}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1.5 whitespace-nowrap">
                        {log.metode}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1.5">
                        <span className="font-semibold">{log.ringkasan}</span> —{' '}
                        {log.hasil}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        /* Mode Cetak Rekapitulasi Seluruh / Terfilter */
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-base font-bold">
                LAPORAN REKAPITULASI LAYANAN &amp; PEMANTAUAN BK
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Cakupan Data: {filterSummary}
              </p>
            </div>
            <p className="text-xs font-mono text-slate-600">
              Dicetak: {todayLabel}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3 text-xs border border-slate-300 p-2.5 bg-slate-50">
            <div>
              <div className="text-slate-600">Total Tercatat</div>
              <div className="text-base font-bold font-mono tabular-nums">{total}</div>
            </div>
            <div>
              <div className="text-slate-600">Belum Ditangani</div>
              <div className="text-base font-bold font-mono tabular-nums">{belum}</div>
            </div>
            <div>
              <div className="text-slate-600">Dalam Proses</div>
              <div className="text-base font-bold font-mono tabular-nums">{proses}</div>
            </div>
            <div>
              <div className="text-slate-600">Selesai</div>
              <div className="text-base font-bold font-mono tabular-nums">{selesai}</div>
            </div>
          </div>

          <table className="w-full text-[11px] border-collapse border border-slate-400">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-2 py-1.5 text-left">No</th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">
                  Kode / Tgl
                </th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">
                  Nama Murid &amp; Kelas
                </th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">
                  Bidang &amp; Permasalahan
                </th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">
                  Hasil Penanganan &amp; RTL
                </th>
                <th className="border border-slate-300 px-2 py-1.5 text-left">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {cases.map((item, idx) => (
                <tr key={item.id} className="print-avoid-break">
                  <td className="border border-slate-300 px-2 py-1.5 font-mono text-center align-top">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 font-mono align-top whitespace-nowrap">
                    <div>{item.kodeKasus}</div>
                    <div className="text-[10px] text-slate-600">
                      {formatTanggalPendek(item.tanggalLapor)}
                    </div>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 align-top">
                    <div className="font-bold">{item.namaMurid}</div>
                    <div className="text-[10px] text-slate-600">
                      Kelas {item.kelas} · NISN {item.nisn || '-'}
                    </div>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 align-top">
                    <div className="font-semibold">{item.kategori}</div>
                    <div className="text-[10px] mt-0.5">{item.permasalahan}</div>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 align-top">
                    <div>{item.hasilPenanganan || '-'}</div>
                    <div className="text-[10px] text-slate-700 mt-0.5">
                      RTL: {item.rencanaTindakLanjut || '-'} (Pantau:{' '}
                      {formatTanggalPendek(item.targetPemantauan)})
                    </div>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 align-top font-semibold whitespace-nowrap">
                    {item.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tanda Tangan */}
      <footer className="mt-8 grid grid-cols-2 gap-12 text-xs print-avoid-break">
        <div className="text-center">
          <p>Mengetahui,</p>
          <p className="font-semibold">Kepala {schoolProfile.namaSekolah}</p>
          <div className="h-16" />
          <p className="font-bold underline">{schoolProfile.namaKepalaSekolah}</p>
          <p className="font-mono text-[11px]">NIP. {schoolProfile.nipKepalaSekolah}</p>
        </div>
        <div className="text-center">
          <p>Pontianak, {todayLabel}</p>
          <p className="font-semibold">Guru Bimbingan dan Konseling</p>
          <div className="h-16" />
          <p className="font-bold underline">{schoolProfile.namaGuruBK}</p>
          <p className="font-mono text-[11px]">NIP. {schoolProfile.nipGuruBK}</p>
        </div>
      </footer>
    </div>
  );
};
