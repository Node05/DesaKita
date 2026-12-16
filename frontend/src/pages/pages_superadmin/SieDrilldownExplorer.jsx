import React, { useCallback, useEffect, useState } from 'react';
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
import { Link } from 'react-router-dom';
import { getAdminSieHierarchy } from '../../services/api';
import {
  formatCompactRupiah,
  formatDateTime,
  formatNumber,
  formatRupiah,
} from './sieUtils';

const BAR_COLORS = [
  '#082567',
  '#0046B8',
  '#1D4ED8',
  '#2563EB',
  '#3B82F6',
  '#60A5FA',
  '#93C5FD',
  '#BFDBFE',
];

const DIMENSIONS = [
  {
    id: 'product',
    label: 'Hierarki Produk',
    levels: ['Kategori', 'Produk', 'Detail Transaksi'],
    description: 'Telusuri GMV dari tingkat kategori, turun ke produk, hingga transaksi sumber.',
  },
  {
    id: 'geography',
    label: 'Hierarki Geografis',
    levels: ['Kecamatan', 'Desa', 'UMKM', 'Detail Transaksi'],
    description: 'Telusuri sebaran transaksi dari kecamatan, desa, mitra UMKM, hingga transaksi sumber.',
  },
];

function createRootTrail(dimension) {
  return [
    {
      level: 1,
      label: dimension === 'product' ? 'Semua Kategori' : 'Semua Kecamatan',
      params: {},
      parentGmv: null,
    },
  ];
}

