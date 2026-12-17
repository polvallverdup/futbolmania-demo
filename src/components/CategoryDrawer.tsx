import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Flame, Search, Sparkles, Tag, X } from 'lucide-react';
import { getCategoryLabel } from '../data/catalog';
import type { Lang, Translations } from '../data/i18n';
import { FutbolmaniaWordmark } from './BrandMark';

export interface DrawerFilterAction {
  category?: string;
  brand?: string;
  query?: string;
  sort?: 'rec' | 'asc' | 'desc' | 'pct';
}

interface CategoryDrawerProps {
  open: boolean;
  lang: Lang;
  t: Translations;
  categoryCounts: Record<string, number>;
  onClose: () => void;
  onSelectFilter: (filter: DrawerFilterAction) => void;
}

interface DrawerSection {
  id: string;
  category?: string;
  label: Record<Lang, string>;
  countKey?: string;
  subLinks: Array<{ label: Record<Lang, string>; filter: DrawerFilterAction }>;
}

const DRAWER_SECTIONS: DrawerSection[] = [
  {
    id: 'botas',
    category: 'Botas',
    countKey: 'Botas',
    label: { es: 'Botas de fútbol', ca: 'Botes de futbol', en: 'Football Boots' },
    subLinks: [
      { label: { es: 'Césped natural (FG)', ca: 'Gespa natural (FG)', en: 'Firm Ground (FG)' }, filter: { category: 'Botas', query: 'FG' } },
      { label: { es: 'Césped artificial (AG)', ca: 'Gespa artificial (AG)', en: 'Artificial Grass (AG)' }, filter: { category: 'Botas', query: 'AG' } },
      { label: { es: 'Multitaco (Turf / TF)', ca: 'Multitac (Turf / TF)', en: 'Turf (TF)' }, filter: { category: 'Multitaco' } },
      { label: { es: 'Nike Mercurial', ca: 'Nike Mercurial', en: 'Nike Mercurial' }, filter: { category: 'Botas', query: 'Mercurial' } },
      { label: { es: 'Todas las botas', ca: 'Totes les botes', en: 'All boots' }, filter: { category: 'Botas' } },
    ],
  },
  {
    id: 'futsal',
    category: 'Fútbol sala',
    countKey: 'Fútbol sala',
    label: { es: 'Fútbol sala (IN)', ca: 'Futbol sala (IN)', en: 'Futsal (IN)' },
    subLinks: [
      { label: { es: 'Joma Top Flex', ca: 'Joma Top Flex', en: 'Joma Top Flex' }, filter: { category: 'Fútbol sala', brand: 'Joma' } },
      { label: { es: 'Puma Truco & otras', ca: 'Puma Truco i altres', en: 'Puma Truco & more' }, filter: { category: 'Fútbol sala', query: 'Truco' } },
      { label: { es: 'Todo fútbol sala', ca: 'Tot futbol sala', en: 'All futsal' }, filter: { category: 'Fútbol sala' } },
    ],
  },
  {
    id: 'camisetas',
    category: 'Camisetas',
    countKey: 'Camisetas',
    label: { es: 'Camisetas y Equipos', ca: 'Samarretes i Equips', en: 'Jerseys & Teams' },
    subLinks: [
      { label: { es: 'Selección Española 26', ca: 'Selecció Espanyola 26', en: 'Spain 26' }, filter: { category: 'Camisetas', query: 'españa' } },
      { label: { es: 'FC Barcelona', ca: 'FC Barcelona', en: 'FC Barcelona' }, filter: { query: 'barcelona' } },
      { label: { es: 'Real Madrid', ca: 'Real Madrid', en: 'Real Madrid' }, filter: { query: 'real madrid' } },
      { label: { es: 'Brasil y selecciones', ca: 'Brasil i seleccions', en: 'Brazil & National Teams' }, filter: { category: 'Camisetas', query: 'brasil' } },
      { label: { es: 'Todas las camisetas', ca: 'Totes les samarretes', en: 'All jerseys' }, filter: { category: 'Camisetas' } },
    ],
  },
  {
    id: 'balones',
    category: 'Balones',
    countKey: 'Balones',
    label: { es: 'Balones oficiales', ca: 'Pilotes oficials', en: 'Official Footballs' },
    subLinks: [
      { label: { es: 'Mundial 2026 Trionda', ca: 'Mundial 2026 Trionda', en: 'World Cup 26 Trionda' }, filter: { category: 'Balones', query: 'trionda' } },
      { label: { es: 'UEFA Champions League', ca: 'UEFA Champions League', en: 'UEFA Champions League' }, filter: { category: 'Balones', query: 'ucl' } },
      { label: { es: 'Puma LaLiga / Premier', ca: 'Puma LaLiga / Premier', en: 'Puma LaLiga / Premier' }, filter: { category: 'Balones', brand: 'Puma' } },
      { label: { es: 'Todos los balones', ca: 'Totes les pilotes', en: 'All footballs' }, filter: { category: 'Balones' } },
    ],
  },
  {
    id: 'porteros',
    category: 'Porteros',
    countKey: 'Porteros',
    label: { es: 'Porteros', ca: 'Porters', en: 'Goalkeepers' },
    subLinks: [
      { label: { es: 'Guantes adidas Predator / Copa', ca: 'Guants adidas Predator / Copa', en: 'adidas Predator / Copa Gloves' }, filter: { category: 'Porteros', brand: 'adidas' } },
      { label: { es: 'Guantes y ropa Reusch', ca: 'Guants i roba Reusch', en: 'Reusch Gloves & Gear' }, filter: { category: 'Porteros', brand: 'Reusch' } },
      { label: { es: 'Protección y mallas GK', ca: 'Protecció i malles GK', en: 'Padded GK Apparel' }, filter: { category: 'Porteros' } },
    ],
  },
  {
    id: 'ropa',
    category: 'Ropa',
    countKey: 'Ropa',
    label: { es: 'Ropa de fútbol y Originals', ca: 'Roba de futbol i Originals', en: 'Apparel & Originals' },
    subLinks: [
      { label: { es: 'Chaquetas Originals', ca: 'Jaquetes Originals', en: 'Originals Jackets' }, filter: { category: 'Ropa', query: 'chaqueta' } },
      { label: { es: 'Pantalones entrenamiento', ca: 'Pantalons entrenament', en: 'Training Pants' }, filter: { category: 'Ropa', query: 'pantalón' } },
    ],
  },
  {
    id: 'espinilleras',
    category: 'Espinilleras',
    countKey: 'Espinilleras',
    label: { es: 'Espinilleras', ca: 'Canyelleres', en: 'Shin Guards' },
    subLinks: [
      { label: { es: 'Nike Mercurial Lite / adidas Tiro', ca: 'Nike Mercurial Lite / adidas Tiro', en: 'Nike Mercurial Lite / adidas Tiro' }, filter: { category: 'Espinilleras' } },
    ],
  },
  {
    id: 'accesorios',
    category: 'Accesorios',
    countKey: 'Accesorios',
    label: { es: 'Accesorios y equipamiento', ca: 'Accessoris i equipament', en: 'Accessories & Equipment' },
    subLinks: [
      { label: { es: 'Mochilas y bolsas', ca: 'Motxilles i bosses', en: 'Backpacks & Bags' }, filter: { category: 'Accesorios', query: 'mochila' } },
      { label: { es: 'Gorras y gorros', ca: 'Gorres i barrets', en: 'Caps & Bucket Hats' }, filter: { category: 'Accesorios', query: 'gorra' } },
      { label: { es: 'Chanclas Adilette / Victori', ca: 'Xancletes Adilette / Victori', en: 'Slides' }, filter: { category: 'Accesorios', query: 'chanclas' } },
      { label: { es: 'Todos los accesorios', ca: 'Tots els accessoris', en: 'All accessories' }, filter: { category: 'Accesorios' } },
    ],
  },
];

