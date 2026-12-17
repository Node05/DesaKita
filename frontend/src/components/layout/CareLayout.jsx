import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logoDesaKitaCareDark from '../../assets/desakita-care-f.png';
import { getAuthToken } from '../../services/api';

const CARE_TOPICS = [
  { label: 'Cara Belanja', path: '/cara-belanja' },
  { label: 'Transaksi Escrow', path: '/transaksi-escrow' },
  { label: 'Jaminan Pengembalian', path: '/jaminan-pengembalian' },
  { label: 'Syarat & Ketentuan', path: '/syarat-ketentuan' },
  { label: 'Kebijakan Privasi', path: '/kebijakan-privasi' },
  { label: 'Tentang DesaKita', path: '/tentang' },
];

function TopicIcon({ path, className = 'h-4 w-4' }) {
  const props = {
    className: `${className} shrink-0`,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.5',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (path) {
    case '/cara-belanja':
      return (
        <svg {...props}>
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case '/transaksi-escrow':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case '/jaminan-pengembalian':
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="m9.5 12.5 2 2 4-4" />
        </svg>
      );
    case '/syarat-ketentuan':
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </svg>
      );
    case '/kebijakan-privasi':
      return (
        <svg {...props}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <path d="M9 21v-6h6v6" />
        </svg>
      );
  }
}

