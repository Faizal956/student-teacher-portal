import React from 'react';

export function BrandLogo({ dark = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      {/* Stepped Orange Bars Logo Mark matching Sparsh Setu reference */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect x="2" y="4" width="20" height="7" rx="3.5" fill="#F97316" />
        <rect x="10" y="14.5" width="22" height="7" rx="3.5" fill="#FB923C" />
        <rect x="2" y="25" width="18" height="7" rx="3.5" fill="#EA580C" />
      </svg>
      <div className="leading-none">
        <span className="block text-[10px] font-bold tracking-[0.16em] text-orange-500">
          SPARSH
        </span>
        <span
          className={`font-display block text-lg font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-orange-600'
          }`}
        >
          SETU
        </span>
        <span
          className={`mt-0.5 block text-[9px] font-bold tracking-[0.12em] ${
            dark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          BRIDGING HEARTS &amp; LIVES
        </span>
      </div>
    </div>
  );
}
