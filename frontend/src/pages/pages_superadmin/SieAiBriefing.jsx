import React from 'react';
import { formatDateTime, formatRupiah } from './sieUtils';

const PRIORITY_STYLES = {
  Tinggi: {
    dot: 'bg-rose-500',
    badge: 'border-rose-200/80 bg-rose-50 text-rose-700',
  },
  Sedang: {
    dot: 'bg-amber-500',
    badge: 'border-amber-200/80 bg-amber-50 text-amber-700',
  },
};

export default function SieAiBriefing({
  sieData,
  aiBriefing,
  aiLoading,
  aiError,
  onRefreshAiBriefing,
  onOpenDrilldown,
}) {
  const ov = sieData?.executiveOverview;
  const umkm = sieData?.umkmIntelligence;

  const isLocalFallback = aiBriefing?.source === 'fallback';
  const engineLabel = isLocalFallback
    ? 'Deka AI · Mode Lokal'
    : 'Deka AI · DesaKita';

  return (
    <div className="space-y-6">
      {/* Editorial Dark-Navy Deka AI Header */}
      <div className="relative overflow-hidden rounded-2xl bg-[#082567] px-6 py-6 text-white shadow-[0_8px_28px_-12px_rgba(8,37,103,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#0046B8]/40 blur-3xl"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-blue-100">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLocalFallback ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
              <span>{engineLabel}</span>
            </div>
            <h2 className="mt-3 text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-white">
              Executive Intelligence Briefing
            </h2>
            <p className="mt-1 text-[12.5px] text-blue-100/75 tabular-nums">
              {aiBriefing?.generatedAt
                ? `Disusun otomatis ${formatDateTime(aiBriefing.generatedAt)}${
                    aiBriefing.cached ? ' · Tersimpan di cache' : ''
                  }`
                : 'Menganalisis metrik agregat transaksi, UMKM, dan operasional DesaKita.'}
            </p>
          </div>

          <button
            type="button"
            disabled={aiLoading}
            onClick={onRefreshAiBriefing}
            className="inline-flex items-center gap-2 cursor-pointer rounded-xl bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#082567] shadow-xs transition hover:bg-blue-50 disabled:opacity-50"
          >
            <svg
              className={`w-3.5 h-3.5 ${aiLoading ? 'animate-spin' : ''}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
              />
            </svg>
            <span>{aiLoading ? 'Menganalisis...' : 'Perbarui Analisis'}</span>
          </button>
        </div>
      </div>

      {/* Compact Context KPI Strip */}
      {ov && (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {[
            { label: 'GMV Lunas', value: formatRupiah(ov.totalGmv) },
            { label: 'Transaksi Lunas', value: String(ov.paidOrdersCount) },
            {
              label: 'Average Order Value',
              value: ov.paidOrdersCount > 0 ? formatRupiah(ov.aov) : '-',
            },
            {
              label: 'Indeks Gini UMKM',
              value: umkm?.equityAnalysis?.giniIndex ?? 'N/A',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                {stat.label}
              </p>
              <p className="mt-1.5 text-[18px] font-bold tracking-tight text-slate-900 tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Main Executive Memo + 3 Strategic Priorities */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        {aiLoading && !aiBriefing ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-3.5 w-40 rounded bg-slate-100" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="h-32 rounded-xl bg-slate-100" />
              <div className="h-32 rounded-xl bg-slate-100" />
              <div className="h-32 rounded-xl bg-slate-100" />
            </div>
          </div>
        ) : aiError ? (
          <div className="flex items-center justify-between gap-3 py-4 text-[13px] text-rose-600">
            <span>{aiError}</span>
            <button
              type="button"
              onClick={onRefreshAiBriefing}
              className="cursor-pointer font-semibold underline"
            >
              Coba Lagi
            </button>
          </div>
        ) : aiBriefing ? (
          <div className={aiLoading ? 'opacity-60 transition-opacity' : ''}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Ringkasan Kondisi Bisnis
              </p>
              <span className="text-[11px] font-medium text-slate-400">
                {engineLabel}
              </span>
            </div>

            <div className="mt-3 border-l-2 border-[#0046B8] pl-4">
              <p className="text-[15px] leading-[1.8] text-slate-700 max-w-4xl">
                {aiBriefing.summary}
              </p>
            </div>

            {Array.isArray(aiBriefing.priorities) && aiBriefing.priorities.length > 0 && (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                    3 Rekomendasi Prioritas
                  </p>
                  <span className="text-[11px] text-slate-400">
                    Diurutkan berdasarkan dampak
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {aiBriefing.priorities.map((item, idx) => {
                    const style =
                      PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Sedang;
                    return (
                      <div
                        key={`${item.title}-${idx}`}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-5 transition hover:border-slate-300 hover:bg-white"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                              {item.priority}
                            </span>
                            <span className="text-[12px] font-bold text-slate-300 tabular-nums">
                              0{idx + 1}
                            </span>
                          </div>
                          <h3 className="mt-3.5 text-[14.5px] font-bold text-slate-900 leading-snug">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-[12.5px] leading-relaxed text-slate-500">
                            {item.action}
                          </p>
                        </div>

                        {item.metricRef && (
                          <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between">
                            <span className="text-[10.5px] uppercase tracking-wider text-slate-400 font-medium">
                              Rujukan
                            </span>
                            <span className="truncate text-[11.5px] font-semibold text-[#082567] tabular-nums">
                              {item.metricRef}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {isLocalFallback && (
              <p className="mt-5 text-[11.5px] text-slate-400">
                Menjalankan mesin analitik lokal Deka AI untuk memastikan ketersediaan briefing.
              </p>
            )}
          </div>
        ) : null}
      </div>

      {/* Source Indicators + Drilldown */}
      {Array.isArray(sieData?.executiveInsights) &&
        sieData.executiveInsights.length > 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-[14px] font-bold text-slate-900">
                  Indikator Data Sumber
                </h2>
                <p className="text-[12px] text-slate-400 mt-0.5">
                  Klik untuk menelusuri data transaksi di balik setiap temuan.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 tabular-nums">
                {sieData.executiveInsights.length} indikator
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {sieData.executiveInsights.map((ins) => (
                <div
                  key={ins.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50/80"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-semibold text-slate-800">
                      {ins.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-slate-500">
                      {ins.recommendation}
                    </p>
                  </div>
                  {ins.drilldown && (
                    <button
                      type="button"
                      onClick={() => onOpenDrilldown(ins.drilldown)}
                      className="cursor-pointer shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-[#082567] transition hover:border-[#0046B8] hover:text-[#0046B8]"
                    >
                      Lihat data &rarr;
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}
