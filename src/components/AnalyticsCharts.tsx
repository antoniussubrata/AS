import React, { useMemo, useState } from 'react';
import { CaseCategory, HandlingStatus, StudentCase } from '../types/bk';
import { CATEGORY_OPTIONS } from '../data/initialCases';

interface AnalyticsChartsProps {
  cases: StudentCase[];
  onSelectStatusFilter?: (status: HandlingStatus | 'Semua') => void;
  onSelectCategoryFilter?: (category: CaseCategory | 'Semua') => void;
  activeStatusFilter?: HandlingStatus | 'Semua';
  activeCategoryFilter?: CaseCategory | 'Semua';
}

const STATUS_META: Array<{
  status: HandlingStatus;
  color: string;
  trackColor: string;
  label: string;
}> = [
  { status: 'Belum Ditangani', color: '#DC2626', trackColor: '#FEE2E2', label: 'Belum Ditangani' },
  { status: 'Proses', color: '#D97706', trackColor: '#FEF3C7', label: 'Dalam Proses' },
  { status: 'Selesai', color: '#16A34A', trackColor: '#DCFCE7', label: 'Selesai' },
];

const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  cases,
  onSelectStatusFilter,
  onSelectCategoryFilter,
  activeStatusFilter = 'Semua',
  activeCategoryFilter = 'Semua',
}) => {
  const [hoveredStatus, setHoveredStatus] = useState<HandlingStatus | null>(null);
  const [secondaryChartTab, setSecondaryChartTab] = useState<'kelas' | 'bulanan'>('kelas');

  const total = cases.length;

  const statusCounts = useMemo(() => {
    const map: Record<HandlingStatus, number> = {
      'Belum Ditangani': 0,
      Proses: 0,
      Selesai: 0,
    };
    for (const c of cases) {
      map[c.status] += 1;
    }
    return map;
  }, [cases]);

  const categoryStats = useMemo(() => {
    const counts: Record<CaseCategory, number> = {
      Pribadi: 0,
      Sosial: 0,
      Akademik: 0,
      Karier: 0,
      Kedisiplinan: 0,
      Kehadiran: 0,
    };
    for (const c of cases) {
      counts[c.kategori] += 1;
    }
    const maxCount = Math.max(1, ...Object.values(counts));
    return CATEGORY_OPTIONS.map((cat) => ({
      kategori: cat,
      count: counts[cat],
      percent: total > 0 ? Math.round((counts[cat] / total) * 100) : 0,
      widthPercent: Math.round((counts[cat] / maxCount) * 100),
    })).sort((a, b) => b.count - a.count);
  }, [cases, total]);

  const gradeStats = useMemo(() => {
    const grades: Array<'7' | '8' | '9'> = ['7', '8', '9'];
    const result = grades.map((g) => {
      const items = cases.filter((c) => c.tingkat === g);
      return {
        tingkat: `Kelas ${g}`,
        belum: items.filter((c) => c.status === 'Belum Ditangani').length,
        proses: items.filter((c) => c.status === 'Proses').length,
        selesai: items.filter((c) => c.status === 'Selesai').length,
        total: items.length,
      };
    });
    const maxTotal = Math.max(1, ...result.map((r) => r.total));
    return { rows: result, maxTotal };
  }, [cases]);

  const monthlyTrend = useMemo(() => {
    // Anchor on the latest case date or current year-month so trend always covers 6 consecutive months
    let anchorDate = new Date();
    if (cases.length > 0) {
      const sortedDates = [...cases]
        .map((c) => c.tanggalLapor)
        .filter(Boolean)
        .sort();
      const latest = sortedDates[sortedDates.length - 1];
      if (latest) {
        const [y, m] = latest.split('-').map(Number);
        if (y && m) {
          anchorDate = new Date(y, m - 1, 1);
        }
      }
    }

    const months: Array<{ key: string; label: string; count: number; selesai: number }> = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(anchorDate.getFullYear(), anchorDate.getMonth() - offset, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const key = `${y}-${m}`;
      const label = `${MONTH_SHORT_ID[d.getMonth()]} '${String(y).slice(-2)}`;
      const inMonth = cases.filter((c) => c.tanggalLapor.startsWith(key));
      months.push({
        key,
        label,
        count: inMonth.length,
        selesai: inMonth.filter((c) => c.status === 'Selesai').length,
      });
    }
    const maxCount = Math.max(1, ...months.map((m) => m.count));
    return { months, maxCount };
  }, [cases]);

  // SVG Donut geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;
  const donutSegments = STATUS_META.map((item) => {
    const count = statusCounts[item.status];
    const fraction = total > 0 ? count / total : 0;
    const strokeLength = fraction * circumference;
    const dashArray = `${strokeLength} ${circumference - strokeLength}`;
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += strokeLength;
    return {
      ...item,
      count,
      percent: total > 0 ? Math.round(fraction * 100) : 0,
      dashArray,
      dashOffset,
    };
  });

  const activeHoverSegment = hoveredStatus
    ? donutSegments.find((s) => s.status === hoveredStatus)
    : null;

  return (
    <section aria-label="Grafik Rekapitulasi Kasus BK" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Chart 1: Status Penanganan Donut + Interactive Breakdown */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Status Penanganan
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              Total {total} kasus
            </span>
          </div>

          <div className="flex items-center gap-5 my-2">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" role="img" aria-label="Grafik donat status penanganan kasus">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke="#F1F5F9"
                  strokeWidth="16"
                />
                {total > 0 &&
                  donutSegments.map((seg) => (
                    <circle
                      key={seg.status}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth={hoveredStatus === seg.status ? 20 : 16}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      className="transition-all duration-200 cursor-pointer"
                      onMouseEnter={() => setHoveredStatus(seg.status)}
                      onMouseLeave={() => setHoveredStatus(null)}
                      onClick={() =>
                        onSelectStatusFilter?.(
                          activeStatusFilter === seg.status ? 'Semua' : seg.status
                        )
                      }
                    />
                  ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums leading-none">
                  {activeHoverSegment ? activeHoverSegment.count : total}
                </span>
                <span className="text-[11px] font-medium text-slate-500 mt-1 leading-tight">
                  {activeHoverSegment
                    ? `${activeHoverSegment.percent}%`
                    : 'Murid Terdata'}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              {donutSegments.map((seg) => {
                const isSelected = activeStatusFilter === seg.status;
                return (
                  <button
                    key={seg.status}
                    type="button"
                    onMouseEnter={() => setHoveredStatus(seg.status)}
                    onMouseLeave={() => setHoveredStatus(null)}
                    onClick={() =>
                      onSelectStatusFilter?.(isSelected ? 'Semua' : seg.status)
                    }
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/60'
                        : 'border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: seg.color }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-slate-700 truncate">
                        {seg.label}
                      </span>
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                      {seg.count}{' '}
                      <span className="text-slate-400 font-normal">
                        ({seg.percent}%)
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 pt-3 mt-3 border-t border-slate-100">
          Klik status pada grafik untuk menyaring daftar murid di bawah.
        </p>
      </div>

      {/* Chart 2: Kasus per Bidang Layanan BK */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Rekap per Bidang Masalah
            </h3>
            {activeCategoryFilter !== 'Semua' && onSelectCategoryFilter ? (
              <button
                type="button"
                onClick={() => onSelectCategoryFilter('Semua')}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
              >
                Reset Filter
              </button>
            ) : (
              <span className="text-xs text-slate-500">6 Kategori BK</span>
            )}
          </div>

          <div className="space-y-3">
            {categoryStats.map((item) => {
              const isSelected = activeCategoryFilter === item.kategori;
              return (
                <button
                  key={item.kategori}
                  type="button"
                  onClick={() =>
                    onSelectCategoryFilter?.(
                      isSelected ? 'Semua' : item.kategori
                    )
                  }
                  className={`w-full text-left group rounded-lg p-1.5 -mx-1.5 transition-colors ${
                    isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span
                      className={`font-medium ${
                        isSelected ? 'text-teal-800' : 'text-slate-700'
                      }`}
                    >
                      {item.kategori}
                    </span>
                    <span className="font-mono text-slate-700 tabular-nums">
                      {item.count} kasus{' '}
                      <span className="text-slate-400">· {item.percent}%</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className={`h-full rounded-sm transition-all duration-300 ${
                        isSelected
                          ? 'bg-teal-700'
                          : 'bg-teal-600/85 group-hover:bg-teal-700'
                      }`}
                      style={{
                        width: `${item.count === 0 ? 0 : Math.max(6, item.widthPercent)}%`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-[11px] text-slate-500 pt-3 mt-3 border-t border-slate-100">
          Klik bidang masalah untuk meninjau kasus pada kategori tersebut.
        </p>
      </div>

      {/* Chart 3: Sebaran Tingkat Kelas vs Tren Bulanan */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-slate-900">
              {secondaryChartTab === 'kelas'
                ? 'Sebaran Tingkat Kelas'
                : 'Tren Kasus 6 Bulan'}
            </h3>

            <div
              className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg shrink-0"
              role="tablist"
              aria-label="Pilih tampilan grafik ketiga"
            >
              <button
                type="button"
                role="tab"
                aria-selected={secondaryChartTab === 'kelas'}
                onClick={() => setSecondaryChartTab('kelas')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  secondaryChartTab === 'kelas'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Per Kelas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={secondaryChartTab === 'bulanan'}
                onClick={() => setSecondaryChartTab('bulanan')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  secondaryChartTab === 'bulanan'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bulanan
              </button>
            </div>
          </div>

          {secondaryChartTab === 'kelas' ? (
            <div className="space-y-4 pt-1">
              {gradeStats.rows.map((row) => {
                const barWidth =
                  row.total > 0
                    ? Math.max(12, Math.round((row.total / gradeStats.maxTotal) * 100))
                    : 0;
                const belumPct = row.total > 0 ? (row.belum / row.total) * 100 : 0;
                const prosesPct = row.total > 0 ? (row.proses / row.total) * 100 : 0;
                const selesaiPct = row.total > 0 ? (row.selesai / row.total) * 100 : 0;

                return (
                  <div key={row.tingkat}>
                    <div className="flex items-baseline justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-800">{row.tingkat}</span>
                      <span className="font-mono text-slate-600 tabular-nums text-[11px]">
                        {row.total} kasus ({row.belum} belum · {row.proses} proses ·{' '}
                        {row.selesai} selesai)
                      </span>
                    </div>
                    <div className="w-full h-5 bg-slate-100 rounded-md overflow-hidden p-0.5">
                      {row.total > 0 && (
                        <div
                          className="h-full flex rounded-xs overflow-hidden transition-all duration-300"
                          style={{ width: `${barWidth}%` }}
                        >
                          {row.belum > 0 && (
                            <div
                              style={{ width: `${belumPct}%` }}
                              className="bg-rose-600 h-full"
                              title={`Belum Ditangani: ${row.belum}`}
                            />
                          )}
                          {row.proses > 0 && (
                            <div
                              style={{ width: `${prosesPct}%` }}
                              className="bg-amber-500 h-full"
                              title={`Proses: ${row.proses}`}
                            />
                          )}
                          {row.selesai > 0 && (
                            <div
                              style={{ width: `${selesaiPct}%` }}
                              className="bg-emerald-600 h-full"
                              title={`Selesai: ${row.selesai}`}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center gap-4 text-[11px] text-slate-600 pt-2">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-rose-600 rounded-xs inline-block" />
                  Belum
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs inline-block" />
                  Proses
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs inline-block" />
                  Selesai
                </span>
              </div>
            </div>
          ) : (
            <div className="pt-2">
              <div className="h-40 flex items-end justify-between gap-2 border-b border-slate-200 pb-2 px-1">
                {monthlyTrend.months.map((m) => {
                  const heightPct =
                    m.count > 0
                      ? Math.max(14, Math.round((m.count / monthlyTrend.maxCount) * 100))
                      : 4;
                  const selesaiHeightPct =
                    m.count > 0 ? Math.round((m.selesai / m.count) * 100) : 0;

                  return (
                    <div
                      key={m.key}
                      className="flex-1 flex flex-col items-center justify-end h-full group"
                    >
                      <span className="text-[11px] font-mono font-semibold text-slate-700 tabular-nums mb-1">
                        {m.count}
                      </span>
                      <div
                        className="w-full max-w-[34px] bg-teal-600/25 rounded-t-sm relative overflow-hidden transition-all duration-300"
                        style={{ height: `${heightPct}%` }}
                        title={`${m.label}: ${m.count} laporan (${m.selesai} selesai)`}
                      >
                        <div
                          className="absolute bottom-0 inset-x-0 bg-teal-700 transition-all duration-300"
                          style={{ height: `${m.count > 0 ? Math.max(20, 100 - selesaiHeightPct * 0.35) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 px-1">
                {monthlyTrend.months.map((m) => (
                  <span
                    key={m.key}
                    className="flex-1 text-center text-[11px] text-slate-500 font-mono tabular-nums"
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-500 pt-3 mt-3 border-t border-slate-100">
          {secondaryChartTab === 'kelas'
            ? 'Proporsi kasus aktif dan selesai di jenjang kelas 7, 8, dan 9.'
            : 'Jumlah laporan masuk per bulan berdasarkan tanggal pencatatan.'}
        </p>
      </div>
    </section>
  );
};
