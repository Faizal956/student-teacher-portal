import React from 'react';

const ACCENT_MAP = {
  navy: 'bg-navy-50 text-navy-800',
  teal: 'bg-teal-50 text-teal-700',
  amber: 'bg-amber-50 text-amber-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  rose: 'bg-rose-50 text-rose-700',
};

export function StatCard({ title, value, subtitle, icon: Icon, accent = 'teal', onClick }) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`card-surface flex w-full items-start justify-between p-5 text-left transition-all ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
        <p className="font-display mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {value}
        </p>
        {subtitle && <p className="mt-1.5 truncate text-xs font-medium text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            ACCENT_MAP[accent] || ACCENT_MAP.teal
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </Wrapper>
  );
}
