import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Download,
  Menu,
  Plus,
  Printer,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { CaseDetailDrawer } from './components/CaseDetailDrawer';
import { CaseFormModal } from './components/CaseFormModal';
import { CaseTable } from './components/CaseTable';
import { PrintReportView } from './components/PrintReportView';
import { SchoolSettingsModal } from './components/SchoolSettingsModal';
import {
  CATEGORY_OPTIONS,
  DEFAULT_SCHOOL_PROFILE,
  INITIAL_CASES,
} from './data/initialCases';
import {
  CaseCategory,
  CounselingLog,
  HandlingStatus,
  SchoolProfile,
  StudentCase,
} from './types/bk';
import {
  exportCasesToCSV,
  exportCasesToJSON,
  formatTanggalPendek,
  getStatusVisual,
  getTodayISO,
  isOverdueMonitoring,
} from './utils/formatters';

type ActiveView = 'ringkasan' | 'daftar' | 'pemantauan';

const STORAGE_CASES_KEY = 'bk_peduli_murid_smpn1_ptk_cases_v1';
const STORAGE_PROFILE_KEY = 'bk_peduli_murid_smpn1_ptk_profile_v1';

export default function App() {
  const [cases, setCases] = useState<StudentCase[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CASES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_CASES;
  });

  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (raw) {
        return { ...DEFAULT_SCHOOL_PROFILE, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SCHOOL_PROFILE;
  });

  const [activeView, setActiveView] = useState<ActiveView>('ringkasan');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<HandlingStatus | 'Semua'>('Semua');
  const [gradeFilter, setGradeFilter] = useState<'Semua' | '7' | '8' | '9'>('Semua');
  const [categoryFilter, setCategoryFilter] = useState<CaseCategory | 'Semua'>('Semua');

  // Modals & Drawers
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<StudentCase | null>(null);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [casePendingDelete, setCasePendingDelete] = useState<StudentCase | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [printSingleCase, setPrintSingleCase] = useState<StudentCase | null>(null);

  // Feedback banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(cases));
    } catch {
      // ignore quota errors
    }
  }, [cases]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(schoolProfile));
    } catch {
      // ignore quota errors
    }
  }, [schoolProfile]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) || null,
    [cases, selectedCaseId]
  );

  // KPI Metrics
  const stats = useMemo(() => {
    const today = getTodayISO();
    const total = cases.length;
    const belum = cases.filter((c) => c.status === 'Belum Ditangani').length;
    const proses = cases.filter((c) => c.status === 'Proses').length;
    const selesai = cases.filter((c) => c.status === 'Selesai').length;
    const overdue = cases.filter((c) => isOverdueMonitoring(c, today)).length;
    const completionRate = total > 0 ? Math.round((selesai / total) * 100) : 0;
    return { total, belum, proses, selesai, overdue, completionRate };
  }, [cases]);

  // Filtered cases
  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases
      .filter((item) => {
        if (statusFilter !== 'Semua' && item.status !== statusFilter) return false;
        if (gradeFilter !== 'Semua' && item.tingkat !== gradeFilter) return false;
        if (categoryFilter !== 'Semua' && item.kategori !== categoryFilter) return false;
        if (q) {
          const hay = [
            item.namaMurid,
            item.nisn,
            item.kelas,
            item.kodeKasus,
            item.permasalahan,
            item.kategori,
            item.waliKelas,
            item.rencanaTindakLanjut,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.tanggalLapor.localeCompare(a.tanggalLapor));
  }, [cases, searchQuery, statusFilter, gradeFilter, categoryFilter]);

  // Cases requiring monitoring sorted chronologically by targetPemantauan
  const monitoringQueue = useMemo(() => {
    return cases
      .filter((c) => c.status !== 'Selesai')
      .sort((a, b) =>
        (a.targetPemantauan || '9999-12-31').localeCompare(
          b.targetPemantauan || '9999-12-31'
        )
      );
  }, [cases]);

  const filterSummaryLabel = useMemo(() => {
    const parts: string[] = [];
    if (statusFilter !== 'Semua') parts.push(`Status: ${statusFilter}`);
    if (gradeFilter !== 'Semua') parts.push(`Kelas ${gradeFilter}`);
    if (categoryFilter !== 'Semua') parts.push(`Bidang: ${categoryFilter}`);
    if (searchQuery.trim()) parts.push(`Pencarian: "${searchQuery.trim()}"`);
    return parts.length > 0 ? parts.join(' · ') : 'Seluruh Data Murid';
  }, [statusFilter, gradeFilter, categoryFilter, searchQuery]);

  // Handlers
  const handleSaveCase = (saved: StudentCase, isEdit: boolean) => {
    if (isEdit) {
      setCases((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
      showToast(`Catatan ${saved.namaMurid} berhasil diperbarui.`);
    } else {
      setCases((prev) => [saved, ...prev]);
      showToast(`Catatan baru untuk ${saved.namaMurid} (${saved.kodeKasus}) disimpan.`);
    }
    setIsFormOpen(false);
    setEditingCase(null);
  };

  const handleQuickStatusChange = (id: string, nextStatus: HandlingStatus) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: nextStatus, updatedAt: new Date().toISOString() }
          : c
      )
    );
    showToast(`Status penanganan diubah menjadi "${nextStatus}".`);
  };

  const handleAddCounselingLog = (
    caseId: string,
    log: CounselingLog,
    updatedHasil?: string
  ) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        return {
          ...c,
          status: c.status === 'Belum Ditangani' ? 'Proses' : c.status,
          hasilPenanganan: updatedHasil ?? c.hasilPenanganan,
          riwayatPenanganan: [log, ...c.riwayatPenanganan],
          updatedAt: new Date().toISOString(),
        };
      })
    );
    showToast('Catatan sesi penanganan berhasil ditambahkan.');
  };

  const handleConfirmDelete = () => {
    if (!casePendingDelete) return;
    const deletedName = casePendingDelete.namaMurid;
    setCases((prev) => prev.filter((c) => c.id !== casePendingDelete.id));
    if (selectedCaseId === casePendingDelete.id) {
      setSelectedCaseId(null);
    }
    setCasePendingDelete(null);
    showToast(`Catatan ${deletedName} telah dihapus.`);
  };

  const handlePrintReport = (single: StudentCase | null = null) => {
    setPrintSingleCase(single);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        window.print();
      }, 60);
    });
  };

  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const importedArray: StudentCase[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.data)
          ? parsed.data
          : [];
        if (importedArray.length === 0) {
          showToast('File JSON tidak berisi data kasus yang valid.');
          return;
        }
        setCases(importedArray);
        showToast(`${importedArray.length} data murid berhasil dipulihkan dari file JSON.`);
      } catch {
        showToast('Gagal membaca file JSON. Pastikan format cadangan sesuai.');
      }
    };
    reader.readAsText(file);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setStatusFilter('Semua');
    setGradeFilter('Semua');
    setCategoryFilter('Semua');
  };

  const viewTitleMap: Record<ActiveView, string> = {
    ringkasan: 'Ringkasan & Grafik',
    daftar: 'Data Kasus Murid',
    pemantauan: 'Jadwal Pemantauan',
  };

  const todayISO = getTodayISO();

  return (
    <>
      {/* Main Interactive Workspace (Hidden on Print) */}
      <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900 no-print">
        {/* Mobile Sidebar Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar Navigation (252px desktop) */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            {/* School & App Brand in Sidebar */}
            <div className="px-5 py-5 border-b border-slate-200 flex items-start justify-between gap-2">
              <div>
                <div className="text-base font-bold tracking-tight text-slate-900">
                  BK Peduli Murid
                </div>
                <div className="text-xs text-slate-500 mt-0.5 leading-snug">
                  {schoolProfile.namaSekolah}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="p-1.5 text-slate-400 hover:text-slate-700 lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Menu */}
            <nav aria-label="Menu Utama" className="p-3 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setActiveView('ringkasan');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeView === 'ringkasan'
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  Ringkasan &amp; Grafik
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveView('daftar');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeView === 'daftar'
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  Data Kasus Murid
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {stats.total}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveView('pemantauan');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeView === 'pemantauan'
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <CalendarClock className="w-4 h-4 shrink-0" />
                  Jadwal Pemantauan
                </span>
                <span
                  className={`text-xs font-mono tabular-nums ${
                    stats.overdue > 0 ? 'text-rose-700 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {monitoringQueue.length}
                </span>
              </button>
            </nav>

            {/* Quick Report & Export Section */}
            <div className="px-3 pt-4 mt-2 border-t border-slate-100 space-y-1">
              <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">
                Laporan &amp; Data
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handlePrintReport(null);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
              >
                <Printer className="w-4 h-4 shrink-0" />
                Cetak Laporan
              </button>
              <button
                type="button"
                onClick={() => {
                  exportCasesToCSV(filteredCases);
                  showToast(`Berhasil mengekspor ${filteredCases.length} data ke CSV.`);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                Ekspor CSV / Excel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
              >
                <Settings className="w-4 h-4 shrink-0" />
                Identitas &amp; Cadangan
              </button>
            </div>
          </div>

          {/* Counselor info footer */}
          <div className="p-4 border-t border-slate-200 text-xs text-slate-500">
            <div className="font-semibold text-slate-800 truncate">
              {schoolProfile.namaGuruBK}
            </div>
            <div className="mt-0.5 truncate">{schoolProfile.tahunAjaran}</div>
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Clean Top Bar Contract: Breadcrumb on left + 1 Primary Action on right */}
          <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-6 sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg lg:hidden shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="text-sm text-slate-500 flex items-center gap-2 truncate">
                <span className="hidden sm:inline whitespace-nowrap">
                  SMPN 1 Pontianak
                </span>
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-slate-900 truncate">
                  {viewTitleMap[activeView]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingCase(null);
                  setIsFormOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 shrink-0" />
                Catat Murid
              </button>
            </div>
          </header>

          {/* Toast Feedback Banner */}
          {toastMessage && (
            <div className="px-4 sm:px-8 pt-4">
              <div
                role="status"
                className="bg-teal-900 text-white px-4 py-2.5 rounded-lg text-xs font-medium flex items-center justify-between gap-3"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
                  {toastMessage}
                </span>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  aria-label="Tutup pemberitahuan"
                  className="text-teal-200 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Main Workspace Content */}
          <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1360px] w-full mx-auto space-y-6">
            {/* Page Heading + Secondary Action Toolbar */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  {activeView === 'ringkasan' &&
                    'Pemantauan & Rekap Layanan BK Peduli Murid'}
                  {activeView === 'daftar' &&
                    'Daftar Catatan Permasalahan & Penanganan Murid'}
                  {activeView === 'pemantauan' &&
                    'Jadwal Tindak Lanjut & Pemantauan Murid'}
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  {schoolProfile.namaSekolah} · {schoolProfile.tahunAjaran}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handlePrintReport(null)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Laporan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportCasesToCSV(filteredCases);
                    showToast(`Berhasil mengekspor ${filteredCases.length} data ke CSV.`);
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Ekspor Data (CSV)
                </button>
              </div>
            </div>

            {/* 4-Column KPI Summary Strip */}
            <section
              aria-label="Ringkasan Jumlah Kasus"
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Semua');
                  if (activeView === 'pemantauan') setActiveView('daftar');
                }}
                className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 transition-colors"
              >
                <div className="text-xs font-medium text-slate-500">
                  Total Murid Terdata
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  {stats.total}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Seluruh jenjang kelas 7–9
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter(
                    statusFilter === 'Belum Ditangani' ? 'Semua' : 'Belum Ditangani'
                  );
                  if (activeView === 'pemantauan') setActiveView('daftar');
                }}
                className={`text-left bg-white border rounded-xl p-4 transition-colors ${
                  statusFilter === 'Belum Ditangani'
                    ? 'border-rose-500 ring-1 ring-rose-500/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-medium text-rose-700">
                  Belum Ditangani
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  {stats.belum}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Perlu tindak awal guru BK
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter(statusFilter === 'Proses' ? 'Semua' : 'Proses');
                  if (activeView === 'pemantauan') setActiveView('daftar');
                }}
                className={`text-left bg-white border rounded-xl p-4 transition-colors ${
                  statusFilter === 'Proses'
                    ? 'border-amber-500 ring-1 ring-amber-500/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-medium text-amber-700">
                  Dalam Proses
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  {stats.proses}
                </div>
                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                  {stats.overdue > 0
                    ? `${stats.overdue} melewati tenggat pantau`
                    : 'Pemantauan berjalan'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter(statusFilter === 'Selesai' ? 'Semua' : 'Selesai');
                  if (activeView === 'pemantauan') setActiveView('daftar');
                }}
                className={`text-left bg-white border rounded-xl p-4 transition-colors ${
                  statusFilter === 'Selesai'
                    ? 'border-emerald-600 ring-1 ring-emerald-600/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-medium text-emerald-700">
                  Selesai Ditangani
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1.5">
                  {stats.selesai}
                </div>
                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                  {stats.completionRate}% tingkat penyelesaian
                </div>
              </button>
            </section>

            {/* View: Ringkasan & Grafik */}
            {activeView === 'ringkasan' && (
              <AnalyticsCharts
                cases={cases}
                activeStatusFilter={statusFilter}
                activeCategoryFilter={categoryFilter}
                onSelectStatusFilter={(st) => setStatusFilter(st)}
                onSelectCategoryFilter={(cat) => setCategoryFilter(cat)}
              />
            )}

            {/* View: Jadwal Pemantauan */}
            {activeView === 'pemantauan' ? (
              <section className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Antrean Tindak Lanjut &amp; Pemantauan Aktif
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Diurutkan berdasarkan target tanggal pemantauan terdekat ({monitoringQueue.length} kasus aktif)
                      </p>
                    </div>
                  </div>

                  {monitoringQueue.length === 0 ? (
                    <div className="py-12 px-6 text-center text-sm text-slate-500">
                      Seluruh catatan murid telah berstatus Selesai. Tidak ada agenda pemantauan yang tertunda.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {monitoringQueue.map((item) => {
                        const overdue = isOverdueMonitoring(item, todayISO);
                        const visual = getStatusVisual(item.status);
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedCaseId(item.id)}
                            className="px-5 py-4 hover:bg-slate-50 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                                <span className="font-mono font-medium text-slate-700">
                                  {item.kodeKasus}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-slate-700">
                                  Kelas {item.kelas}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{item.kategori}</span>
                                <span aria-hidden="true">·</span>
                                <span className={`font-semibold ${visual.textColor}`}>
                                  {item.status}
                                </span>
                              </div>
                              <div className="text-sm font-semibold text-slate-900">
                                {item.namaMurid}
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                Rencana Tindak Lanjut: {item.rencanaTindakLanjut || '-'}
                              </p>
                              {item.catatanPemantauan && (
                                <p className="text-xs text-slate-500">
                                  Catatan terakhir: {item.catatanPemantauan}
                                </p>
                              )}
                            </div>

                            <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                              <div className="text-right">
                                <div className="text-[11px] text-slate-500">
                                  Target Pemantauan
                                </div>
                                <div
                                  className={`text-sm font-mono font-semibold tabular-nums ${
                                    overdue ? 'text-rose-700' : 'text-slate-900'
                                  }`}
                                >
                                  {formatTanggalPendek(item.targetPemantauan)}
                                </div>
                                {overdue && (
                                  <div className="text-[11px] font-medium text-rose-700">
                                    Lewat tenggat jadwal
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCaseId(item.id);
                                }}
                                className="px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                              >
                                Catat Perkembangan
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            ) : (
              /* Search, Filter Toolbar + Data Table (ditampilkan di Ringkasan & Daftar) */
              <section aria-label="Pencarian dan Daftar Data Murid" className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    {/* Search Input */}
                    <div className="relative flex-1 max-w-md">
                      <Search
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama murid, NISN, kelas, atau permasalahan..."
                        aria-label="Cari data murid"
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                      />
                    </div>

                    {/* Interactive Segmented Status Filter */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
                        role="group"
                        aria-label="Filter status penanganan"
                      >
                        {(
                          ['Semua', 'Belum Ditangani', 'Proses', 'Selesai'] as const
                        ).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStatusFilter(st)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                              statusFilter === st
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <select
                        aria-label="Filter tingkat kelas"
                        value={gradeFilter}
                        onChange={(e) =>
                          setGradeFilter(e.target.value as 'Semua' | '7' | '8' | '9')
                        }
                        className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                      >
                        <option value="Semua">Semua Tingkat</option>
                        <option value="7">Kelas 7</option>
                        <option value="8">Kelas 8</option>
                        <option value="9">Kelas 9</option>
                      </select>

                      <select
                        aria-label="Filter bidang masalah"
                        value={categoryFilter}
                        onChange={(e) =>
                          setCategoryFilter(e.target.value as CaseCategory | 'Semua')
                        }
                        className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                      >
                        <option value="Semua">Semua Bidang BK</option>
                        {CATEGORY_OPTIONS.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Active Filter Indicator */}
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span className="tabular-nums">
                      Menampilkan <strong className="text-slate-800">{filteredCases.length}</strong>{' '}
                      dari {cases.length} data murid ({filterSummaryLabel})
                    </span>
                    {(searchQuery ||
                      statusFilter !== 'Semua' ||
                      gradeFilter !== 'Semua' ||
                      categoryFilter !== 'Semua') && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="text-teal-700 hover:text-teal-800 font-medium whitespace-nowrap"
                      >
                        Atur Ulang Filter
                      </button>
                    )}
                  </div>
                </div>

                <CaseTable
                  cases={filteredCases}
                  totalUnfilteredCount={cases.length}
                  onSelectCase={(item) => setSelectedCaseId(item.id)}
                  onEditCase={(item) => {
                    setEditingCase(item);
                    setIsFormOpen(true);
                  }}
                  onDeleteCase={(item) => setCasePendingDelete(item)}
                  onQuickStatusChange={handleQuickStatusChange}
                  onPrintSingleCase={(item) => handlePrintReport(item)}
                  onCreateNew={() => {
                    setEditingCase(null);
                    setIsFormOpen(true);
                  }}
                />
              </section>
            )}
          </main>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <CaseFormModal
        isOpen={isFormOpen}
        editingCase={editingCase}
        existingCases={cases}
        defaultCounselorName={schoolProfile.namaGuruBK}
        onClose={() => {
          setIsFormOpen(false);
          setEditingCase(null);
        }}
        onSave={handleSaveCase}
      />

      {/* Detail Slide-over Drawer */}
      <CaseDetailDrawer
        studentCase={selectedCase}
        defaultCounselorName={schoolProfile.namaGuruBK}
        onClose={() => setSelectedCaseId(null)}
        onEdit={(item) => {
          setEditingCase(item);
          setIsFormOpen(true);
        }}
        onDelete={(item) => setCasePendingDelete(item)}
        onStatusChange={handleQuickStatusChange}
        onAddLog={handleAddCounselingLog}
        onPrintSingle={(item) => handlePrintReport(item)}
      />

      {/* School & Backup Settings Modal */}
      <SchoolSettingsModal
        isOpen={isSettingsOpen}
        profile={schoolProfile}
        totalCases={cases.length}
        onClose={() => setIsSettingsOpen(false)}
        onSaveProfile={(next) => {
          setSchoolProfile(next);
          showToast('Identitas sekolah & pejabat laporan diperbarui.');
        }}
        onExportCSV={() => {
          exportCasesToCSV(filteredCases);
          showToast(`Berhasil mengekspor ${filteredCases.length} data ke CSV.`);
        }}
        onExportJSON={() => {
          exportCasesToJSON(cases);
          showToast('File cadangan JSON berhasil diunduh.');
        }}
        onImportJSON={handleImportJSON}
        onResetSampleData={() => {
          setCases(INITIAL_CASES);
          resetAllFilters();
          showToast('Data contoh awal berhasil dipulihkan.');
        }}
      />

      {/* Delete Confirmation Modal */}
      {casePendingDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/45 p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 shadow-xl">
            <h2 id="delete-confirm-title" className="text-base font-bold text-slate-900">
              Hapus Catatan Murid?
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Anda akan menghapus catatan BK untuk{' '}
              <strong className="text-slate-900">{casePendingDelete.namaMurid}</strong>{' '}
              ({casePendingDelete.kodeKasus} · Kelas {casePendingDelete.kelas}). Tindakan
              ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCasePendingDelete(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                Ya, Hapus Catatan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print-Only Formal School Report View */}
      <PrintReportView
        schoolProfile={schoolProfile}
        cases={filteredCases}
        singleCase={printSingleCase}
        filterSummary={filterSummaryLabel}
      />
    </>
  );
}
