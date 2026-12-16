import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoDesaKitaAdmin from '../../assets/desakita-admin.png';
import DateRangePicker from '../../components/ui/DateRangePicker';
import {
  clearAuthSession,
  getAdminSie,
  getAdminSieAiBriefing,
  getCurrentUser,
  getStoredUser,
  verifyOrderPayment,
} from '../../services/api';
import SieExecutiveOverview from './SieExecutiveOverview';
import SieDrilldownExplorer from './SieDrilldownExplorer';
import SieStrategicTools from './SieStrategicTools';
import SieAiBriefing from './SieAiBriefing';
import SieUmkmIntelligence from './SieUmkmIntelligence';
import SieProductIntelligence from './SieProductIntelligence';
import SieFinancialOperational from './SieFinancialOperational';
import SieDrilldownModal from './SieDrilldownModal';
import { exportSieToExcel, exportSieToPdf } from './sieExport';
import { formatDateTime } from './sieUtils';

const NavIcon = ({ id, className = 'w-[17px] h-[17px]' }) => {
  const props = {
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.75',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    viewBox: '0 0 24 24',
  };

  switch (id) {
    case 'overview':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'drilldown':
      return (
        <svg {...props}>
          <path d="M3 6h18" />
          <path d="M7 12h10" />
          <path d="M10 18h4" />
        </svg>
      );
    case 'whatif':
      return (
        <svg {...props}>
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <circle cx="4" cy="12" r="2" />
          <circle cx="12" cy="10" r="2" />
          <circle cx="20" cy="14" r="2" />
        </svg>
      );
    case 'ai':
      return (
        <svg {...props}>
          <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
          <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
        </svg>
      );
    case 'umkm':
      return (
        <svg {...props}>
          <path d="M3 9l1.5-5h15L21 9" />
          <path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );
    case 'produk':
      return (
        <svg {...props}>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      );
    case 'keuangan':
      return (
        <svg {...props}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M2 10h20" />
          <path d="M6 15h4" />
        </svg>
      );
    case 'operasional':
    default:
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
  }
};

