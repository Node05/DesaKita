import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const CONDITIONS = [
  'Barang yang diterima tidak sesuai dengan pesanan.',
  'Barang rusak atau cacat saat sampai.',
  'Barang berbeda jauh dari deskripsi di halaman produk.',
  'Penjual salah mengirim barang.',
  'Barang sudah kedaluwarsa.',
];

const FAQ = [
  {
    id: 'batal-belum-bayar',
    q: 'Bagaimana cara membatalkan pesanan yang belum dibayar?',
    a: 'Selama status pesanan masih Belum Dibayar, buka menu Pesanan lalu tekan tombol Batalkan. Pilih alasan pembatalan yang sesuai pada jendela konfirmasi, lalu konfirmasi pembatalan. Alasan pembatalan membantu DesaKita meningkatkan kualitas layanan.',
  },
  {
    id: 'batas-waktu',
    q: 'Berapa batas waktu pengajuan pengembalian barang atau dana?',
    a: 'Pengaduan diajukan paling lambat 2 hari kerja sejak barang diterima. Anda dapat terlebih dahulu berkoordinasi dengan penjual melalui fitur Chat DesaKita, atau langsung menghubungi tim DesaKita di halo@desakita.id maupun WhatsApp +62 812-3456-7890 dengan menyertakan kode pesanan.',
  },
  {
    id: 'bukti',
    q: 'Bukti apa saja yang perlu dilampirkan?',
    a: 'Sertakan kode pesanan, foto kondisi produk dan kemasan (bisa juga dikirimkan langsung lewat fitur kirim gambar di Chat DesaKita), serta video unboxing tanpa jeda jika ada. Tidak adanya video unboxing tidak otomatis menghilangkan hak pengaduan; bukti lain tetap dipertimbangkan.',
  },
  {
    id: 'proses-dana',
    q: 'Bagaimana proses pemeriksaan dan pengembalian dana?',
    a: 'Tim DesaKita memeriksa bukti dari pembeli dan penjual secara objektif. Selama pemeriksaan berlangsung, dana tetap ditahan aman di Rekening Bersama (Escrow). Jika memenuhi syarat, dana dikembalikan melalui transfer sesuai konfirmasi tim DesaKita.',
  },
];

export default function JaminanPengembalian() {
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
      title="Jaminan Pengembalian"
      subtitle="Ketentuan pembatalan pesanan, syarat pengajuan komplain, dan proses pengembalian dana"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {!searchQuery && (
        <section className="pb-8">
          <h2 className="text-[13px] font-medium text-slate-400">
            Kondisi yang dapat diajukan
          </h2>
          <ul className="mt-3 space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 text-[14.5px] text-slate-600 leading-[1.75] text-justify">
            {CONDITIONS.map((item, idx) => (
              <li key={item} className="flex items-baseline gap-3.5">
                <span className="text-[12px] font-semibold text-[#0046B8] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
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
        Pengaduan dapat dikirim ke{' '}
        <a href="mailto:halo@desakita.id" className="font-medium text-[#0046B8] hover:underline">
          halo@desakita.id
        </a>{' '}
        atau WhatsApp <span className="tabular-nums">+62 812-3456-7890</span>. Lihat juga Pasal 8{' '}
        <Link to="/syarat-ketentuan" className="font-medium text-[#0046B8] hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>
    </CareLayout>
  );
}
