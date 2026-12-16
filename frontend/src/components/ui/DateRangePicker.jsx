import React, { useEffect, useMemo, useRef, useState } from 'react';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const DAY_HEADERS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toIsoDate(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function parseIsoDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatDisplayDate(iso) {
  const d = parseIsoDate(iso);
  if (!d) return '';
  return `${String(d.getDate()).padStart(2, '0')} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export default function DateRangePicker({
  startDate = '',
  endDate = '',
  onApply,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [hoverIso, setHoverIso] = useState('');

  const initialView = useMemo(() => {
    const base = parseIsoDate(startDate) || new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  }, [startDate]);

  const [viewYear, setViewYear] = useState(initialView.year);
  const [viewMonth, setViewMonth] = useState(initialView.month);
  const containerRef = useRef(null);

  useEffect(() => {
    setDraftStart(startDate);
    setDraftEnd(endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];

    // Leading days from previous month
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const prevDate = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
      cells.push({
        day: prevDate.getDate(),
        iso: toIsoDate(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate()),
        inCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        iso: toIsoDate(viewYear, viewMonth, d),
        inCurrentMonth: true,
      });
    }

    // Trailing days to complete 6 rows (42 cells) or 5 rows (35 cells)
    const targetLen = cells.length > 35 ? 42 : 35;
    let nextDay = 1;
    while (cells.length < targetLen) {
      const nextDate = new Date(viewYear, viewMonth + 1, nextDay++);
      cells.push({
        day: nextDate.getDate(),
        iso: toIsoDate(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate()),
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const todayIso = useMemo(() => {
    const now = new Date();
    return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (iso) => {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(iso);
      setDraftEnd('');
      return;
    }
    if (iso < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(iso);
    } else {
      setDraftEnd(iso);
    }
  };

  const handleSelectToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setDraftStart(todayIso);
    setDraftEnd(todayIso);
  };

  const handleReset = () => {
    setDraftStart('');
    setDraftEnd('');
  };

  const handleApplyClick = () => {
    if (!draftStart) return;
    const finalEnd = draftEnd || draftStart;
    const [s, e] = draftStart <= finalEnd ? [draftStart, finalEnd] : [finalEnd, draftStart];
    onApply?.(s, e);
    setOpen(false);
  };

  const effectiveEnd = draftEnd || (draftStart && hoverIso >= draftStart ? hoverIso : '');

  const hasAppliedRange = Boolean(startDate && endDate);
  const triggerText = hasAppliedRange
    ? `${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`
    : 'Pilih rentang tanggal';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 cursor-pointer rounded-xl border px-3 py-1.5 text-[12px] font-medium transition-all disabled:opacity-50 ${
          open || hasAppliedRange
            ? 'border-[#0046B8]/40 bg-[#F3F7FE] text-[#082567]'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
        }`}
      >
        <svg
          className={`w-3.5 h-3.5 shrink-0 ${
            open || hasAppliedRange ? 'text-[#0046B8]' : 'text-slate-400'
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          viewBox="0 0 24 24"
        >
          <rect x="3" y="4" width="18" height="18" rx="2.5" />
          <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" />
        </svg>
        <span className="tabular-nums whitespace-nowrap">{triggerText}</span>
        <svg
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#0046B8]' : 'text-slate-400'
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 z-50 w-[308px] rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_20px_44px_-12px_rgba(8,37,103,0.2),0_6px_16px_-4px_rgba(15,23,42,0.08)]">
          {/* Month Header */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
            </button>

            <span className="text-[13.5px] font-bold tracking-tight text-slate-900">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          {/* Selected Preview Pill */}
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2 text-[11px]">
            <div className="rounded-lg bg-white px-2.5 py-1.5 border border-slate-200/70">
              <p className="text-[10px] font-medium text-slate-400">Mulai</p>
              <p className="font-semibold text-slate-800 tabular-nums">
                {draftStart ? formatDisplayDate(draftStart) : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-white px-2.5 py-1.5 border border-slate-200/70">
              <p className="text-[10px] font-medium text-slate-400">Akhir</p>
              <p className="font-semibold text-slate-800 tabular-nums">
                {draftEnd ? formatDisplayDate(draftEnd) : '—'}
              </p>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mt-3 grid grid-cols-7 text-center">
            {DAY_HEADERS.map((day) => (
              <span
                key={day}
                className="py-1 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div
            className="mt-1 grid grid-cols-7 gap-y-1"
            onMouseLeave={() => setHoverIso('')}
          >
            {calendarCells.map((cell) => {
              const isStart = draftStart === cell.iso;
              const isEnd = draftEnd === cell.iso;
              const isSelected = isStart || isEnd;
              const isInRange =
                Boolean(draftStart && effectiveEnd) &&
                cell.iso > draftStart &&
                cell.iso < effectiveEnd;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => handleDayClick(cell.iso)}
                  onMouseEnter={() => {
                    if (draftStart && !draftEnd) setHoverIso(cell.iso);
                  }}
                  className={`relative h-8 w-full cursor-pointer text-[12px] tabular-nums transition-colors ${
                    isSelected
                      ? 'rounded-lg bg-[#082567] font-bold text-white shadow-xs'
                      : isInRange
                      ? 'bg-[#E5EEFD] font-semibold text-[#082567]'
                      : cell.inCurrentMonth
                      ? 'rounded-lg font-medium text-slate-700 hover:bg-slate-100'
                      : 'rounded-lg text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {cell.day}
                  {isToday && !isSelected && (
                    <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#0046B8]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectToday}
                className="cursor-pointer text-[11.5px] font-semibold text-[#0046B8] hover:underline"
              >
                Hari ini
              </button>
              <span className="text-slate-200">·</span>
              <button
                type="button"
                onClick={handleReset}
                className="cursor-pointer text-[11.5px] font-medium text-slate-400 hover:text-slate-700"
              >
                Reset
              </button>
            </div>

            <button
              type="button"
              disabled={!draftStart}
              onClick={handleApplyClick}
              className="cursor-pointer rounded-lg bg-[#082567] px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#0046B8] disabled:opacity-40"
            >
              Terapkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
