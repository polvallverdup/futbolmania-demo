import React from 'react';
import type { Lang } from '../data/i18n';

export const FutbolmaniaWordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`inline-flex items-baseline font-display font-black italic tracking-tighter select-none ${className}`}>
    <span className="text-white">futbol</span>
    <span className="text-[#EBE717]">mania</span>
  </span>
);

export const FutbolmaniaCircleEmblem: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="30" fill="#090909" stroke="#EBE717" strokeWidth="3.5" />
    <circle cx="32" cy="32" r="24" stroke="#EBE717" strokeOpacity="0.28" strokeWidth="1.2" />
    <text
      x="32"
      y="40.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="'Barlow Condensed', 'Arial Narrow', Arial, sans-serif"
      fontWeight="900"
      fontStyle="italic"
      fontSize="26"
      letterSpacing="-1.5"
    >
      F<tspan fill="#EBE717">M</tspan>
    </text>
  </svg>
);

export const FlagIcon: React.FC<{ lang: Lang; className?: string }> = ({ lang, className = 'w-5 h-3.5' }) => {
  if (lang === 'ca') {
    return (
      <svg viewBox="0 0 30 20" className={`rounded-[2px] shrink-0 ${className}`} aria-hidden="true">
        <rect width="30" height="20" fill="#FCDD09" />
        <rect y="2.2" width="30" height="2.2" fill="#DA121A" />
        <rect y="6.6" width="30" height="2.2" fill="#DA121A" />
        <rect y="11" width="30" height="2.2" fill="#DA121A" />
        <rect y="15.4" width="30" height="2.2" fill="#DA121A" />
      </svg>
    );
  }
  if (lang === 'en') {
    return (
      <svg viewBox="0 0 30 20" className={`rounded-[2px] shrink-0 ${className}`} aria-hidden="true">
        <rect width="30" height="20" fill="#012169" />
        <path d="M0 0L30 20M30 0L0 20" stroke="#FFF" strokeWidth="3.4" />
        <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
        <path d="M15 0V20M0 10H30" stroke="#FFF" strokeWidth="5.2" />
        <path d="M15 0V20M0 10H30" stroke="#C8102E" strokeWidth="3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 30 20" className={`rounded-[2px] shrink-0 ${className}`} aria-hidden="true">
      <rect width="30" height="20" fill="#AA151B" />
      <rect y="5" width="30" height="10" fill="#F1BF00" />
    </svg>
  );
};
