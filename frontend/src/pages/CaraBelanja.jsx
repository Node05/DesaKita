import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';
import { getAuthToken } from '../services/api';

const STEPS = [
  {
    id: 'daftar',
    title: 'Bagaimana cara daftar atau masuk ke DesaKita?',
    short: 'Daftar & masuk akun',
    text: 'Buat akun melalui halaman Daftar dengan nama lengkap, email aktif, dan kata sandi. Setelah masuk, Anda juga bisa memperbarui kata sandi dan preferensi notifikasi kapan saja melalui menu Pengaturan.',
    link: {
      label: 'Buka halaman daftar',
      to: '/register',
      loggedInTo: '/pengaturanumum',
      loggedInLabel: 'Buka pengaturan akun',
    },
  },
  {
    id: 'pilih-produk',
    title: 'Bagaimana cara mencari produk dan toko UMKM?',
    short: 'Cari produk & toko',
    text: 'Gunakan kolom pencarian di bagian atas dari halaman mana saja, pilih kategori komoditas di Beranda, atau jelajahi daftar Toko UMKM. Setiap toko dilengkapi informasi lokasi yang dapat dibuka langsung di Google Maps.',
    link: {
      label: 'Lihat daftar toko',
      to: '/toko',
      loggedInTo: '/beranda',
      loggedInLabel: 'Jelajahi produk',
    },
  },
  {
    id: 'chat-penjual',
    title: 'Bagaimana cara chat langsung dengan penjual sebelum membeli?',
    short: 'Chat langsung penjual',
    text: 'Tekan tombol Chat Penjual di halaman detail produk atau halaman toko. Percakapan langsung terhubung secara real-time lengkap dengan kartu produk, fitur kirim foto, indikator mengetik, dan status dibaca. Anda juga dapat membuka jendela chat kapan saja melalui ikon chat di pojok kanan bawah.',
    link: {
      label: 'Lihat daftar toko',
      to: '/toko',
      loggedInTo: '/chat',
      loggedInLabel: 'Buka Chat DesaKita',
    },
  },
  {
    id: 'keranjang',
    title: 'Bagaimana cara mengatur barang di keranjang?',
    short: 'Kelola keranjang belanja',
    text: 'Tekan tombol Tambah ke Keranjang pada produk yang diinginkan. Di halaman Keranjang, barang dikelompokkan per toko UMKM sehingga Anda bisa mengatur jumlah, menghapus item dengan konfirmasi aman, dan mencentang produk yang ingin dibayar.',
    link: {
      label: 'Buka keranjang',
      to: '/keranjang',
      loggedInTo: '/keranjang',
      loggedInLabel: 'Buka keranjang',
    },
  },
  {
    id: 'alamat-kurir',
    title: 'Bagaimana cara mengisi alamat, memilih kurir, dan memakai voucher?',
    short: 'Alamat, kurir & voucher',
    text: 'Di halaman Pembayaran, periksa nama penerima dan alamat lengkap lalu pilih layanan pengiriman: Kurir Desa / Reguler (Rp 15.000) atau Pengiriman Cepat / Kargo (Rp 30.000). Jika memiliki kode voucher seperti DESEMBERCERIA atau DESAKITA, masukkan sebelum menekan Bayar Sekarang.',
    link: {
      label: 'Ke halaman pembayaran',
      to: '/pembayaran',
      loggedInTo: '/pembayaran',
      loggedInLabel: 'Ke halaman pembayaran',
    },
  },
  {
    id: 'bayar-qris',
    title: 'Bagaimana cara membayar lewat QRIS otomatis DesaKita?',
    short: 'Bayar lewat QRIS otomatis',
    text: 'Setelah menekan Bayar Sekarang, Anda akan diarahkan ke halaman checkout QRIS resmi DesaKita yang terhubung langsung dengan Midtrans. Pindai kode QRIS menggunakan DANA, OVO, ShopeePay, atau aplikasi m-banking apa saja (tersedia juga tombol Unduh QR). Status pembayaran dicek otomatis setiap beberapa detik dan langsung berubah menjadi Lunas tanpa perlu unggah bukti transfer — atau tekan Konfirmasi Pembayaran untuk pengecekan instan.',
    link: {
      label: 'Pelajari transaksi escrow',
      to: '/transaksi-escrow',
      loggedInTo: '/pesanan',
      loggedInLabel: 'Lihat pesanan saya',
    },
  },
  {
    id: 'pantau-pesanan',
    title: 'Bagaimana cara memantau atau membatalkan pesanan?',
    short: 'Pantau & batalkan pesanan',
    text: 'Pantau status pesanan (Belum Dibayar, Lunas, hingga Dibatalkan) di menu Pesanan. Dana transaksi yang sudah Lunas ditahan aman di Rekening Bersama (Escrow) DesaKita sampai pesanan diterima. Jika pesanan masih Belum Dibayar, Anda dapat membatalkannya sendiri dengan memilih alasan pembatalan.',
    link: {
      label: 'Lihat pesanan saya',
      to: '/pesanan',
      loggedInTo: '/pesanan',
      loggedInLabel: 'Lihat pesanan saya',
    },
  },
];

export default function CaraBelanja() {
  const isLoggedIn = Boolean(getAuthToken());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredSteps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STEPS;
    return STEPS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.short.toLowerCase().includes(q) ||
        s.text.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleJump = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <CareLayout
      title="Cara Belanja"
      subtitle="Panduan lengkap mencari produk UMKM, chat penjual, hingga pembayaran QRIS otomatis"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Ringkasan Alur — Quick Jump Index */}
      {!searchQuery && (
        <section className="pb-8">
          <h2 className="text-[13px] font-medium text-slate-400">
            Daftar isi panduan
          </h2>
          <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {STEPS.map((step, index) => (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => handleJump(step.id)}
                  className="w-full flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-left text-[13.5px] text-slate-700 hover:border-[#0046B8]/40 hover:bg-[#EEF3FC]/50 hover:text-[#082567] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0046B8]/30"
                >
                  <span className="text-[12px] font-medium text-[#0046B8] tabular-nums shrink-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate font-medium">{step.short}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Panduan Lengkap — Selalu Terbuka */}
      {filteredSteps.length === 0 ? (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-6 py-8 text-center">
          <p className="text-[14.5px] font-medium text-slate-700">
            Tidak ditemukan topik yang cocok dengan &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-2 cursor-pointer text-[14px] font-medium text-[#0046B8] hover:underline"
          >
            Tampilkan semua panduan
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
          {filteredSteps.map((step, index) => {
            const to = isLoggedIn ? step.link.loggedInTo : step.link.to;
            const label = isLoggedIn ? step.link.loggedInLabel : step.link.label;
            const stepNum = String(
              STEPS.findIndex((s) => s.id === step.id) + 1 || index + 1
            ).padStart(2, '0');

            return (
              <article
                key={step.id}
                id={step.id}
                className="py-7 scroll-mt-24"
              >
                <div className="flex items-baseline gap-3.5">
                  <span className="text-[12px] font-semibold text-[#0046B8] tabular-nums shrink-0">
                    {stepNum}
                  </span>
                  <div className="min-w-0 max-w-[66ch]">
                    <h3 className="text-[16px] font-semibold text-[#082567] tracking-[-0.01em] leading-[1.4]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] text-slate-600 leading-[1.8] text-justify">
                      {step.text}
                    </p>
                    <Link
                      to={to}
                      className="mt-3.5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#0046B8] hover:underline"
                    >
                      <span>{label}</span>
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </CareLayout>
  );
}