export default function SieDrilldownExplorer({ appliedFilter }) {
  const [dimension, setDimension] = useState('product');
  const [trail, setTrail] = useState(() => createRootTrail('product'));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const currentNode = trail[trail.length - 1];
  const dimMeta = DIMENSIONS.find((d) => d.id === dimension) || DIMENSIONS[0];

  const loadLevel = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminSieHierarchy({
        ...appliedFilter,
        dimension,
        level: currentNode.level,
        ...currentNode.params,
      });
      setResult(res);
    } catch (err) {
      setError(err.message || 'Gagal memuat data hierarki drill-down.');
    } finally {
      setLoading(false);
    }
  }, [appliedFilter, dimension, currentNode]);

  useEffect(() => {
    loadLevel();
  }, [loadLevel]);

  const handleSwitchDimension = (nextDim) => {
    if (nextDim === dimension) return;
    setDimension(nextDim);
    setTrail(createRootTrail(nextDim));
  };

  const handleDrillDown = (row) => {
    if (!result?.canDrillDown) return;

    if (dimension === 'product') {
      if (currentNode.level === 1) {
        setTrail((prev) => [
          ...prev,
          {
            level: 2,
            label: row.label,
            params: { categoryId: row.id },
            parentGmv: Number(row.gmv || 0),
          },
        ]);
      } else if (currentNode.level === 2) {
        setTrail((prev) => [
          ...prev,
          {
            level: 3,
            label: row.label,
            params: { ...currentNode.params, productId: row.id },
            parentGmv: Number(row.gmv || 0),
          },
        ]);
      }
      return;
    }

    if (dimension === 'geography') {
      if (currentNode.level === 1) {
        setTrail((prev) => [
          ...prev,
          {
            level: 2,
            label: `Kec. ${row.label}`,
            params: { district: row.id },
            parentGmv: Number(row.gmv || 0),
          },
        ]);
      } else if (currentNode.level === 2) {
        setTrail((prev) => [
          ...prev,
          {
            level: 3,
            label: `Desa ${row.label}`,
            params: { ...currentNode.params, village: row.id },
            parentGmv: Number(row.gmv || 0),
          },
        ]);
      } else if (currentNode.level === 3) {
        setTrail((prev) => [
          ...prev,
          {
            level: 4,
            label: row.label,
            params: { ...currentNode.params, umkmId: row.id },
            parentGmv: Number(row.gmv || 0),
          },
        ]);
      }
    }
  };

  const handleRollUp = () => {
    if (trail.length <= 1) return;
    setTrail((prev) => prev.slice(0, -1));
  };

  const handleJumpTrail = (index) => {
    if (index >= trail.length - 1) return;
    setTrail((prev) => prev.slice(0, index + 1));
  };

  const rows = Array.isArray(result?.rows) ? result.rows : [];
  const totalGmv = Number(result?.summary?.totalGmv || 0);
  const isLeaf = result ? !result.canDrillDown : false;
  const chartData = !isLeaf ? rows.slice(0, 8) : [];

  const reconciled =
    currentNode.parentGmv === null
      ? null
      : Math.abs(Math.round(totalGmv - currentNode.parentGmv)) <= 1;

  return (
    <div className="space-y-5">
      {/* Header & Dimension Switcher */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold text-slate-900">
                Eksplorasi Drill-Down &amp; Roll-Up Bertingkat
              </h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                {dimMeta.levels.length} Level Hierarki
              </span>
            </div>
            <p className="mt-1 text-[12px] text-slate-500">{dimMeta.description}</p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {DIMENSIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSwitchDimension(d.id)}
                className={`cursor-pointer rounded-md px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                  dimension === d.id
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hierarchy Stepper */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5 text-[12px]">
          <span className="text-slate-400 font-medium">Alur Hierarki:</span>
          {dimMeta.levels.map((lvlLabel, idx) => {
            const stepNum = idx + 1;
            const isCurrent = currentNode.level === stepNum;
            const isPassed = currentNode.level > stepNum;
            return (
              <React.Fragment key={lvlLabel}>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
                    isCurrent
                      ? 'bg-blue-600 text-white'
                      : isPassed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <span>L{stepNum}</span>
                  <span>{lvlLabel}</span>
                </span>
                {idx < dimMeta.levels.length - 1 && (
                  <span className="text-slate-300">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Breadcrumb Navigation + Roll-Up + Reconciliation Summary */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
          {trail.length > 1 && (
            <button
              type="button"
              onClick={handleRollUp}
              className="mr-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              ↑ Drill-Up
            </button>
          )}
          {trail.map((node, idx) => {
            const isLast = idx === trail.length - 1;
            return (
              <React.Fragment key={`${node.level}-${node.label}`}>
                <button
                  type="button"
                  disabled={isLast}
                  onClick={() => handleJumpTrail(idx)}
                  className={`rounded px-1.5 py-0.5 transition-colors ${
                    isLast
                      ? 'font-bold text-slate-900'
                      : 'cursor-pointer font-medium text-blue-600 hover:bg-blue-50 hover:underline'
                  }`}
                >
                  {node.label}
                </button>
                {!isLast && <span className="text-slate-300">/</span>}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[12px]">
          <div className="rounded-md bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 tabular-nums">
            Total GMV: <span className="text-slate-900">{formatRupiah(totalGmv)}</span>
          </div>
          {reconciled !== null && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                reconciled
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {reconciled ? '✓ Rekonsiliasi Cocok' : '⚠ Periksa Selisih'}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Main Content: Chart + Interactive Table */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {!isLeaf && (
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] xl:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">
                  Visualisasi {result?.levelName || dimMeta.levels[currentNode.level - 1]}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Klik batang grafik atau baris tabel untuk drill-down ke{' '}
                  <span className="font-semibold text-blue-600">
                    {result?.nextLevelName || 'level berikutnya'}
                  </span>
                </p>
              </div>
            </div>

            <div className="h-[290px] w-full">
              {loading ? (
                <div className="flex h-full items-center justify-center text-[13px] text-slate-400">
                  Memuat grafik hierarki...
                </div>
              ) : chartData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-[13px] text-slate-400">
                  Tidak ada data pada level ini.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                  >
                    <CartesianGrid stroke="#F1F5F9" horizontal={false} />
                    <XAxis
                      type="number"
                      tickFormatter={(v) => formatCompactRupiah(v)}
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={118}
                      tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#F8FAFC' }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const item = payload[0].payload;
                        return (
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] shadow-lg">
                            <p className="font-bold text-slate-900">{item.label}</p>
                            <p className="mt-0.5 text-slate-600">
                              GMV: <strong className="text-slate-900">{formatRupiah(item.gmv)}</strong>
                            </p>
                            <p className="text-slate-500">
                              {formatNumber(item.paid_orders)} pesanan • {item.share_pct}% pangsa
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Bar
                      dataKey="gmv"
                      radius={[0, 6, 6, 0]}
                      barSize={20}
                      className="cursor-pointer"
                      onClick={(barData) => {
                        if (barData) handleDrillDown(barData);
                      }}
                    >
                      {chartData.map((entry, idx) => (
                        <Cell
                          key={entry.id || entry.label || idx}
                          fill={BAR_COLORS[idx % BAR_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}

        {/* Interactive Drill-Down Table */}
        <div
          className={`rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden ${
            isLeaf ? 'xl:col-span-12' : 'xl:col-span-7'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div>
              <h3 className="text-[14px] font-bold text-slate-900">
                {result?.levelName || 'Rincian Hierarki'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {loading
                  ? 'Mengambil data dari PostgreSQL...'
                  : `${formatNumber(rows.length)} baris ditemukan • Granularitas Level ${currentNode.level}`}
              </p>
            </div>
            {trail.length > 1 && (
              <button
                type="button"
                onClick={() => setTrail(createRootTrail(dimension))}
                className="cursor-pointer text-[12px] font-semibold text-slate-500 hover:text-blue-600"
              >
                Reset ke Level 1
              </button>
            )}
          </div>

          {loading ? (
            <div className="px-5 py-12 text-center text-[13px] text-slate-400">
              Memuat rincian level {currentNode.level}...
            </div>
          ) : rows.length === 0 ? (
            <div className="px-5 py-12 text-center text-[13px] text-slate-400">
              Belum ada transaksi lunas pada cabang hierarki dan periode ini.
            </div>
          ) : isLeaf ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Kode Pesanan</th>
                    <th className="px-4 py-3">Pembeli</th>
                    <th className="px-4 py-3">Produk</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3">Waktu</th>
                    <th className="px-5 py-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-slate-800">{r.order_code}</td>
                      <td className="px-4 py-3 text-slate-600">{r.recipient_name}</td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="font-medium">{r.product_name}</span>
                        {r.umkm_name && (
                          <span className="block text-[11px] text-slate-400">{r.umkm_name}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                        {formatNumber(r.quantity)}
                      </td>
                      <td className="px-4 py-3 text-slate-500 tabular-nums">
                        {formatDateTime(r.created_at)}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-slate-900 tabular-nums">
                        {formatRupiah(r.gmv)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Nama Entitas</th>
                    <th className="px-4 py-3 text-right">Pesanan</th>
                    <th className="px-4 py-3 text-right">Unit</th>
                    <th className="px-4 py-3 text-right">GMV</th>
                    <th className="px-4 py-3 text-right">Pangsa</th>
                    <th className="px-5 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr
                      key={row.id || row.label}
                      onClick={() => handleDrillDown(row)}
                      className="cursor-pointer transition-colors hover:bg-blue-50/40"
                    >
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{row.label}</p>
                        <p className="text-[11px] text-slate-400">
                          {dimension === 'product' && currentNode.level === 1
                            ? `${formatNumber(row.product_count)} produk terdaftar`
                            : dimension === 'product' && currentNode.level === 2
                            ? `${row.umkm_name || 'UMKM'} • Stok ${formatNumber(row.stock)}`
                            : dimension === 'geography' && currentNode.level === 1
                            ? `${formatNumber(row.village_count)} desa • ${formatNumber(row.umkm_count)} UMKM`
                            : dimension === 'geography' && currentNode.level === 2
                            ? `${formatNumber(row.umkm_count)} UMKM terdaftar`
                            : `${formatNumber(row.product_count)} produk • Status: ${row.status}`}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                        {formatNumber(row.paid_orders)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                        {formatNumber(row.units_sold)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                        {formatRupiah(row.gmv)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                        {row.share_pct}%
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {row.slug && dimension === 'geography' && currentNode.level === 3 && (
                            <Link
                              to={`/toko/${row.slug}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-[11px] font-semibold text-slate-400 hover:text-slate-700"
                            >
                              Toko
                            </Link>
                          )}
                          <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                            Drill-Down ›
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