export default function CareLayout({
  title,
  subtitle,
  searchQuery = '',
  onSearchChange,
  children,
}) {
  const { pathname } = useLocation();
  const isLoggedIn = Boolean(getAuthToken());
  const homePath = isLoggedIn ? '/beranda' : '/';

  return (
    <div className="min-h-screen bg-white font-primary text-slate-600 flex flex-col">
      {/* Top Navbar — Quiet White Chrome */}
      <header className="w-full bg-white/95 backdrop-blur-xs border-b border-slate-200/80 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 min-w-0 flex-1">
            <div className="md:w-60 shrink-0">
              <Link
                to={homePath}
                className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0046B8]/30"
              >
                <img
                  src={logoDesaKitaCareDark}
                  alt="DesaKita Care"
                  className="h-8 w-auto object-contain"
                />
              </Link>
            </div>

            <div className="relative flex-1 max-w-md">
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Cari bantuan atau topik"
                className="w-full h-10 pl-10 pr-9 rounded-xl bg-slate-100/80 border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#0046B8] focus:outline-none focus:ring-2 focus:ring-[#0046B8]/15 transition-colors duration-150"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700 transition-colors duration-150"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <Link
            to={homePath}
            className="hidden sm:inline-flex items-center gap-2 shrink-0 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-medium text-[#082567] shadow-2xs hover:border-[#0046B8]/40 hover:bg-[#EEF3FC]/60 hover:text-[#0046B8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0046B8]/30"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
            <span>Kembali ke DesaKita</span>
          </Link>
        </div>
      </header>

      {/* Main Content Shell */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-16">
        {/* Breadcrumb Row */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center justify-between gap-4">
          <ol className="flex items-center gap-2 text-xs text-slate-400">
            <li>
              <Link
                to="/cara-belanja"
                className="hover:text-[#0046B8] transition-colors duration-150"
              >
                DesaKita Care
              </Link>
            </li>
            <li aria-hidden="true" className="text-slate-300">/</li>
            <li className="font-medium text-[#082567] truncate">{title || 'Bantuan'}</li>
          </ol>

          <Link
            to={homePath}
            className="sm:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[#0046B8] hover:underline shrink-0"
          >
            <span>Kembali</span>
          </Link>
        </nav>

        <div className="flex flex-col md:flex-row items-start">
          {/* Left Navigation Sidebar — Clean Minimal Topic List */}
          <aside className="w-full md:w-56 shrink-0 md:pr-6 pb-6 md:pb-0 md:sticky md:top-24">
            <p className="hidden md:block px-3 mb-2 text-xs font-medium text-slate-400">
              Topik bantuan
            </p>
            <nav aria-label="Menu DesaKita Care">
              <ul className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible border-b md:border-b-0 border-slate-200/80 pb-3 md:pb-0">
                {CARE_TOPICS.map((item) => (
                  <li key={item.path} className="shrink-0">
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `relative flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0046B8]/30 ${
                          isActive
                            ? 'bg-[#EEF3FC] font-semibold text-[#082567]'
                            : 'font-normal text-slate-500 hover:bg-slate-100/80 hover:text-slate-900'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="hidden md:block absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[#0046B8]"
                            />
                          )}
                          <TopicIcon
                            path={item.path}
                            className={`h-4 w-4 ${
                              isActive ? 'text-[#0046B8]' : 'text-slate-400'
                            }`}
                          />
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Right Editorial Reading Column */}
          <main className="flex-1 min-w-0 w-full md:border-l md:border-slate-200/80 md:pl-10">
            <div className="max-w-3xl">
              {title && (
                <div className="pb-8 border-b border-slate-200/80">
                  <h1 className="text-[24px] sm:text-[28px] font-semibold text-[#082567] tracking-[-0.02em] leading-[1.25]">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="mt-2 text-[15px] text-slate-500 leading-[1.65] max-w-[64ch]">
                      {subtitle}
                    </p>
                  )}
                </div>
              )}

              <div className="pt-8">{children}</div>

              {/* Bottom Contact Support Strip (Blibli Care Style in DesaKita Palette) */}
              <section className="mt-12 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-6">
                <h2 className="text-[16px] font-semibold text-[#082567] tracking-[-0.01em]">
                  Masih butuh bantuan?
                </h2>
                <p className="mt-1 text-[13.5px] text-slate-500 leading-relaxed">
                  Hubungi tim DesaKita Care jika kendala Anda belum terjawab di panduan ini
                </p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Link
                    to={isLoggedIn ? '/chat' : '/login'}
                    className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 hover:border-[#0046B8]/40 hover:bg-[#EEF3FC]/40 transition-colors duration-150"
                  >
                    <span className="text-[13px] font-semibold text-[#082567]">
                      Chat DesaKita
                    </span>
                    <span className="mt-1 text-[12px] text-slate-500">
                      Percakapan langsung real-time
                    </span>
                    <span className="mt-3 text-[12px] font-medium text-[#0046B8]">
                      {isLoggedIn ? 'Buka chat →' : 'Masuk untuk chat →'}
                    </span>
                  </Link>

                  <a
                    href="mailto:halo@desakita.id"
                    className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 hover:border-[#0046B8]/40 hover:bg-[#EEF3FC]/40 transition-colors duration-150"
                  >
                    <span className="text-[13px] font-semibold text-[#082567]">
                      Email bantuan
                    </span>
                    <span className="mt-1 text-[12px] text-slate-500 truncate">
                      halo@desakita.id
                    </span>
                    <span className="mt-3 text-[12px] font-medium text-[#0046B8]">
                      Kirim email →
                    </span>
                  </a>

                  <a
                    href="https://wa.me/6281234567890"
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 hover:border-[#0046B8]/40 hover:bg-[#EEF3FC]/40 transition-colors duration-150"
                  >
                    <span className="text-[13px] font-semibold text-[#082567]">
                      WhatsApp Care
                    </span>
                    <span className="mt-1 text-[12px] text-slate-500 tabular-nums">
                      +62 812-3456-7890
                    </span>
                    <span className="mt-3 text-[12px] font-medium text-[#0046B8]">
                      Hubungi via WA →
                    </span>
                  </a>
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>

      {/* Quiet Footer */}
      <footer className="w-full bg-slate-50 border-t border-slate-200/80 text-slate-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} DesaKita Care</span>
            <a
              href="mailto:halo@desakita.id"
              className="hover:text-[#0046B8] transition-colors duration-150"
            >
              halo@desakita.id
            </a>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0046B8] transition-colors duration-150 tabular-nums"
            >
              +62 812-3456-7890
            </a>
          </div>

          <div className="flex items-center gap-6">
            <Link
              to="/syarat-ketentuan"
              className="hover:text-[#0046B8] transition-colors duration-150"
            >
              Syarat &amp; Ketentuan
            </Link>
            <Link
              to="/kebijakan-privasi"
              className="hover:text-[#0046B8] transition-colors duration-150"
            >
              Kebijakan Privasi
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
