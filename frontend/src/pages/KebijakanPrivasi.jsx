import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const SECTIONS = [
  {
    id: 'data-dikumpulkan',
    title: '1. Data yang kami kumpulkan',
    items: [
      'Data akun: nama lengkap, alamat email, dan kata sandi (disimpan dalam bentuk terenkripsi/bcrypt hash, bukan teks asli).',
      'Data pesanan: nama penerima, nomor telepon, alamat pengiriman, daftar barang, total tagihan, status pembayaran QRIS Midtrans, serta alasan pembatalan jika pesanan dibatalkan.',
      'Data percakapan: pesan teks, konteks produk, dan lampiran gambar yang dikirim melalui fitur Chat DesaKita untuk memfasilitasi komunikasi pembeli dan penjual.',
      'Data keamanan: catatan percobaan login dan preferensi notifikasi akun untuk melindungi sistem dari penyalahgunaan serta serangan brute-force.',
      'Data di perangkatmu: isi keranjang, preferensi notifikasi, dan token masuk disimpan di browser agar tidak perlu login ulang setiap kali.',
    ],
  },
  {
    id: 'penggunaan-data',
    title: '2. Untuk apa data dipakai',
    items: [
      'Membuat, mengelola, dan mengamankan akun pengguna serta portal admin.',
      'Memproses pesanan, memverifikasi pembayaran QRIS secara otomatis, dan mengatur pengiriman.',
      'Menyediakan fitur chat real-time antara pembeli dan mitra UMKM.',
      'Mengevaluasi alasan pembatalan dan pengaduan untuk meningkatkan kualitas layanan.',
      'Menjaga keamanan platform, mendeteksi spam, dan mencegah akses tidak sah.',
    ],
  },
  {
    id: 'berbagi-data',
    title: '3. Dengan siapa data dibagikan',
    items: [
      'Penjual menerima nama, nomor telepon, dan alamat penerima hanya untuk pesanan yang kamu buat di tokonya, serta isi percakapan chat yang berlangsung langsung dengannya.',
      'Penyedia gerbang pembayaran (Midtrans) memproses data transaksi yang diperlukan untuk verifikasi pembayaran QRIS.',
      'Jasa pengiriman menerima data penerima agar paket bisa sampai ke alamat tujuan.',
      'Pihak berwenang hanya jika diwajibkan oleh hukum. Kami tidak menjual data pribadimu kepada siapa pun.',
    ],
  },
  {
    id: 'keamanan-data',
    title: '4. Keamanan data',
    items: [
      'Akses ke akun dilindungi kata sandi terenkripsi dan token autentikasi (JWT). Kamu dapat mengganti kata sandi kapan saja di menu Pengaturan.',
      'Setiap percakapan di Chat DesaKita dilindungi validasi keanggotaan sehingga hanya pembeli dan penjual terkait yang dapat membacanya.',
      'Akses administrator dilindungi jalur login terpisah dengan CAPTCHA, verifikasi OTP 2 langkah, dan penguncian otomatis anti-brute-force.',
      'DesaKita tidak pernah meminta PIN, kode OTP perbankan, atau kata sandi lewat pesan, telepon, maupun email.',
    ],
  },
  {
    id: 'hak-data',
    title: '5. Hak kamu atas data',
    items: [
      'Meminta salinan, memperbarui, atau menghapus data pribadimu.',
      'Menutup akun lewat kanal bantuan resmi.',
      'Catatan transaksi tertentu bisa tetap disimpan sesuai kebutuhan audit dan ketentuan hukum.',
    ],
  },
  {
    id: 'perubahan',
    title: '6. Perubahan kebijakan',
    items: [
      'Kebijakan ini bisa diperbarui sewaktu-waktu. Tanggal pembaruan terakhir selalu tercantum di bagian atas halaman.',
    ],
  },
];

export default function KebijakanPrivasi() {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter(
      (sec) =>
        sec.title.toLowerCase().includes(q) ||
        sec.items.some((it) => it.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <CareLayout
      title="Kebijakan Privasi"
      subtitle="Penjelasan transparan mengenai pengumpulan, penggunaan, dan perlindungan data pribadi Anda di DesaKita"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <p className="pb-5 text-xs text-slate-500">
        Terakhir diperbarui: 9 Desember 2026 &middot; Melengkapi{' '}
        <Link to="/syarat-ketentuan" className="font-medium text-[#0046B8] hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>

      {filteredSections.length === 0 ? (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-6 py-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            Tidak ditemukan topik yang cocok dengan &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-2 cursor-pointer text-sm font-medium text-[#0046B8] hover:underline"
          >
            Tampilkan semua topik
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
          {filteredSections.map((sec, idx) => {
            const secNum = String(
              SECTIONS.findIndex((s) => s.id === sec.id) + 1 || idx + 1
            ).padStart(2, '0');
            return (
              <section key={sec.id} id={sec.id} className="py-7 scroll-mt-24 max-w-[68ch]">
                <h2 className="flex items-baseline gap-3.5 text-[16.5px] font-semibold text-[#082567] tracking-[-0.01em] leading-[1.4]">
                  <span className="text-[12px] font-semibold text-[#0046B8] tabular-nums shrink-0">
                    {secNum}
                  </span>
                  <span>{sec.title}</span>
                </h2>
                <ul className="mt-3 pl-9 space-y-2.5 list-disc text-[14.5px] text-slate-600 leading-[1.8] text-justify marker:text-slate-300">
                  {sec.items.map((text) => (
                    <li key={text} className="pl-1">
                      {text}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <p className="mt-6 pt-6 border-t border-slate-200/80 text-xs text-slate-500">
        Pertanyaan soal data pribadi? Hubungi{' '}
        <a href="mailto:halo@desakita.id" className="font-medium text-[#0046B8] hover:underline">
          halo@desakita.id
        </a>
        .
      </p>
    </CareLayout>
  );
}
