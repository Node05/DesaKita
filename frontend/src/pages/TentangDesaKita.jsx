import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';
import node5Logo from '../assets/Node5.png';

const node5Team = [
  {
    initials: 'HF',
    name: 'Hafid Fathurrohman',
    university: 'UPN “Veteran” Jawa Timur',
    roles: ['Project Lead', 'Backend Developer', 'Testing', 'Deployment', 'Documentation'],
  },
  {
    initials: 'ZW',
    name: 'Zaki Wira Laksamana',
    university: 'UPN “Veteran” Jawa Timur',
    roles: ['UI/UX Designer', 'Frontend Developer', 'Testing', 'Documentation'],
  },
  {
    initials: 'AD',
    name: 'Alya Darwanti Armunanto',
    university: 'UPN “Veteran” Jawa Timur',
    roles: ['UI/UX Designer', 'Frontend Developer', 'Testing', 'Documentation'],
  },
  {
    initials: 'TA',
    name: 'Tsaqib Abdan Syakura',
    university: 'Universitas Pendidikan Indonesia',
    roles: ['Backend Developer', 'Testing', 'Database Administrator'],
  },
];

const faqCategories = ['Semua', 'Umum', 'Pembeli', 'UMKM'];

const faqList = [
  {
    category: 'Umum',
    question: 'Apa itu DesaKita?',
    answer:
      'DesaKita adalah marketplace digital desa untuk membantu pelaku UMKM, petani, peternak, pengrajin, dan penyedia jasa lokal memasarkan produknya secara langsung ke pembeli.',
  },
  {
    category: 'Umum',
    question: 'Siapa yang mengembangkan proyek DesaKita?',
    answer:
      'DesaKita dikembangkan oleh Node5 selaku tim development di balik perencanaan, desain, hingga implementasi sistemnya.',
  },
  {
    category: 'Pembeli',
    question: 'Bagaimana cara mulai berbelanja di DesaKita?',
    answer:
      'Buat akun terlebih dahulu melalui halaman Daftar, lalu masuk ke akun Anda. Setelah itu Anda bisa mencari produk di halaman Beranda dan memasukkannya ke keranjang.',
  },
  {
    category: 'Pembeli',
    question: 'Apakah toko dan produk yang tampil sudah melalui pengecekan?',
    answer:
      'Ya. Data UMKM dan produk yang tampil di katalog melewati tahap verifikasi serta moderasi terlebih dahulu sebelum dipublikasikan.',
  },
  {
    category: 'Pembeli',
    question: 'Bagaimana cara menghubungi penjual sebelum membeli?',
    answer:
      'Anda bisa langsung menekan tombol Chat Penjual di halaman produk atau halaman toko, atau membuka ikon chat di pojok kanan bawah. Fitur Chat DesaKita berjalan real-time dan mendukung kirim gambar serta kartu produk.',
  },
  {
    category: 'Pembeli',
    question: 'Apakah pembayaran QRIS langsung terverifikasi otomatis?',
    answer:
      'Ya. Pembayaran QRIS di DesaKita terhubung langsung dengan Midtrans dan mendukung DANA, OVO, ShopeePay, serta seluruh aplikasi m-banking. Status pesanan otomatis berubah menjadi Lunas setelah pembayaran berhasil.',
  },
  {
    category: 'Pembeli',
    question: 'Bagaimana cara mengganti kata sandi akun saya?',
    answer:
      'Buka menu Pengaturan di sidebar, pilih tab Keamanan, lalu masukkan kata sandi saat ini dan kata sandi baru Anda.',
  },
  {
    category: 'UMKM',
    question: 'Bagaimana cara mendaftar sebagai pelaku UMKM?',
    answer:
      'Setiap pengguna cukup mendaftar sebagai akun user biasa terlebih dahulu. Pengajuan buka toko UMKM dilakukan langsung dari halaman Profil atau Pengaturan akun setelah login.',
  },
  {
    category: 'UMKM',
    question: 'Apakah membuka toko UMKM di DesaKita berbayar?',
    answer:
      'Tidak. Pendaftaran akun dan pengajuan toko UMKM tidak dikenakan biaya pendaftaran.',
  },
];

