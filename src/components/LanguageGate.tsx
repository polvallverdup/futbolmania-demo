import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Lang, Translations } from '../data/i18n';
import { FlagIcon, FutbolmaniaWordmark } from './BrandMark';

interface LanguageGateProps {
  open: boolean;
  currentLang: Lang;
  t: Translations;
  onSelect: (lang: Lang) => void;
}

const LANG_OPTIONS: { code: Lang; label: string; native: string }[] = [
  { code: 'ca', label: 'Català', native: 'Barcelona · Catalunya' },
  { code: 'es', label: 'Español', native: 'España' },
  { code: 'en', label: 'English', native: 'International' },
];

export const LanguageGate: React.FC<LanguageGateProps> = ({ open, currentLang, t, onSelect }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090909] px-6 py-8 text-white animate-view-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.chooseLang}
    >
      <div className="w-full max-w-sm">
        <div className="mb-10">
          <FutbolmaniaWordmark className="text-4xl" />
        </div>

        <h1 className="font-display text-4xl font-black uppercase leading-none tracking-tight text-white">
          {t.welcomeTitle}
        </h1>
        <p className="mt-2.5 text-sm text-neutral-400">{t.welcomeSub}</p>

        <div className="mt-7 space-y-3">
          {LANG_OPTIONS.map((opt) => {
            const active = currentLang === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onSelect(opt.code)}
                className={`group flex w-full items-center justify-between rounded-xl border px-4 py-4 text-left transition-all active:scale-[0.98] ${
                  active
                    ? 'border-[#EBE717] bg-neutral-900'
                    : 'border-neutral-800 bg-neutral-950 hover:border-[#EBE717] hover:bg-neutral-900'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <FlagIcon lang={opt.code} className="w-7 h-5 shadow-sm" />
                  <div>
                    <div className="text-base font-bold text-white">{opt.label}</div>
                    <div className="text-xs text-neutral-400">{opt.native}</div>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-[#EBE717] transition-transform group-hover:translate-x-1" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
