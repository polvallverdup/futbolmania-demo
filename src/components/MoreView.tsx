import React from 'react';
import {
  Copy,
  Database,
  ExternalLink,
  Headset,
  Mail,
  MapPin,
  Monitor,
  Moon,
  Phone,
  RotateCcw,
  Store,
  Sun,
  Truck,
} from 'lucide-react';
import type { Lang, Translations } from '../data/i18n';

export type ThemeMode = 'system' | 'light' | 'dark';

interface MoreViewProps {
  lang: Lang;
  t: Translations;
  theme: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  onOpenDatabase: () => void;
  onToast: (msg: string) => void;
  isAdmin?: boolean;
}

export const MoreView: React.FC<MoreViewProps> = ({
  lang,
  t,
  theme,
  onChangeTheme,
  onOpenDatabase,
  onToast,
  isAdmin = false,
}) => {
  const langPrefix = lang === 'ca' ? 'ca' : lang === 'en' ? 'en' : 'es';

  const handleCopyPhone = (phone: string) => {
    navigator.clipboard?.writeText(phone).catch(() => {});
    onToast(phone);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-4 pb-8 sm:px-6 lg:px-8 animate-view-in">
      <h1 className="font-display text-3xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
        {t.moreTitle}
      </h1>

      <section>
        <h2 className="font-display text-xl font-black uppercase tracking-tight text-neutral-950 dark:text-white sm:text-2xl">
          {t.physicalStores}
        </h2>
        <div className="mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-500 dark:text-[#EBE717]">
                {t.mainStoreTag}
              </div>
              <h3 className="mt-0.5 font-display text-xl font-black uppercase text-neutral-950 dark:text-white sm:text-2xl">
                Futbolmania Barcelona
              </h3>
              <dl className="mt-2.5 space-y-1 text-xs sm:text-sm">
                <div className="flex gap-2">
                  <dt className="font-bold text-neutral-500">{t.addressTitle}:</dt>
                  <dd>Ronda de Sant Pau, 25, 08015 Barcelona</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-bold text-neutral-500">{t.metroTitle}:</dt>
                  <dd>Sant Antoni (L2) · Paral·lel (L2, L3)</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-bold text-neutral-500">{t.hoursTitle}:</dt>
                  <dd>L–S · 10:00–21:00</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-bold text-neutral-500">{t.phoneTitle}:</dt>
                  <dd className="tabular-nums">830 83 00 00</dd>
                </div>
              </dl>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Futbolmania+Ronda+de+Sant+Pau+25+Barcelona"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#EBE717] px-3.5 text-xs font-black uppercase text-[#090909]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{t.directionsCta}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => handleCopyPhone('830 83 00 00')}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-neutral-200 px-3.5 text-xs font-bold dark:border-neutral-700"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{t.copyPhone}</span>
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-500 dark:text-[#EBE717]">
                {t.outletTag}
              </div>
              <h3 className="mt-0.5 font-display text-xl font-black uppercase text-neutral-950 dark:text-white sm:text-2xl">
                Futbolmania Outlet Badalona
              </h3>
              <dl className="mt-2.5 space-y-1 text-xs sm:text-sm">
                <div className="flex gap-2">
                  <dt className="font-bold text-neutral-500">{t.addressTitle}:</dt>
                  <dd>Bèlgica, 65, 08917 Badalona</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-bold text-neutral-500">{t.hoursTitle}:</dt>
                  <dd>L–V 16:00–20:30 · Sáb 10:30–14:30 / 16:00–20:30</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-bold text-neutral-500">{t.phoneTitle}:</dt>
                  <dd className="tabular-nums">830 83 00 00</dd>
                </div>
              </dl>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Futbolmania+Outlet+Belgica+65+Badalona"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#EBE717] px-3.5 text-xs font-black uppercase text-[#090909]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{t.directionsCta}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        </div>
      </section>

      <section className="rounded-2xl bg-[#090909] p-4 text-white sm:p-5">
        <div className="flex items-start gap-3">
          <Headset className="mt-0.5 h-5 w-5 shrink-0 text-[#EBE717] sm:h-6 sm:w-6" />
          <div className="flex-1">
            <h2 className="font-display text-xl font-black uppercase text-white sm:text-2xl">{t.supportTitle}</h2>
            <p className="mt-0.5 text-xs text-neutral-300 sm:text-sm">{t.supportDesc}</p>

            <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-neutral-300 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2">
                <Truck className="h-4 w-4 shrink-0 text-[#EBE717]" />
                <span>{t.logistics24h}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2">
                <Store className="h-4 w-4 shrink-0 text-[#EBE717]" />
                <span>{t.logisticsPickup}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2">
                <RotateCcw className="h-4 w-4 shrink-0 text-[#EBE717]" />
                <span>{t.logisticsReturns}</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="tel:830830000"
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#EBE717] px-3.5 font-display text-xs font-black uppercase text-[#090909] sm:text-sm"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{t.supportCallBtn}</span>
              </a>
              <a
                href="mailto:atencioncliente@futbolmania.com?subject=Consulta%20Futbolmania"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 text-xs font-bold text-white hover:border-[#EBE717]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{t.supportEmailBtn}</span>
              </a>
              <a
                href={`https://www.futbolmania.com/${langPrefix}/contact`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 text-xs font-bold text-white hover:border-[#EBE717]"
              >
                <span>{t.supportWebBtn}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className={`grid grid-cols-1 gap-3 ${isAdmin ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {isAdmin && (
          <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-black uppercase text-neutral-950 dark:text-white sm:text-xl">
                <Database className="h-4.5 w-4.5" />
                <span>{t.dbTitle}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                {t.dbSub}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDatabase}
              className="mt-3 inline-flex h-9 w-fit items-center gap-2 rounded-xl bg-neutral-950 px-3.5 text-xs font-black uppercase text-white dark:bg-[#EBE717] dark:text-[#090909]"
            >
              <Database className="h-3.5 w-3.5" />
              <span>{t.dbOpenBtn}</span>
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <h3 className="font-display text-lg font-black uppercase text-neutral-950 dark:text-white sm:text-xl">
            {t.themeTitle}
          </h3>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              { id: 'system' as const, label: t.themeSystem, icon: Monitor },
              { id: 'light' as const, label: t.themeLight, icon: Sun },
              { id: 'dark' as const, label: t.themeDark, icon: Moon },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTheme(opt.id)}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors ${
                    active
                      ? 'border-neutral-950 bg-[#EBE717] text-[#090909]'
                      : 'border-neutral-200 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <h3 className="font-display text-lg font-black uppercase text-neutral-950 dark:text-white sm:text-xl">
            {t.paymentMethodsTitle}
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200">
            {['Visa', 'Mastercard', 'Bizum', 'Apple Pay', 'Google Pay', 'PayPal'].map((method) => (
              <span
                key={method}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 dark:border-neutral-700 dark:bg-neutral-800/70"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
