import React from 'react';

const BRANDS = [
  { name: 'NORTHWIND', icon: <circle cx="12" cy="12" r="9" />, extra: 'font-extrabold tracking-[3px]' },
  { name: 'Lumio', icon: <path d="M12 3l9 17H3z" />, extra: 'font-extrabold italic text-[30px]' },
  { name: 'ARCADIA', icon: <rect x="4" y="4" width="16" height="16" rx="3" />, extra: 'font-extrabold tracking-[5px]' },
  { name: 'bluepeak', icon: <path d="M12 3l9 9-9 9-9-9z" />, extra: 'font-semibold text-[28px] tracking-[-1px]' },
  { name: 'Orbit Media', icon: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /></>, extra: 'font-extrabold' },
  { name: 'KESTREL', icon: <path d="M4 20L12 4l8 16z" />, extra: 'font-extrabold tracking-[4px]' },
  { name: 'zenith.', icon: <rect x="4" y="4" width="16" height="16" rx="8" />, extra: 'font-extrabold text-[30px]' },
  { name: 'VANTAGE', icon: <path d="M3 12h18M12 3v18" />, extra: 'font-semibold tracking-[2px]' },
];

export default function LogoMarquee() {
  const row = [...BRANDS, ...BRANDS];
  return (
    <section className="bg-white font-jakarta" style={{ borderBottom: '2px solid rgba(11,30,107,0.13)' }}>
      <div className="mx-auto max-w-[1440px] px-4 pt-[30px] pb-[34px]">
        <div className="text-center text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#4A5588]">
          Trusted by leading brands and production houses
        </div>
        <div className="overflow-hidden">
          <div className="mt-[22px] flex w-max animate-[ycmarq_32s_linear_infinite] hover:[animation-play-state:paused]">
            {row.map((b, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-3 whitespace-nowrap px-11 font-grotesque text-2xl text-[#0B1E6B] opacity-80"
              >
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0B1E6B" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                  {b.icon}
                </svg>
                <span className={b.extra}>{b.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
