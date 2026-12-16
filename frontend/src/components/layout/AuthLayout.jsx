import React from 'react';
import { Link } from 'react-router-dom';
import logoDesaKita from '../../assets/icons/desakita-logo.svg';
import authBg from '../../assets/auth-bg.jpg';

export default function AuthLayout({
  title = 'Selamat Datang di DesaKita',
  subtitle = 'Belanja hasil panen, kuliner, dan produk UMKM langsung dari warga desa.',
  children,
}) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F4F7FC] flex items-center justify-center p-4 sm:p-6 md:p-8 font-primary">
      {/* Subtle Ambient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-[#0046B8]/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full bg-[#082567]/[0.06] blur-3xl"
      />

      {/* Fine Flowing Contour Lines Background */}
      <svg
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="#0046B8" strokeWidth="1" strokeOpacity="0.09">
          <path d="M-120 140C240 20 520 260 880 140C1140 52 1340 120 1560 40" />
          <path d="M-120 210C260 90 540 330 900 210C1160 122 1360 190 1560 110" />
          <path d="M-120 280C280 160 560 400 920 280C1180 192 1380 260 1560 180" />
          <path d="M-120 350C300 230 580 470 940 350C1200 262 1400 330 1560 250" />
          <path d="M-120 590C240 470 520 710 880 590C1140 502 1340 570 1560 490" />
          <path d="M-120 660C260 540 540 780 900 660C1160 572 1360 640 1560 560" />
          <path d="M-120 730C280 610 560 850 920 730C1180 642 1380 710 1560 630" />
          <path d="M-120 800C300 680 580 920 940 800C1200 712 1400 780 1560 700" />
        </g>
        <g stroke="#082567" strokeWidth="1" strokeOpacity="0.05">
          <path d="M-80 460C320 340 660 540 1040 420C1260 350 1400 410 1540 360" />
          <path d="M-80 510C320 390 660 590 1040 470C1260 400 1400 460 1540 410" />
        </g>
      </svg>

      <div className="relative z-10 w-full max-w-4xl min-h-[560px] bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-[0_18px_48px_-12px_rgba(8,37,103,0.12)]">
        {/* Panel Kiri: Foto + Logo + Teks Singkat */}
        <div
          className="relative w-full md:w-[45%] shrink-0 bg-cover bg-center flex flex-col justify-between p-7 sm:p-9 min-h-[220px] md:min-h-full"
          style={{ backgroundImage: `url(${authBg})` }}
        >
          {/* Gradient navy halus supaya foto tetap tajam dan teks terbaca jelas */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary-500/90 via-primary-500/45 to-primary-500/20 pointer-events-none" />

          {/* Logo di Kiri Atas (bisa diklik kembali ke Landing Page) */}
          <div className="relative z-10">
            <Link
              to="/"
              className="inline-flex items-center bg-white/95 backdrop-blur-xs px-3.5 py-2 rounded-xl shadow-xs hover:bg-white transition"
            >
              <img
                src={logoDesaKita}
                alt="Logo DesaKita"
                className="h-8 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Teks di Kiri Bawah */}
          <div className="relative z-10 mt-8 md:mt-0 text-white">
            <h1 className="font-primary text-2xl sm:text-[28px] font-bold leading-snug tracking-tight">
              {title}
            </h1>
            <p className="mt-2 text-body-2 text-white/85 leading-relaxed">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Panel Kanan: Area Form */}
        <div className="w-full md:w-[55%] flex-1 p-7 sm:p-10 md:p-11 flex flex-col justify-center bg-white">
          <div className="w-full max-w-md mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