export const CategoryDrawer: React.FC<CategoryDrawerProps> = ({
  open,
  lang,
  t,
  categoryCounts,
  onClose,
  onSelectFilter,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ botas: true, camisetas: true });

  if (!open) return null;

  const choose = (filter: DrawerFilterAction) => {
    onSelectFilter(filter);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="animate-backdrop-in absolute inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.drawerTitle}
        className="animate-drawer-in relative z-10 flex h-full w-[min(360px,88vw)] flex-col overflow-hidden bg-white shadow-2xl dark:bg-[#0D0D0D]"
      >
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#090909] px-4 py-3.5 text-white">
          <FutbolmaniaWordmark className="text-xl" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <div className="font-display text-lg font-black uppercase tracking-tight text-neutral-950 dark:text-white">
            {t.drawerTitle}
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{t.drawerSub}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          <div className="grid grid-cols-1 gap-1.5 border-b border-neutral-200 pb-3 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => choose({ sort: 'rec' })}
              className="flex items-center justify-between rounded-xl bg-[#EBE717] px-3.5 py-2.5 text-left text-xs font-black uppercase tracking-wide text-[#090909] transition-transform active:scale-[0.98]"
            >
              <span className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                {t.drawerQuickAll}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => choose({ sort: 'pct' })}
              className="flex items-center justify-between rounded-xl bg-[#090909] px-3.5 py-2.5 text-left text-xs font-black uppercase tracking-wide text-[#EBE717] transition-transform active:scale-[0.98] dark:bg-neutral-800"
            >
              <span className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                {t.drawerOffers}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => choose({ query: 'mercurial' })}
              className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-left text-xs font-bold text-neutral-900 transition-colors hover:border-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
            >
              <span className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-500" />
                {t.drawerBestSellers}
              </span>
              <ChevronRight className="h-4 w-4 text-neutral-400" />
            </button>
          </div>

          <div className="mt-2.5 space-y-1">
            {DRAWER_SECTIONS.map((sec) => {
              const isOpen = !!expanded[sec.id];
              const count = sec.countKey ? categoryCounts[sec.countKey] || 0 : 0;
              const title = sec.category ? getCategoryLabel(sec.category, lang) : sec.label[lang];
              return (
                <div
                  key={sec.id}
                  className="overflow-hidden rounded-xl border border-neutral-100 bg-white dark:border-neutral-800/80 dark:bg-neutral-900/50"
                >
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => ({ ...prev, [sec.id]: !prev[sec.id] }))}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/70"
                  >
                    <div>
                      <span className="font-display text-base font-black uppercase tracking-tight text-neutral-950 dark:text-white">
                        {sec.label[lang] || title}
                      </span>
                      {count > 0 && (
                        <span className="ml-2 text-[11px] font-semibold text-neutral-400 tabular-nums">
                          ({count})
                        </span>
                      )}
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-neutral-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-neutral-950 dark:text-[#EBE717]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="space-y-0.5 border-t border-neutral-100 bg-neutral-50/70 px-2 py-1.5 dark:border-neutral-800 dark:bg-neutral-950/60">
                      {sec.subLinks.map((sub) => (
                        <button
                          key={sub.label.es}
                          type="button"
                          onClick={() => choose(sub.filter)}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-neutral-700 transition-colors hover:bg-[#EBE717]/30 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                        >
                          <span>{sub.label[lang]}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl bg-neutral-100 p-3.5 dark:bg-neutral-900">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 dark:text-[#EBE717]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.brandStores}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['Nike', 'adidas', 'Puma', 'Joma', 'Reusch', 'Futbolmania'].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => choose({ brand: b })}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-bold text-neutral-900 transition-colors hover:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
