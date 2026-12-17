import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const FLOW = [
  {
    title: 'Bayar lewat QRIS Otomatis',
    desc: 'Pembeli memindai kode QRIS di halaman checkout DesaKita menggunakan DANA, OVO, ShopeePay, atau m-banking.',
  },
  {
    title: 'Verifikasi Real-Time',
    desc: 'Sistem Midtrans mengonfirmasi pembayaran secara otomatis dan dana langsung masuk ke Rekening Bersama DesaKita.',
  },
  {
    title: 'Penjual Mengirim Pesanan',
    desc: 'Status pesanan berubah menjadi Lunas dan mitra UMKM menyiapkan serta mengirimkan produk ke alamat pembeli.',
  },
  {
    title: 'Dana Diteruskan ke Penjual',
    desc: 'Setelah pesanan diterima dengan baik tanpa kendala, dana escrow dicairkan ke rekening mitra UMKM.',
  },
];

const FAQ = [
  {
    id: 'apa-itu-escrow',
    q: 'Apa itu Transaksi Escrow di DesaKita?',
    a: 'Escrow adalah sistem Rekening Bersama di mana dana pembayaran ditahan sementara oleh DesaKita dan baru diteruskan ke penjual setelah barang diterima dengan baik. Baik pembeli maupun penjual sama-sama terlindungi.',
  },
  {
    id: 'verifikasi-otomatis',
    q: 'Berapa lama pembayaran QRIS terverifikasi?',
    a: 'Pembayaran QRIS terhubung langsung dengan payment gateway Midtrans sehingga status pesanan diperbarui otomatis dalam hitungan detik setelah transfer berhasil. Anda juga bisa menekan tombol Konfirmasi Pembayaran di halaman QRIS untuk mengecek status secara instan.',
  },
  {
    id: 'kenapa-ditahan',
    q: 'Mengapa dana tidak langsung masuk ke rekening penjual?',
    a: 'Agar kedua pihak sama-sama tenang. Pembeli terlindungi jika barang tidak sampai atau tidak sesuai, sedangkan penjual mendapat kepastian bahwa dana pembayaran sudah masuk sebelum mengirim pesanan.',
  },
  {
    id: 'biaya-escrow',
    q: 'Apakah ada biaya tambahan untuk layanan escrow?',
    a: 'Tidak ada. Layanan Rekening Bersama (Escrow) DesaKita saat ini gratis untuk pembeli.',
  },
  {
    id: 'barang-rusak',
    q: 'Bagaimana jika barang rusak atau tidak sesuai saat diterima?',
    a: 'Hubungi penjual melalui Chat DesaKita atau ajukan pengaduan maksimal 2 hari kerja sejak barang diterima beserta foto atau video unboxing. Selama pemeriksaan berlangsung, dana tetap ditahan di Rekening Bersama.',
  },
  {
    id: 'keamanan-pin',
    q: 'Apakah DesaKita pernah meminta PIN, OTP, atau kata sandi?',
    a: 'Tidak pernah. Jangan pernah membagikan PIN, kode OTP, atau kata sandi akun kepada siapa pun, dan lakukan pembayaran hanya melalui halaman checkout QRIS resmi DesaKita.',
  },
];

export default function TransaksiEscrow() {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredFaq = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FAQ;
    return FAQ.filter(
      (item) =>
        item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <CareLayout
      title="Transaksi Escrow"
      subtitle="Perlindungan dana pembeli dan penjual melalui Rekening Bersama dengan verifikasi QRIS otomatis"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {!searchQuery && (
        <section className="pb-8">
          <h2 className="text-[13px] font-medium text-slate-400">
            Alur rekening bersama
          </h2>
          <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {FLOW.map((step, idx) => (
              <li
                key={step.title}
                className="rounded-xl border border-slate-200/80 bg-white p-5"
              >
                <span className="text-[12px] font-semibold text-[#0046B8] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-[15px] font-semibold text-[#082567] leading-snug">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] text-slate-600 leading-[1.7] text-justify">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {filteredFaq.length === 0 ? (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-6 py-8 text-center">
          <p className="text-[14.5px] font-medium text-slate-700">
            Tidak ditemukan topik yang cocok dengan &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-2 cursor-pointer text-[14px] font-medium text-[#0046B8] hover:underline"
          >
            Tampilkan semua pertanyaan
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
          {filteredFaq.map((item, idx) => (
            <article key={item.id} className="py-7">
              <div className="flex items-baseline gap-3.5">
                <span className="text-[12px] font-semibold text-[#0046B8] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 max-w-[66ch]">
                  <h3 className="text-[16px] font-semibold text-[#082567] tracking-[-0.01em] leading-[1.4]">
                    {item.q}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] text-slate-600 leading-[1.8] text-justify">
                    {item.a}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-6 pt-6 border-t border-slate-200/80 text-[13px] text-slate-500">
        Baca ketentuan lengkap di{' '}
        <Link to="/syarat-ketentuan" className="font-medium text-[#0046B8] hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>
    </CareLayout>
  );
}
