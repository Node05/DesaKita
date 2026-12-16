import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import cartIcon from '../../assets/icons/cart.png';

const TOAST_DURATION_MS = 3800;

export default function CartToast() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [toast, setToast] = useState(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const hideRef = useRef(null);

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (hideRef.current) clearTimeout(hideRef.current);
  };

  const dismiss = () => {
    clearTimers();
    setVisible(false);
    hideRef.current = setTimeout(() => {
      setToast(null);
    }, 240);
  };

  useEffect(() => {
    const handleCartAdded = (event) => {
      const detail = event?.detail;
      if (!detail?.product) return;

      clearTimers();
      setToast({
        id: Date.now(),
        product: detail.product,
        quantity: detail.quantity || 1,
        totalCount: detail.totalCount || 1,
      });
      setPaused(false);
      requestAnimationFrame(() => setVisible(true));
    };

    window.addEventListener('desakita:cart-added', handleCartAdded);
    return () => {
      window.removeEventListener('desakita:cart-added', handleCartAdded);
      clearTimers();
    };
  }, []);

  // Auto-dismiss timer (pauses on hover)
  useEffect(() => {
    if (!toast || !visible || paused) return undefined;
    timerRef.current = setTimeout(() => {
      dismiss();
    }, TOAST_DURATION_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [toast, visible, paused]);

  // Dismiss automatically if user navigates to /keranjang
  useEffect(() => {
    if (pathname === '/keranjang' && toast) {
      dismiss();
    }
  }, [pathname]);

  if (!toast) return null;

  const { product, quantity, totalCount } = toast;

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`fixed top-20 right-4 sm:right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] font-primary transition-all duration-300 ease-out ${
        visible
          ? 'translate-x-0 opacity-100 scale-100'
          : 'translate-x-8 opacity-0 scale-95 pointer-events-none'
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_44px_-12px_rgba(8,37,103,0.22),0_6px_16px_-4px_rgba(15,23,42,0.08)]">
        <div className="px-3.5 py-3">
          <div className="flex items-center gap-3.5">
            {/* Product Thumbnail + Success Check */}
            <div className="relative shrink-0">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-14 w-14 rounded-xl object-cover border border-slate-100 bg-slate-50"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EEF3FC] border border-slate-100">
                  <img src={cartIcon} alt="Keranjang" className="h-8 w-8 object-contain" />
                </div>
              )}
              <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
                <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              </span>
            </div>

            {/* Right Compact 3-Row Stack */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-bold text-[#082567] leading-tight">
                  Masuk ke Keranjang
                </p>
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Tutup notifikasi"
                  className="cursor-pointer rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <p className="mt-0.5 flex items-center gap-1 text-[12.5px] leading-snug">
                <span className="truncate font-medium text-slate-800">
                  {product.name}
                </span>
                <span className="shrink-0 font-semibold text-[#0046B8]">
                  (+{quantity} {product.unit || 'pcs'})
                </span>
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500">
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums">
                    {totalCount > 99 ? '99+' : totalCount}
                  </span>
                  <span>di keranjang</span>
                </span>

                <button
                  type="button"
                  onClick={() => {
                    dismiss();
                    navigate('/keranjang');
                  }}
                  className="inline-flex items-center justify-center cursor-pointer rounded-lg bg-[#082567] px-3 py-1 text-[11.5px] font-semibold text-white transition hover:bg-[#0046B8] shrink-0"
                >
                  Lihat Keranjang
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Animated Accent Bar */}
        <div className="h-[3px] w-full bg-slate-100">
          <div
            key={toast.id}
            className="h-full bg-[#0046B8] origin-left"
            style={{
              animation: `desakitaToastShrink ${TOAST_DURATION_MS}ms linear forwards`,
              animationPlayState: paused ? 'paused' : 'running',
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes desakitaToastShrink {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
      `}</style>
    </div>
  );
}
