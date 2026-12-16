import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import countrySideIllustration from '../../assets/icons/Country side.png';
import {
  getCurrentUser,
  getMyReviews,
  getMyUmkm,
  getOrders,
  getStoredUser,
  getUmkm,
  saveAuthSession,
} from '../../services/api';

const FAVORITE_STORES_KEY = 'desakita_favorite_stores';

const STATUS_BADGE = {
  paid: { label: 'Lunas', style: 'bg-emerald-50 text-emerald-700 border-emerald-200/70' },
  pending: { label: 'Belum Dibayar', style: 'bg-amber-50 text-amber-700 border-amber-200/70' },
  verifying: { label: 'Diproses', style: 'bg-blue-50 text-[#0046B8] border-blue-200/70' },
  failed: { label: 'Dibatalkan', style: 'bg-rose-50 text-rose-600 border-rose-200/70' },
  expired: { label: 'Kedaluwarsa', style: 'bg-slate-100 text-slate-500 border-slate-200' },
};

const ROLE_LABELS = {
  pembeli: 'Pembeli',
  penjual: 'Mitra UMKM',
  admin: 'Administrator',
};

function formatRupiah(amount) {
  return `Rp ${Math.round(Number(amount) || 0).toLocaleString('id-ID')}`;
}

function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function loadSavedStoreIds() {
  try {
    const raw = localStorage.getItem(FAVORITE_STORES_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function StatIcon({ type }) {
  const base = 'h-4 w-4';
  switch (type) {
    case 'lunas':
      return (
        <svg className={base} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      );
    case 'pending':
      return (
        <svg className={base} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      );
    case 'ulasan':
      return (
        <svg className={base} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
        </svg>
      );
    case 'kontribusi':
    default:
      return (
        <svg className={base} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      );
  }
}

export default function Profil() {
  const [user, setUser] = useState(() => getStoredUser());
  const [myStore, setMyStore] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [stores, setStores] = useState([]);
  const [savedStoreIds, setSavedStoreIds] = useState(() => loadSavedStoreIds());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.allSettled([
      getCurrentUser(),
      getMyUmkm(),
      getOrders(),
      getMyReviews(),
      getUmkm(),
    ]).then(([meRes, myUmkmRes, ordersRes, reviewsRes, umkmRes]) => {
      if (!active) return;

      if (meRes.status === 'fulfilled' && meRes.value?.user) {
        setUser(meRes.value.user);
        saveAuthSession({ user: meRes.value.user });
      }
      if (myUmkmRes.status === 'fulfilled') {
        setMyStore(myUmkmRes.value?.store || null);
      }
      if (ordersRes.status === 'fulfilled') {
        const list = ordersRes.value?.orders || ordersRes.value || [];
        setOrders(Array.isArray(list) ? list : []);
      }
      if (reviewsRes.status === 'fulfilled') {
        setReviews(reviewsRes.value?.reviews || []);
      }
      if (umkmRes.status === 'fulfilled') {
        const list = umkmRes.value?.data || umkmRes.value?.umkm || umkmRes.value || [];
        setStores(Array.isArray(list) ? list : []);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const toggleStoreSaved = (storeId) => {
    setSavedStoreIds((prev) => {
      const exists = prev.includes(storeId);
      const next = exists ? prev.filter((id) => id !== storeId) : [...prev, storeId];
      localStorage.setItem(FAVORITE_STORES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.payment_status === 'paid');
    const pendingOrders = orders.filter((o) => o.payment_status === 'pending');
    const totalContribution = paidOrders.reduce(
      (sum, o) => sum + (Number(o.total_amount) || 0),
      0
    );

    return [
      {
        id: 'lunas',
        value: String(paidOrders.length),
        label: 'Pesanan Lunas',
        iconBg: 'bg-[#EEF3FC] text-[#0046B8]',
      },
      {
        id: 'pending',
        value: String(pendingOrders.length),
        label: 'Belum Dibayar',
        iconBg: 'bg-amber-50 text-amber-600',
      },
      {
        id: 'ulasan',
        value: String(reviews.length),
        label: 'Ulasan Ditulis',
        iconBg: 'bg-slate-100 text-slate-600',
      },
      {
        id: 'kontribusi',
        value: formatRupiah(totalContribution),
        label: 'Kontribusi UMKM',
        iconBg: 'bg-emerald-50 text-emerald-600',
        isMoney: true,
      },
    ];
  }, [orders, reviews]);

  const recentOrders = useMemo(() => orders.slice(0, 4), [orders]);

  const displayedStores = useMemo(() => {
    const sorted = [...stores].sort((a, b) => {
      const aSaved = savedStoreIds.includes(a.id) ? 1 : 0;
      const bSaved = savedStoreIds.includes(b.id) ? 1 : 0;
      return bSaved - aSaved;
    });
    return sorted.slice(0, 4);
  }, [stores, savedStoreIds]);

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 font-primary text-slate-700 pb-8">
        {/* HERO PROFIL CARD */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-[0_2px_14px_-4px_rgba(8,37,103,0.06)]">
          {/* Country Side Illustration */}
          <img
            src={countrySideIllustration}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none hidden md:block absolute right-3 bottom-0 h-[190px] lg:h-[210px] w-auto object-contain opacity-95"
          />

          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Avatar + Edit Shortcut */}
            <div className="relative shrink-0 self-start">
              <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#0046B8] to-[#082567] text-2xl sm:text-[28px] font-bold tracking-tight text-white shadow-[0_10px_24px_-8px_rgba(0,70,184,0.5)] ring-4 ring-[#EEF3FC]">
                {initials}
              </div>
              <Link
                to="/pengaturanumum"
                title="Ubah Profil"
                aria-label="Ubah Profil"
                className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#082567] shadow-sm transition hover:border-[#0046B8] hover:text-[#0046B8]"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Z" />
                </svg>
              </Link>
            </div>

            {/* Identity & Actions */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl sm:text-[26px] font-bold tracking-[-0.02em] text-[#082567]">
                  {user?.name || 'Pengguna DesaKita'}
                </h1>
                <span
                  title="Akun Terverifikasi"
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0046B8] text-white"
                >
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </span>
              </div>

              <p className="mt-1 truncate text-[13.5px] text-slate-500">
                {user?.email || '-'} &middot;{' '}
                <span className="font-semibold text-slate-700">
                  {ROLE_LABELS[user?.role] || 'Pembeli'}
                </span>
              </p>

              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] text-slate-400">
                <svg className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2.5" />
                  <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" />
                </svg>
                <span>Bergabung sejak {formatDate(user?.created_at)}</span>
              </p>

              {/* CTA Buttons */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {user?.role === 'admin' ? (
                  <Link
                    to="/dashboard_admin"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0046B8] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_12px_-4px_rgba(0,70,184,0.45)] transition hover:bg-[#082567]"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="3" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="14" width="7" height="7" rx="1.5" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    </svg>
                    <span>Dashboard Admin</span>
                  </Link>
                ) : myStore ? (
                  <Link
                    to="/dashboard_umkm"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0046B8] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_12px_-4px_rgba(0,70,184,0.45)] transition hover:bg-[#082567]"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1.5-5h15L21 9M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9M9 20v-6h6v6" />
                    </svg>
                    <span>Toko Saya</span>
                  </Link>
                ) : (
                  <Link
                    to="/buka-toko"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0046B8] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_12px_-4px_rgba(0,70,184,0.45)] transition hover:bg-[#082567]"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1.5-5h15L21 9M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9M9 20v-6h6v6" />
                    </svg>
                    <span>Buka Toko</span>
                  </Link>
                )}

                <Link
                  to="/pengaturanumum"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="3" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                  </svg>
                  <span>Kelola Profil</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4 KARTU STATISTIK RINGKAS */}
        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition hover:border-slate-300/90"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${stat.iconBg}`}>
                  <StatIcon type={stat.id} />
                </span>
              </div>
              <p className="mt-3.5 text-[12.5px] font-medium text-slate-400">
                {stat.label}
              </p>
              <p
                className={`mt-1 font-bold tracking-tight text-[#082567] tabular-nums ${
                  stat.isMoney ? 'text-[19px] leading-7' : 'text-[26px] leading-8'
                }`}
              >
                {loading ? '...' : stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* DUA KOLOM: PESANAN TERKINI (7) & TOKO UMKM DESA (5) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* KOLOM KIRI: PESANAN TERKINI */}
          <section className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-bold tracking-tight text-[#082567]">
                  Pesanan Terkini
                </h2>
                <p className="text-[12.5px] text-slate-400">
                  Riwayat transaksi terbaru Anda di DesaKita
                </p>
              </div>
              <Link
                to="/pesanan"
                className="text-[12.5px] font-semibold text-[#0046B8] hover:text-[#082567] hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
                <div className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="rounded-3xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF3FC] text-[#0046B8]">
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h3m4.5-11.25H6.75A2.25 2.25 0 0 0 4.5 7.5v11.25A2.25 2.25 0 0 0 6.75 21h10.5a2.25 2.25 0 0 0 2.25-2.25V7.5a2.25 2.25 0 0 0-2.25-2.25Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 3.75h6A1.5 1.5 0 0 1 16.5 5.25v1.5h-9v-1.5A1.5 1.5 0 0 1 9 3.75Z" />
                  </svg>
                </div>
                <p className="mt-4 text-[16px] font-bold text-[#082567]">
                  Belum ada pesanan
                </p>
                <p className="mt-1.5 mx-auto max-w-xs text-[13px] leading-relaxed text-slate-400">
                  Mulai belanja hasil panen dan produk unggulan UMKM desa untuk mendukung ekonomi lokal.
                </p>
                <Link
                  to="/beranda"
                  className="mt-5 inline-flex items-center justify-center rounded-full bg-[#0046B8] px-6 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(0,70,184,0.5)] transition hover:bg-[#082567]"
                >
                  Jelajahi Produk
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                {recentOrders.map((order) => {
                  const statusMeta = STATUS_BADGE[order.payment_status] || {
                    label: order.payment_status,
                    style: 'bg-slate-100 text-slate-500 border-slate-200',
                  };
                  const firstItem = order.items?.[0];
                  const extraCount = Math.max(0, (order.items?.length || 0) - 1);

                  return (
                    <article
                      key={order.order_code}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition hover:border-slate-300"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-[12.5px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-[#082567]">
                            {firstItem?.umkm_name || 'Mitra DesaKita'}
                          </span>
                          <span className="text-slate-300">&bull;</span>
                          <span className="font-medium text-slate-400 tabular-nums">
                            {order.order_code}
                          </span>
                        </div>

                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.style}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-[14px] font-semibold text-slate-800">
                            {firstItem?.product_name || 'Pesanan DesaKita'}
                            {extraCount > 0 ? ` (+${extraCount} produk lainnya)` : ''}
                          </h3>
                          <p className="mt-0.5 text-[12px] text-slate-400">
                            {formatDate(order.created_at)} &middot; {order.shipping_method}
                          </p>
                        </div>
                        <p className="shrink-0 text-[14.5px] font-bold text-[#082567] tabular-nums">
                          {formatRupiah(order.total_amount)}
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                        <Link
                          to="/pesanan"
                          className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Lihat Detail
                        </Link>
                        {order.payment_status === 'pending' && (
                          <Link
                            to={`/bayar/${encodeURIComponent(order.order_code)}`}
                            className="rounded-xl bg-[#0046B8] px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#082567]"
                          >
                            Bayar Sekarang
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* KOLOM KANAN: TOKO UMKM DESA */}
          <section className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-bold tracking-tight text-[#082567]">
                  Toko UMKM Desa
                </h2>
                <p className="text-[12.5px] text-slate-400">
                  Mitra usaha desa aktif di DesaKita
                </p>
              </div>
              <Link
                to="/toko"
                className="text-[12.5px] font-semibold text-[#0046B8] hover:text-[#082567] hover:underline"
              >
                Semua ({stores.length})
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
                <div className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
              </div>
            ) : displayedStores.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center text-[13px] text-slate-400">
                Belum ada data toko UMKM.
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                {displayedStores.map((store) => {
                  const isSaved = savedStoreIds.includes(store.id);
                  const storeImg = store.logo_url || store.image || store.banner_url || '';
                  const storeInitial = (store.name || 'T').slice(0, 2).toUpperCase();

                  return (
                    <div
                      key={store.id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition hover:border-slate-300"
                    >
                      <div className="flex items-center gap-3.5">
                        {storeImg ? (
                          <img
                            src={storeImg}
                            alt={store.name}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover border border-slate-100 bg-slate-50"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FC] text-[15px] font-bold text-[#0046B8]">
                            {storeInitial}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-[14.5px] font-bold text-[#082567]">
                            {store.name}
                          </h3>
                          <p className="mt-0.5 truncate text-[12px] text-slate-400">
                            {store.village || store.address || 'DesaKita'}
                            {store.district ? `, ${store.district}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2">
                        <Link
                          to={`/toko/${store.slug}`}
                          className="flex-1 rounded-xl border border-[#0046B8]/30 bg-white py-2 text-center text-[12.5px] font-semibold text-[#0046B8] transition hover:bg-[#EEF3FC]"
                        >
                          Kunjungi Toko
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleStoreSaved(store.id)}
                          className={`rounded-xl border px-3.5 py-2 text-[12.5px] font-semibold transition cursor-pointer ${
                            isSaved
                              ? 'border-[#0046B8]/30 bg-[#EEF3FC] text-[#082567]'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                          }`}
                        >
                          {isSaved ? 'Tersimpan' : 'Simpan'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </UserLayout>
  );
}