export default function TentangDesaKita() {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faqList.filter((item) => {
      const matchCat =
        activeCategory === 'Semua' || item.category === activeCategory;
      const matchSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <CareLayout
      title="Tentang DesaKita"
      subtitle="Mengenal visi marketplace UMKM desa, tim pengembang Node5, dan jawaban atas pertanyaan umum"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {!searchQuery && (
        <>
          {/* Ringkasan & Logo Node5 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-8 border-b border-slate-200/80">
            <div className="lg:col-span-8">
              <h2 className="text-[19px] sm:text-[21px] font-semibold text-[#082567] leading-[1.35] tracking-[-0.015em]">
                Menghubungkan produk UMKM desa dengan pembeli secara langsung
              </h2>
              <p className="mt-3 text-[14.5px] text-slate-600 leading-[1.8] text-justify">
                DesaKita adalah platform marketplace digital yang dibangun oleh{' '}
                <span className="font-medium text-slate-900">Node5</span> selaku tim
                pengembang di baliknya. Platform ini dirancang untuk memudahkan warga
                desa, petani, dan pelaku UMKM memasarkan produk serta jasanya secara lebih
                luas.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-6 text-[14px]">
                <Link
                  to="/beranda"
                  className="font-medium text-[#0046B8] hover:underline"
                >
                  Lihat katalog produk &rarr;
                </Link>
                <a
                  href="#faq"
                  className="font-normal text-slate-500 hover:text-[#082567] transition-colors duration-150"
                >
                  Pertanyaan umum
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 p-6">
              <img
                src={node5Logo}
                alt="Logo Tim Development Node5"
                className="w-full max-w-[168px] h-auto object-contain"
              />
            </div>
          </section>

          {/* Tim Development Node5 */}
          <section className="py-8 border-b border-slate-200/80">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[17px] font-semibold text-[#082567] tracking-[-0.015em]">
                Tim pengembang Node5
              </h2>
              <span className="text-[12px] text-slate-400 tabular-nums">
                {node5Team.length} anggota
              </span>
            </div>
            <p className="mt-2 text-[14.5px] text-slate-500 leading-[1.75] max-w-[64ch] text-justify">
              Dibangun mulai dari riset kebutuhan pengguna, desain antarmuka, perancangan
              basis data, hingga integrasi layanan pembayaran dan analitik eksekutif.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {node5Team.map((member) => (
                <article
                  key={member.name}
                  className="rounded-xl border border-slate-200/80 bg-white p-5 transition-colors duration-150 hover:border-slate-300"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF3FC] text-[12px] font-semibold text-[#082567] tracking-wide">
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[14.5px] font-semibold text-[#082567] leading-snug">
                        {member.name}
                      </h3>
                      <p className="mt-0.5 text-[12.5px] text-slate-500">
                        {member.university}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3.5 pt-3 border-t border-slate-100 text-[12.5px] text-slate-600 leading-[1.65]">
                    {member.roles.join(' · ')}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {/* FAQ — Selalu Terbuka */}
      <section id="faq" className={searchQuery ? '' : 'pt-8 scroll-mt-24'}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[17px] font-semibold text-[#082567] tracking-[-0.015em]">
            Pertanyaan umum
          </h2>

          <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100/80 p-1">
            {faqCategories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0046B8]/30 ${
                    isActive
                      ? 'bg-white text-[#082567] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-6 py-8 text-center">
            <p className="text-[14.5px] font-medium text-slate-700">
              Tidak ditemukan pertanyaan yang cocok dengan &ldquo;{searchQuery}&rdquo;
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
          <div className="mt-5 divide-y divide-slate-200/80 border-t border-slate-200/80">
            {filteredFaqs.map((item, idx) => (
              <article key={item.question} className="py-7">
                <div className="flex items-baseline gap-3.5">
                  <span className="text-[12px] font-semibold text-[#0046B8] tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 max-w-[66ch]">
                    <h3 className="text-[16px] font-semibold text-[#082567] tracking-[-0.01em] leading-[1.4]">
                      {item.question}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] text-slate-600 leading-[1.8] text-justify">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </CareLayout>
  );
}
