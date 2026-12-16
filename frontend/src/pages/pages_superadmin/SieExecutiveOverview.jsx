import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  EmptyDataState,
  formatCompactRupiah,
  formatGrowthText,
  formatRupiah,
} from './sieUtils';

// Restrained DesaKita monochrome-blue tonal ramp (no rainbow AI slop)
const CATEGORY_TONAL_BLUE = [
  '#082567',
  '#0046B8',
  '#2563EB',
  '#3B82F6',
  '#60A5FA',
  '#93C5FD',
];

function GmvTooltip({ active, payload, label, metric }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-xl bg-slate-900 px-3.5 py-2.5 text-white shadow-lg">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-[13.5px] font-bold text-white tabular-nums">
        {metric === 'gmv'
          ? formatRupiah(row.gmv)
          : `${row.paidOrders} lunas (${row.totalOrders} total)`}
      </p>
    </div>
  );
}

function UmkmLineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-xl bg-slate-900 px-3.5 py-2.5 text-white shadow-lg">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-[13.5px] font-bold text-white tabular-nums">
        {row.cumulativeUmkm} UMKM{' '}
        <span className="text-emerald-400">(+{row.newUmkm})</span>
      </p>
    </div>
  );
}

function CategoryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-xl bg-slate-900 px-3.5 py-2.5 text-white shadow-lg">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-[13.5px] font-bold text-white tabular-nums">
        {formatRupiah(row.gmv)}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-300 tabular-nums">
        {row.unitsSold} unit &middot; {row.paidOrders} pesanan
      </p>
    </div>
  );
}

function GrowthPill({ value, inverted = false }) {
  if (value === null || value === undefined) {
    return null;
  }
  const positive = value >= 0;
  if (inverted) {
    return (
      <span
        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
          positive
            ? 'bg-emerald-400/20 text-emerald-200'
            : 'bg-rose-400/20 text-rose-200'
        }`}
      >
        {formatGrowthText(value)}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
        positive
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-rose-50 text-rose-600'
      }`}
    >
      {formatGrowthText(value)}
    </span>
  );
}