const NAV_GROUPS = [
  {
    group: 'Eksekutif',
    items: [
      {
        id: 'overview',
        label: 'Ringkasan',
        title: 'Ringkasan Eksekutif',
        subtitle: 'Pantau performa GMV, transaksi, pertumbuhan UMKM, dan indikator kunci secara real-time.',
      },
      {
        id: 'drilldown',
        label: 'Drill-Down Hierarki',
        title: 'Eksplorasi Drill-Down',
        subtitle: 'Telusuri agregasi GMV dari level kategori maupun wilayah hingga transaksi sumber.',
      },
      {
        id: 'whatif',
        label: 'Target & What-If',
        title: 'Target & Simulasi What-If',
        subtitle: 'Evaluasi capaian target eksekutif, proyeksi skenario, dan validasi kualitas data.',
      },
      {
        id: 'ai',
        label: 'Deka AI',
        badge: 'AI',
        title: 'Deka AI · DesaKita',
        subtitle: 'Briefing eksekutif dan rekomendasi prioritas strategis berbasis data agregat aktual.',
      },
    ],
  },
  {
    group: 'Intelijen Data',
    items: [
      {
        id: 'umkm',
        label: 'UMKM',
        title: 'Intelijen Mitra UMKM',
        subtitle: 'Analisis pemerataan pendapatan (Indeks Gini), sebaran wilayah, dan performa toko.',
      },
      {
        id: 'produk',
        label: 'Produk',
        title: 'Intelijen Produk & Katalog',
        subtitle: 'Identifikasi komoditas unggulan, pergerakan stok, dan kontribusi kategori.',
      },
    ],
  },
  {
    group: 'Keuangan & Operasional',
    items: [
      {
        id: 'keuangan',
        label: 'Keuangan & Escrow',
        title: 'Keuangan & Escrow',
        subtitle: 'Pemantauan arus dana pembayaran, status penyelesaian, dan pencairan escrow.',
      },
      {
        id: 'operasional',
        label: 'Operasional',
        title: 'Operasional & Verifikasi',
        subtitle: 'Antrean verifikasi pembayaran, persetujuan mitra UMKM, dan tingkat pembatalan.',
      },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const PERIOD_PRESETS = [
  { id: '7d', label: '7 Hari' },
  { id: '30d', label: '30 Hari' },
  { id: '1y', label: '1 Tahun' },
];

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('overview');
  const [user, setUser] = useState(() => getStoredUser());

  const [period, setPeriod] = useState('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [appliedFilter, setAppliedFilter] = useState({ period: '30d' });

  const [sieData, setSieData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [aiBriefing, setAiBriefing] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [busyOrderCode, setBusyOrderCode] = useState('');
  const [exporting, setExporting] = useState('');
  const [drilldown, setDrilldown] = useState(null);

  const activeNavMeta =
    ALL_NAV_ITEMS.find((item) => item.id === activeNav) || ALL_NAV_ITEMS[0];

  const fetchSie = useCallback(
    async (filterParams) => {
      setLoading(true);
      setError('');
      try {
        const [meRes, sieRes] = await Promise.allSettled([
          getCurrentUser(),
          getAdminSie(filterParams),
        ]);

        if (meRes.status === 'fulfilled' && meRes.value?.user) {
          setUser(meRes.value.user);
        }
        if (sieRes.status === 'fulfilled') {
          setSieData(sieRes.value);
        } else {
          throw sieRes.reason || new Error('Gagal memuat data Sistem Informasi Eksekutif.');
        }
      } catch (err) {
        if (err?.data?.adminMfaRequired || err?.status === 401) {
          clearAuthSession();
          navigate('/admin/login', {
            replace: true,
            state: {
              infoMessage:
                err.message ||
                'Sesi admin berakhir. Silakan verifikasi ulang melalui Portal Admin.',
            },
          });
          return;
        }
        setError(err.message || 'Gagal memuat data Sistem Informasi Eksekutif.');
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  const fetchAiBriefing = useCallback(async (filterParams, forceRefresh = false) => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await getAdminSieAiBriefing({
        ...filterParams,
        forceRefresh,
      });
      setAiBriefing(res);
    } catch (err) {
      setAiError(err.message || 'Gagal menyusun briefing Deka AI.');
    } finally {
      setAiLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSie(appliedFilter);
    fetchAiBriefing(appliedFilter, false);
  }, [appliedFilter, fetchSie, fetchAiBriefing]);

  const handleSelectPeriod = (nextPeriod) => {
    setPeriod(nextPeriod);
    setCustomStart('');
    setCustomEnd('');
    setAppliedFilter({ period: nextPeriod });
  };

  const handleApplyCustomRange = (start, end) => {
    if (!start || !end) return;
    setCustomStart(start);
    setCustomEnd(end);
    setPeriod('custom');
    setAppliedFilter({ startDate: start, endDate: end });
  };

  const handleVerifyOrder = async (orderCode) => {
    setBusyOrderCode(orderCode);
    setError('');
    try {
      await verifyOrderPayment(orderCode);
      await fetchSie(appliedFilter);
      if (drilldown) {
        setDrilldown((prev) => (prev ? { ...prev, _refresh: Date.now() } : null));
      }
    } catch (err) {
      setError(err.message || 'Gagal memverifikasi pembayaran.');
    } finally {
      setBusyOrderCode('');
    }
  };

  const handleExportExcel = async () => {
    if (!sieData) return;
    setExporting('xlsx');
    try {
      await exportSieToExcel(sieData, appliedFilter);
    } finally {
      setExporting('');
    }
  };

  const handleExportPdf = async () => {
    if (!sieData) return;
    setExporting('pdf');
    try {
      await exportSieToPdf(sieData, appliedFilter, aiBriefing);
    } finally {
      setExporting('');
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/admin/login', { replace: true });
  };

  const verifyingQueueCount =
    sieData?.operationalIntelligence?.unprocessedOrders?.verifyingCount || 0;

  const adminInitials = (user?.name || 'Admin DesaKita')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-[#F5F6F8] font-primary text-slate-900 flex flex-col">
      {/* Slim Executive Topbar */}
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
        <div className="w-full h-16 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <Link to="/dashboard_admin" className="inline-flex items-center shrink-0">
              <img
                src={logoDesaKitaAdmin}
                alt="DesaKita Admin"
                className="h-8 md:h-9 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-slate-200 translate-y-[2px]" />
            <div className="hidden sm:flex items-center gap-2 min-w-0 translate-y-[2px]">
              <span className="text-[12px] font-medium text-slate-400 leading-none">SIE</span>
              <span className="text-slate-300 leading-none">/</span>
              <span className="truncate text-[13px] font-semibold text-slate-800 leading-none">
                {activeNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <Link
              to="/beranda"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <span>Katalog</span>
              <svg
                className="w-3.5 h-3.5 text-slate-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                />
              </svg>
            </Link>

            <span className="hidden md:inline-block h-5 w-px bg-slate-200" />

            <div className="hidden md:flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#082567] text-[11px] font-bold text-white tracking-wide">
                {adminInitials || 'AD'}
              </span>
              <div className="leading-tight">
                <p className="text-[12.5px] font-semibold text-slate-800 max-w-[140px] truncate">
                  {user?.name || 'Admin DesaKita'}
                </p>
                <p className="text-[10.5px] text-slate-400">Super Admin</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar + Main Workspace */}
      <div className="w-full flex-1 flex flex-col md:flex-row">
        {/* Refined Left Sidebar */}
        <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-slate-200/80 bg-white px-3.5 py-5 flex flex-col justify-between md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:overflow-y-auto">
          <nav className="space-y-6">
            {NAV_GROUPS.map((section) => (
              <div key={section.group}>
                <p className="px-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  {section.group}
                </p>
                <ul className="mt-2 space-y-0.5">
                  {section.items.map((item) => {
                    const isActive = activeNav === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setActiveNav(item.id)}
                          className={`group relative flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-all ${
                            isActive
                              ? 'bg-[#EEF3FC] font-semibold text-[#082567]'
                              : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                          }`}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#0046B8]" />
                          )}
                          <span className="flex items-center gap-2.5 min-w-0">
                            <NavIcon
                              id={item.id}
                              className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                                isActive
                                  ? 'text-[#0046B8]'
                                  : 'text-slate-400 group-hover:text-slate-600'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>

                          {item.id === 'operasional' && verifyingQueueCount > 0 && (
                            <span className="inline-flex items-center justify-center rounded-full bg-[#0046B8] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                              {verifyingQueueCount}
                            </span>
                          )}

                          {item.badge && (
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
                                isActive
                                  ? 'bg-[#082567] text-white'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Footer Status Card */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Sinkronisasi Data
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => fetchSie(appliedFilter)}
                  title="Perbarui data SIE"
                  className="cursor-pointer text-[11px] font-semibold text-[#0046B8] hover:underline disabled:opacity-50"
                >
                  {loading ? 'Memuat...' : 'Segarkan'}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                {sieData?.meta?.generatedAt
                  ? formatDateTime(sieData.meta.generatedAt)
                  : 'Menyiapkan data...'}
              </p>
            </div>
          </div>
        </aside>

        {/* Main Executive Canvas */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 space-y-6 max-w-[1440px]">
          {/* Editorial Page Header + Control Strip */}
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0">
              <h1 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-slate-900">
                {activeNavMeta.title}
              </h1>
              <p className="mt-1 text-[13px] text-slate-500 max-w-2xl">
                {activeNavMeta.subtitle}
              </p>
            </div>

            {/* Export Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!sieData || exporting !== ''}
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
              >
                <svg
                  className="w-3.5 h-3.5 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                  />
                </svg>
                <span>{exporting === 'xlsx' ? 'Menyiapkan...' : 'Excel (.xlsx)'}</span>
              </button>
              <button
                type="button"
                disabled={!sieData || exporting !== ''}
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl bg-[#082567] px-3.5 py-2 text-[12px] font-semibold text-white shadow-[0_1px_2px_rgba(8,37,103,0.2)] transition hover:bg-[#0046B8] disabled:opacity-50"
              >
                <svg
                  className="w-3.5 h-3.5 text-white/80"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                  />
                </svg>
                <span>{exporting === 'pdf' ? 'Menyiapkan...' : 'Unduh PDF'}</span>
              </button>
            </div>
          </div>

          {/* Sleek Period Filter Strip */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Segmented Period Control */}
              <div className="inline-flex rounded-xl bg-slate-100/90 p-1 text-[12px]">
                {PERIOD_PRESETS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectPeriod(opt.id)}
                    className={`cursor-pointer rounded-lg px-3 py-1 font-semibold transition-all ${
                      period === opt.id
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <span className="hidden sm:inline-block h-4 w-px bg-slate-200" />

              {/* Custom Date Range Picker */}
              <DateRangePicker
                startDate={customStart}
                endDate={customEnd}
                disabled={loading}
                onApply={handleApplyCustomRange}
              />
            </div>

            {activeNav !== 'ai' && (
              <button
                type="button"
                onClick={() => setActiveNav('ai')}
                className="inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer rounded-xl border border-[#D6E4FA] bg-[#F3F7FE] px-3 py-1.5 text-[12px] font-semibold text-[#082567] transition hover:bg-[#E5EEFD]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#0046B8]" />
                <span>Buka Deka AI</span>
                <span className="text-[#0046B8]">&rarr;</span>
              </button>
            )}
          </div>

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => fetchSie(appliedFilter)}
                className="cursor-pointer font-semibold underline"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && !sieData ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
                  />
                ))}
              </div>
              <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
            </div>
          ) : sieData ? (
            <div className={loading ? 'opacity-60 transition-opacity' : ''}>
              {activeNav === 'overview' && (
                <SieExecutiveOverview
                  data={sieData}
                  onNavigateTab={setActiveNav}
                  onOpenDrilldown={setDrilldown}
                />
              )}
              {activeNav === 'drilldown' && (
                <SieDrilldownExplorer appliedFilter={appliedFilter} />
              )}
              {activeNav === 'whatif' && <SieStrategicTools data={sieData} />}
              {activeNav === 'ai' && (
                <SieAiBriefing
                  sieData={sieData}
                  aiBriefing={aiBriefing}
                  aiLoading={aiLoading}
                  aiError={aiError}
                  onRefreshAiBriefing={() => fetchAiBriefing(appliedFilter, true)}
                  onOpenDrilldown={setDrilldown}
                />
              )}
              {activeNav === 'umkm' && <SieUmkmIntelligence data={sieData} />}
              {activeNav === 'produk' && <SieProductIntelligence data={sieData} />}
              {activeNav === 'keuangan' && (
                <SieFinancialOperational
                  data={sieData}
                  mode="financial"
                  busyOrderCode={busyOrderCode}
                  onVerifyOrder={handleVerifyOrder}
                />
              )}
              {activeNav === 'operasional' && (
                <SieFinancialOperational
                  data={sieData}
                  mode="operational"
                  busyOrderCode={busyOrderCode}
                  onVerifyOrder={handleVerifyOrder}
                />
              )}
            </div>
          ) : null}
        </main>
      </div>

      {/* Drill-Down Modal */}
      <SieDrilldownModal
        config={drilldown}
        appliedFilter={appliedFilter}
        busyOrderCode={busyOrderCode}
        onVerifyOrder={handleVerifyOrder}
        onClose={() => setDrilldown(null)}
      />
    </div>
  );
}
