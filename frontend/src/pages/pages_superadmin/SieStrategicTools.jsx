import React, { useMemo, useState } from 'react';
import {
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
  formatCompactRupiah,
  formatDateTime,
  formatNumber,
  formatRupiah,
} from './sieUtils';

const TARGETS_STORAGE_KEY = 'desakita_sie_executive_targets_v1';

const DEFAULT_TARGETS = {
  gmv: 5000000,
  paidOrders: 40,
  activeUmkm: 10,
  conversionRatePct: 15,
};

const SCENARIO_PRESETS = [
  {
    id: 'konservatif',
    label: 'Konservatif',
    values: { umkmGrowthPct: 15, aovChangePct: 5, orderVolumePct: 15, cancelRecoveryPct: 20 },
  },
  {
    id: 'moderat',
    label: 'Moderat',
    values: { umkmGrowthPct: 35, aovChangePct: 15, orderVolumePct: 30, cancelRecoveryPct: 40 },
  },
  {
    id: 'agresif',
    label: 'Agresif',
    values: { umkmGrowthPct: 60, aovChangePct: 25, orderVolumePct: 60, cancelRecoveryPct: 65 },
  },
];

function loadSavedTargets() {
  try {
    const raw = localStorage.getItem(TARGETS_STORAGE_KEY);
    if (!raw) return DEFAULT_TARGETS;
    const parsed = JSON.parse(raw);
    return {
      gmv: Number(parsed.gmv) > 0 ? Number(parsed.gmv) : DEFAULT_TARGETS.gmv,
      paidOrders:
        Number(parsed.paidOrders) > 0 ? Number(parsed.paidOrders) : DEFAULT_TARGETS.paidOrders,
      activeUmkm:
        Number(parsed.activeUmkm) > 0 ? Number(parsed.activeUmkm) : DEFAULT_TARGETS.activeUmkm,
      conversionRatePct:
        Number(parsed.conversionRatePct) > 0
          ? Number(parsed.conversionRatePct)
          : DEFAULT_TARGETS.conversionRatePct,
    };
  } catch {
    return DEFAULT_TARGETS;
  }
}