export default function SieExecutiveOverview({
  data,
  onNavigateTab,
  onOpenDrilldown,
}) {
  const [trendMetric, setTrendMetric] = useState('gmv');
  const {
    executiveOverview: ov,
    businessPerformance: bp,
    umkmIntelligence: umkm,
    productIntelligence: pi,
    operationalIntelligence: op,
  } = data;

  const kpiCards = [
    {
      label: 'Total GMV',
      value: formatRupiah(ov.totalGmv),
      sub: `${ov.paidOrdersCount} transaksi lunas`,
      growth: ov.gmvGrowthPct,
      featured: true,
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    },
    {
      label: 'Transaksi Lunas',
      value: String(ov.paidOrdersCount),
      sub: `dari ${ov.allOrdersCount} total pesanan`,
      growth: ov.ordersGrowthPct,
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    },
    {
      label: 'Average Order Value',
      value: ov.paidOrdersCount > 0 ? formatRupiah(ov.aov) : '-',
      sub: 'rata-rata per pesanan',
      growth: null,
      drilldown: { type: 'orders', status: 'paid', title: 'Rincian Nilai Pesanan Lunas' },
    },
    {
      label: 'UMKM Aktif',
      value: String(ov.activeUmkmCount),
      sub: `+${ov.newUmkmCount} mitra baru`,
      growth: null,
      drilldown: { type: 'umkm', status: 'active', title: 'Daftar Mitra UMKM Aktif' },
    },
    {
      label: 'Conversion Rate',
      value: ov.conversionRate?.available ? `${ov.conversionRate.value}%` : '-',
      sub: ov.conversionRate?.available
        ? `${ov.conversionRate.views} kunjungan tercatat`
        : 'Belum ada kunjungan',
      growth: null,
      drilldown: { type: 'interactions', title: 'Rincian Kunjungan & Konversi' },
    },
  ];

  const gmvTrendData = bp?.gmvAndOrderTrend || [];
  const umkmGrowthData = bp?.umkmGrowthTrend || [];
  const categoryData = bp?.categoryPerformance || [];

  const statusTiles = [
    {
      value: op?.pendingUmkm?.count ?? 0,
      label: 'UMKM Menunggu',
      dot: 'bg-amber-500',
      drilldown: { type: 'umkm', status: 'pending', title: 'UMKM Menunggu Verifikasi' },
    },
    {
      value:
        umkm?.statusCounts?.withoutTransactions ??
        umkm?.umkmWithoutTransactions?.length ??
        0,
      label: 'UMKM 0 Transaksi',
      dot: 'bg-slate-400',
      drilldown: { type: 'umkm', status: 'idle', title: 'UMKM Belum Bertransaksi' },
    },
    {
      value: op?.problematicOrders?.count ?? 0,
      label: 'Gagal / Batal',
      dot: 'bg-rose-500',
      drilldown: { type: 'orders', status: 'problematic', title: 'Transaksi Bermasalah / Dibatalkan' },
    },
    {
      value: pi?.summary?.withoutTransactionsCount ?? 0,
      label: 'Produk 0 Transaksi',
      dot: 'bg-[#0046B8]',
      drilldown: { type: 'products', status: 'idle', title: 'Produk Belum Bertransaksi' },
    },
  ];

  const handleTrendPointClick = (chartState) => {
    const clicked = chartState?.activePayload?.[0]?.payload;
    if (!clicked?.bucketKey) return;
    onOpenDrilldown({
      type: 'orders',
      status: 'paid',
      bucketKey: clicked.bucketKey,
      title: `Transaksi Lunas (${clicked.label})`,
    });
  };

  const handleCategoryBarClick = (entry) => {
    if (!entry?.id) return;
    onOpenDrilldown({
      type: 'category',
      categoryId: entry.id,
      title: `Transaksi Kategori ${entry.name}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. BENTO KPI ROW — 1 Hero Deep Navy + 4 Crisp White Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onOpenDrilldown(card.drilldown)}
            className={`group relative cursor-pointer rounded-2xl p-5 text-left transition-all ${
              card.featured
                ? 'bg-[#082567] text-white shadow-[0_10px_28px_-12px_rgba(8,37,103,0.5)] hover:bg-[#0A2D7C]'
                : 'border border-slate-200/80 bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 hover:shadow-[0_4px_14px_-6px_rgba(15,23,42,0.1)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p
                className={`text-[11.5px] font-semibold uppercase tracking-[0.05em] ${
                  card.featured ? 'text-blue-200/85' : 'text-slate-400'
                }`}
              >
                {card.label}
              </p>
              <span
                className={`text-[13px] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  card.featured
                    ? 'text-blue-300/80 group-hover:text-white'
                    : 'text-slate-300 group-hover:text-[#0046B8]'
                }`}
              >
                &#8599;
              </span>
            </div>

            <p
              className={`mt-3 text-[24px] font-bold tracking-[-0.02em] tabular-nums leading-tight ${
                card.featured ? 'text-white' : 'text-slate-900'
              }`}
            >
              {card.value}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <GrowthPill value={card.growth} inverted={card.featured} />
              {card.sub && (
                <span
                  className={`text-[11.5px] font-medium tabular-nums ${
                    card.featured ? 'text-blue-100/75' : 'text-slate-400'
                  }`}
                >
                  {card.sub}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* 2. MAIN TREND CHART (8 cols) + RIGHT BENTO STACK (4 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
                Tren {trendMetric === 'gmv' ? 'GMV Transaksi' : 'Volume Pesanan Lunas'}
              </h2>
              <p className="mt-0.5 text-[12px] text-slate-400">
                Klik titik grafik untuk membuka rincian transaksi per periode.
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-[12px]">
              {[
                { id: 'gmv', label: 'GMV' },
                { id: 'paidOrders', label: 'Pesanan' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTrendMetric(tab.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1 font-semibold transition-all ${
                    trendMetric === tab.id
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 h-68 w-full">
            {gmvTrendData.length === 0 ? (
              <EmptyDataState message="Belum ada data tren." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={gmvTrendData}
                  margin={{ top: 8, right: 12, left: -10, bottom: 0 }}
                  onClick={handleTrendPointClick}
                >
                  <defs>
                    <linearGradient id="sieBrandBlueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0046B8" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#0046B8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    minTickGap={22}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickFormatter={(v) =>
                      trendMetric === 'gmv' ? formatCompactRupiah(v) : v
                    }
                  />
                  <Tooltip content={<GmvTooltip metric={trendMetric} />} />
                  <Area
                    type="monotone"
                    dataKey={trendMetric}
                    stroke="#0046B8"
                    strokeWidth={2.25}
                    fill="url(#sieBrandBlueGrad)"
                    activeDot={{ r: 5, fill: '#082567', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Right Bento Stack */}
        <div className="space-y-5 xl:col-span-4">
          {/* Operational Pulse 2x2 */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-bold tracking-tight text-slate-900">
                Perlu Perhatian
              </h2>
              <span className="text-[11px] text-slate-400">Klik untuk detail</span>
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              {statusTiles.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => onOpenDrilldown(tile.drilldown)}
                  className="group cursor-pointer rounded-xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-3 text-left transition hover:border-slate-200 hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <span className={`h-2 w-2 rounded-full ${tile.dot}`} />
                    <span className="text-[11px] text-slate-300 group-hover:text-[#0046B8]">
                      &#8599;
                    </span>
                  </div>
                  <p className="mt-2 text-[22px] font-bold leading-tight text-slate-900 tabular-nums">
                    {tile.value}
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                    {tile.label}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Pemerataan UMKM + Deka AI Entry */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-bold tracking-tight text-slate-900">
                Pemerataan UMKM
              </h2>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11.5px] font-bold text-slate-700 tabular-nums">
                Gini {umkm.equityAnalysis.giniIndex ?? 'N/A'}
              </span>
            </div>

            <div className="mt-3.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-slate-500">
                  {umkm.equityAnalysis.equityStatus}
                </span>
                <span className="font-bold text-[#082567] tabular-nums">
                  {umkm.equityAnalysis.participationRatePct}% aktif
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  style={{
                    width: `${Math.min(100, umkm.equityAnalysis.participationRatePct)}%`,
                  }}
                  className="h-full rounded-full bg-[#0046B8]"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
              <button
                type="button"
                onClick={() => onNavigateTab('ai')}
                className="cursor-pointer text-[12px] font-semibold text-[#0046B8] hover:underline"
              >
                Briefing Deka AI &rarr;
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('umkm')}
                className="cursor-pointer text-[12px] font-semibold text-slate-500 hover:text-slate-900"
              >
                Detail UMKM &rarr;
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* 3. SECONDARY CHARTS — Cohesive Monochrome Blue System */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Pertumbuhan UMKM */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
                Pertumbuhan Mitra UMKM
              </h2>
              <p className="mt-0.5 text-[12px] text-slate-400">
                Akumulasi mitra terverifikasi sepanjang periode
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-700 tabular-nums">
              +{ov.newUmkmCount} baru
            </span>
          </div>

          <div className="mt-5 h-56 w-full">
            {umkmGrowthData.length === 0 ? (
              <EmptyDataState message="Belum ada data UMKM." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={umkmGrowthData}
                  margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="sieUmkmGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#082567" stopOpacity={0.14} />
                      <stop offset="100%" stopColor="#082567" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    minTickGap={22}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <Tooltip content={<UmkmLineTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="cumulativeUmkm"
                    stroke="#082567"
                    strokeWidth={2.25}
                    fill="url(#sieUmkmGrad)"
                    dot={false}
                    activeDot={{ r: 5, fill: '#082567', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* GMV per Kategori — Monochrome Blue Tonal Ramp */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
                GMV per Kategori
              </h2>
              <p className="mt-0.5 text-[12px] text-slate-400">
                Klik batang kategori untuk menelusuri transaksi terkait
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('produk')}
              className="cursor-pointer text-[12px] font-semibold text-slate-500 hover:text-[#0046B8]"
            >
              Semua produk &rarr;
            </button>
          </div>

          <div className="mt-5 h-56 w-full">
            {categoryData.length === 0 ? (
              <EmptyDataState message="Belum ada transaksi kategori." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData.slice(0, 6)}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
                >
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickFormatter={(v) => formatCompactRupiah(v)}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={108}
                    tick={{ fill: '#334155', fontSize: 12 }}
                  />
                  <Tooltip content={<CategoryTooltip />} />
                  <Bar
                    dataKey="gmv"
                    radius={[0, 8, 8, 0]}
                    barSize={16}
                    cursor="pointer"
                    onClick={handleCategoryBarClick}
                  >
                    {categoryData.slice(0, 6).map((entry, idx) => (
                      <Cell
                        key={entry.id || entry.name}
                        fill={CATEGORY_TONAL_BLUE[idx % CATEGORY_TONAL_BLUE.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