function getAchievementMeta(pct) {
  if (pct >= 100) {
    return {
      label: 'Tercapai',
      badgeClass: 'bg-emerald-50 text-emerald-700',
      barClass: 'bg-emerald-500',
    };
  }
  if (pct >= 70) {
    return {
      label: 'Mendekati Target',
      badgeClass: 'bg-amber-50 text-amber-700',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'Perlu Aksi',
    badgeClass: 'bg-rose-50 text-rose-700',
    barClass: 'bg-rose-500',
  };
}

export default function SieStrategicTools({ data }) {
  const overview = data?.executiveOverview || {};
  const operational = data?.operationalIntelligence || {};
  const dataQuality = data?.dataQuality || null;

  const [targets, setTargets] = useState(loadSavedTargets);
  const [editingTargets, setEditingTargets] = useState(false);
  const [draftTargets, setDraftTargets] = useState(targets);

  // What-If sliders
  const [whatIf, setWhatIf] = useState({
    umkmGrowthPct: 25,
    aovChangePct: 10,
    orderVolumePct: 20,
    cancelRecoveryPct: 30,
  });

  const handleSaveTargets = (e) => {
    e.preventDefault();
    const cleaned = {
      gmv: Math.max(100000, Number(draftTargets.gmv) || DEFAULT_TARGETS.gmv),
      paidOrders: Math.max(1, Number(draftTargets.paidOrders) || DEFAULT_TARGETS.paidOrders),
      activeUmkm: Math.max(1, Number(draftTargets.activeUmkm) || DEFAULT_TARGETS.activeUmkm),
      conversionRatePct: Math.min(
        100,
        Math.max(1, Number(draftTargets.conversionRatePct) || DEFAULT_TARGETS.conversionRatePct)
      ),
    };
    setTargets(cleaned);
    try {
      localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify(cleaned));
    } catch {
      // ignore storage errors
    }
    setEditingTargets(false);
  };

  // ==================== 1. TARGET VS ACTUAL METRICS ====================
  const targetCards = useMemo(() => {
    const actualGmv = Number(overview.totalGmv || 0);
    const actualOrders = Number(overview.paidOrdersCount || 0);
    const actualUmkm = Number(overview.activeUmkmCount || 0);
    const actualConv = Number(overview.conversionRatePct || 0);

    const buildCard = ({ id, label, actual, target, formatVal, formatVar }) => {
      const achievementPct = target > 0 ? Number(((actual / target) * 100).toFixed(1)) : 0;
      const variance = actual - target;
      return {
        id,
        label,
        actual,
        target,
        achievementPct,
        variance,
        actualStr: formatVal(actual),
        targetStr: formatVal(target),
        varianceStr: `${variance >= 0 ? '+' : '-'}${formatVar(Math.abs(variance))}`,
        meta: getAchievementMeta(achievementPct),
      };
    };

    return [
      buildCard({
        id: 'gmv',
        label: 'Target GMV Periode',
        actual: actualGmv,
        target: targets.gmv,
        formatVal: formatRupiah,
        formatVar: formatRupiah,
      }),
      buildCard({
        id: 'orders',
        label: 'Target Transaksi Lunas',
        actual: actualOrders,
        target: targets.paidOrders,
        formatVal: (v) => `${formatNumber(v)} pesanan`,
        formatVar: (v) => `${formatNumber(v)} pesanan`,
      }),
      buildCard({
        id: 'umkm',
        label: 'Target UMKM Aktif',
        actual: actualUmkm,
        target: targets.activeUmkm,
        formatVal: (v) => `${formatNumber(v)} mitra`,
        formatVar: (v) => `${formatNumber(v)} mitra`,
      }),
      buildCard({
        id: 'conv',
        label: 'Target Conversion Rate',
        actual: actualConv,
        target: targets.conversionRatePct,
        formatVal: (v) => `${Number(v).toFixed(1)}%`,
        formatVar: (v) => `${Number(v).toFixed(1)} poin`,
      }),
    ];
  }, [overview, targets]);

  // ==================== 2. WHAT-IF SIMULATION MODEL ====================
  const simulation = useMemo(() => {
    const actualGmv = Number(overview.totalGmv || 0);
    const actualOrders = Number(overview.paidOrdersCount || 0);
    const actualAov = Number(overview.aov || 0);
    const actualUmkm = Math.max(1, Number(overview.activeUmkmCount || 1));
    const cancelledAmount = Number(operational.problematicOrders?.amount || 0);

    // If actualGmv === 0 (e.g. fresh DB), project from a reference baseline of 20% of target GMV
    // so executives can still test scenario elasticity clearly.
    const usingReferenceBaseline = actualGmv === 0;
    const baseGmv = usingReferenceBaseline ? Math.round(targets.gmv * 0.25) : actualGmv;
    const baseOrders = usingReferenceBaseline
      ? Math.max(1, Math.round(targets.paidOrders * 0.25))
      : Math.max(1, actualOrders);
    const baseAov = actualAov > 0 ? actualAov : Math.round(baseGmv / baseOrders);

    // Multiplicative + additive What-If model:
    // Projected Orders = Base Orders * (1 + orderVolumePct/100) * (1 + umkmGrowthPct * 0.45 / 100)
    // Projected AOV    = Base AOV * (1 + aovChangePct/100)
    // Recovered GMV    = Cancelled Amount * (cancelRecoveryPct/100)
    const umkmElasticityFactor = 1 + (whatIf.umkmGrowthPct * 0.45) / 100;
    const volumeFactor = 1 + whatIf.orderVolumePct / 100;
    const aovFactor = 1 + whatIf.aovChangePct / 100;

    const projectedOrders = Math.max(0, Math.round(baseOrders * volumeFactor * umkmElasticityFactor));
    const projectedAov = Math.max(0, Math.round(baseAov * aovFactor));
    const recoveredGmv = Math.round(cancelledAmount * (whatIf.cancelRecoveryPct / 100));
    const projectedGmv = Math.max(0, projectedOrders * projectedAov + recoveredGmv);

    const deltaGmv = projectedGmv - baseGmv;
    const deltaPct = baseGmv > 0 ? Number(((deltaGmv / baseGmv) * 100).toFixed(1)) : 0;
    const projectedAchievementPct =
      targets.gmv > 0 ? Number(((projectedGmv / targets.gmv) * 100).toFixed(1)) : 0;
    const projectedUmkm = Math.max(1, Math.round(actualUmkm * (1 + whatIf.umkmGrowthPct / 100)));

    const chartData = [
      {
        name: usingReferenceBaseline ? 'Baseline Referensi' : 'Aktual Saat Ini',
        value: baseGmv,
        color: '#64748B',
      },
      {
        name: 'Proyeksi What-If',
        value: projectedGmv,
        color: '#2563EB',
      },
      {
        name: 'Target Eksekutif',
        value: targets.gmv,
        color: '#10B981',
      },
    ];

    return {
      usingReferenceBaseline,
      baseGmv,
      baseOrders,
      baseAov,
      projectedGmv,
      projectedOrders,
      projectedAov,
      projectedUmkm,
      recoveredGmv,
      deltaGmv,
      deltaPct,
      projectedAchievementPct,
      chartData,
    };
  }, [overview, operational, targets, whatIf]);

  const dqChecks = Array.isArray(dataQuality?.checks) ? dataQuality.checks : [];

  return (
    <div className="space-y-6">
      {/* ==================== SECTION 1: TARGET VS ACTUAL ==================== */}
      <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900">
              Evaluasi Target vs Aktual (Achievement Rate &amp; Variance)
            </h2>
            <p className="mt-0.5 text-[12px] text-slate-500">
              Mengukur persentase pencapaian kinerja aktual terhadap target strategis manajemen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraftTargets(targets);
              setEditingTargets((v) => !v);
            }}
            className="cursor-pointer self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:self-auto"
          >
            {editingTargets ? 'Batal Ubah' : 'Atur Target Eksekutif'}
          </button>
        </div>

        {editingTargets && (
          <form
            onSubmit={handleSaveTargets}
            className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-blue-100 bg-blue-50/40 p-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <label className="block text-[11px] font-semibold text-slate-600">
              Target GMV (Rp)
              <input
                type="number"
                min="100000"
                step="100000"
                value={draftTargets.gmv}
                onChange={(e) => setDraftTargets((p) => ({ ...p, gmv: e.target.value }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </label>
            <label className="block text-[11px] font-semibold text-slate-600">
              Target Transaksi Lunas
              <input
                type="number"
                min="1"
                value={draftTargets.paidOrders}
                onChange={(e) => setDraftTargets((p) => ({ ...p, paidOrders: e.target.value }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </label>
            <label className="block text-[11px] font-semibold text-slate-600">
              Target UMKM Aktif
              <input
                type="number"
                min="1"
                value={draftTargets.activeUmkm}
                onChange={(e) => setDraftTargets((p) => ({ ...p, activeUmkm: e.target.value }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </label>
            <label className="block text-[11px] font-semibold text-slate-600">
              Target Conversion Rate (%)
              <input
                type="number"
                min="1"
                max="100"
                value={draftTargets.conversionRatePct}
                onChange={(e) =>
                  setDraftTargets((p) => ({ ...p, conversionRatePct: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full cursor-pointer rounded-md bg-blue-600 px-3 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Simpan Target
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {targetCards.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-semibold text-slate-500">{c.label}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${c.meta.badgeClass}`}
                >
                  {c.achievementPct}%
                </span>
              </div>
              <p className="mt-2 text-[20px] font-bold text-slate-900 tabular-nums">
                {c.actualStr}
              </p>
              <p className="mt-0.5 text-[11.5px] text-slate-500 tabular-nums">
                Target: <span className="font-semibold text-slate-700">{c.targetStr}</span>
              </p>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className={`h-full rounded-full transition-all ${c.meta.barClass}`}
                  style={{ width: `${Math.min(100, Math.max(0, c.achievementPct))}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Variance:</span>
                <span
                  className={`font-semibold tabular-nums ${
                    c.variance >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {c.varianceStr}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== SECTION 2: WHAT-IF ANALYSIS SIMULATOR ==================== */}
      <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold text-slate-900">
                What-If Analysis &amp; Simulasi Skenario Eksekutif
              </h2>
              <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                Decision Support Model
              </span>
            </div>
            <p className="mt-0.5 text-[12px] text-slate-500">
              Ubah parameter penggerak bisnis untuk memproyeksikan dampak terhadap GMV dan pencapaian target.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {SCENARIO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setWhatIf(preset.values)}
                className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11.5px] font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                Skenario {preset.label}
              </button>
            ))}
          </div>
        </div>

        {simulation.usingReferenceBaseline && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-[12px] text-amber-800">
            Data transaksi lunas periode ini masih Rp 0, sehingga simulasi menggunakan{' '}
            <strong>baseline referensi 25% dari Target GMV ({formatRupiah(simulation.baseGmv)})</strong>{' '}
            agar elastisitas skenario tetap dapat diuji.
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 xl:col-span-5">
            {[
              {
                key: 'umkmGrowthPct',
                label: 'Pertumbuhan UMKM Aktif',
                min: -20,
                max: 100,
                step: 5,
                hint: 'Elastisitas kontribusi terhadap volume pesanan (0.45x)',
                color: 'accent-blue-600',
              },
              {
                key: 'orderVolumePct',
                label: 'Perubahan Volume Transaksi',
                min: -30,
                max: 100,
                step: 5,
                hint: 'Dampak kampanye promosi, voucher, atau kanal penjualan baru',
                color: 'accent-emerald-600',
              },
              {
                key: 'aovChangePct',
                label: 'Perubahan Nilai Rata-Rata Transaksi (AOV)',
                min: -20,
                max: 50,
                step: 5,
                hint: 'Dampak bundling produk atau gratis ongkir minimum belanja',
                color: 'accent-violet-600',
              },
              {
                key: 'cancelRecoveryPct',
                label: 'Pemulihan Transaksi Gagal / Batal',
                min: 0,
                max: 80,
                step: 5,
                hint: 'Persentase pesanan gagal/expired yang berhasil dikonversi menjadi lunas',
                color: 'accent-amber-500',
              },
            ].map((ctrl) => {
              const val = whatIf[ctrl.key];
              return (
                <div key={ctrl.key} className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-slate-800">{ctrl.label}</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[12px] font-bold tabular-nums ${
                        val > 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : val < 0
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-slate-200/70 text-slate-700'
                      }`}
                    >
                      {val > 0 ? `+${val}%` : `${val}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={val}
                    onChange={(e) =>
                      setWhatIf((prev) => ({ ...prev, [ctrl.key]: Number(e.target.value) }))
                    }
                    className={`mt-2 w-full cursor-pointer ${ctrl.color}`}
                  />
                  <p className="mt-1 text-[11px] text-slate-400">{ctrl.hint}</p>
                </div>
              );
            })}
          </div>

          {/* Projection Output & Chart */}
          <div className="flex flex-col justify-between gap-4 xl:col-span-7">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4">
                <p className="text-[11.5px] font-semibold text-blue-700">Proyeksi GMV</p>
                <p className="mt-1.5 text-[20px] font-bold text-slate-900 tabular-nums">
                  {formatRupiah(simulation.projectedGmv)}
                </p>
                <p
                  className={`mt-1 text-[11.5px] font-semibold tabular-nums ${
                    simulation.deltaGmv >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {simulation.deltaGmv >= 0 ? '+' : ''}
                  {simulation.deltaPct}% ({simulation.deltaGmv >= 0 ? '+' : '-'}
                  {formatCompactRupiah(Math.abs(simulation.deltaGmv))})
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                <p className="text-[11.5px] font-semibold text-slate-500">Proyeksi Pencapaian Target</p>
                <p className="mt-1.5 text-[20px] font-bold text-slate-900 tabular-nums">
                  {simulation.projectedAchievementPct}%
                </p>
                <p className="mt-1 text-[11.5px] text-slate-500">
                  {simulation.projectedAchievementPct >= 100
                    ? 'Melampaui target GMV'
                    : `Kurang ${formatCompactRupiah(Math.max(0, targets.gmv - simulation.projectedGmv))}`}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                <p className="text-[11.5px] font-semibold text-slate-500">Proyeksi Pesanan &amp; AOV</p>
                <p className="mt-1.5 text-[20px] font-bold text-slate-900 tabular-nums">
                  {formatNumber(simulation.projectedOrders)} order
                </p>
                <p className="mt-1 text-[11.5px] text-slate-500 tabular-nums">
                  AOV {formatRupiah(simulation.projectedAov)} • {simulation.projectedUmkm} UMKM
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <p className="mb-3 text-[12.5px] font-bold text-slate-800">
                Perbandingan Aktual vs Proyeksi What-If vs Target Eksekutif
              </p>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={simulation.chartData}
                    margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid stroke="#F1F5F9" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11.5, fill: '#475569', fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompactRupiah(v)}
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                      width={74}
                    />
                    <Tooltip
                      cursor={{ fill: '#F8FAFC' }}
                      formatter={(val) => [formatRupiah(val), 'Nilai GMV']}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={56}>
                      {simulation.chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: DATA QUALITY & ETL VALIDATION ==================== */}
      {dataQuality && (
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[16px] font-bold text-slate-900">
                  Audit Kualitas Data &amp; Rekonsiliasi ETL
                </h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Skor Kualitas {dataQuality.overallScorePct}%
                </span>
              </div>
              <p className="mt-0.5 text-[12px] text-slate-500">
                Mode Pipeline: <span className="font-semibold text-slate-700">{dataQuality.pipelineMode}</span>
                {dataQuality.lastOrderAt && (
                  <> • Transaksi terakhir: {formatDateTime(dataQuality.lastOrderAt)}</>
                )}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {dqChecks.map((chk) => {
              const badge =
                chk.status === 'pass'
                  ? 'bg-emerald-50 text-emerald-700'
                  : chk.status === 'warn'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-rose-50 text-rose-700';
              const badgeLabel =
                chk.status === 'pass' ? 'PASS' : chk.status === 'warn' ? 'PERHATIAN' : 'GAGAL';
              return (
                <div
                  key={chk.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {chk.dimension}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${badge}`}>
                      {badgeLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] font-bold text-slate-900">{chk.label}</p>
                  <p className="mt-1 text-[12.5px] font-semibold text-blue-700 tabular-nums">
                    {chk.metric}
                  </p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">{chk.note}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
