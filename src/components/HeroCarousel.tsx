import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Lang, Translations } from '../data/i18n';

export interface PromoSlide {
  id: string;
  partnerBadge: string;
  eyebrow: Record<Lang, string>;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  cta: Record<Lang, string>;
  image: string;
  fallbackImage: string;
  filterAction: {
    category?: string;
    brand?: string;
    sort?: 'rec' | 'asc' | 'desc' | 'pct';
    query?: string;
  };
}

const SLIDES: PromoSlide[] = [
  {
    id: 'nike-mercurial-official',
    partnerBadge: 'NIKE FOOTBALL · PARTNER OFICIAL',
    eyebrow: {
      es: 'Nike Mercurial Superfly & Vapor · Top Ventas',
      ca: 'Nike Mercurial Superfly & Vapor · Top Vendes',
      en: 'Nike Mercurial Superfly & Vapor · Best Sellers',
    },
    title: {
      es: 'Nike Mercurial Elite AG-PRO',
      ca: 'Nike Mercurial Elite AG-PRO',
      en: 'Nike Mercurial Elite AG-PRO',
    },
    subtitle: {
      es: 'Placa Air Zoom y tracción explosiva en la colección oficial Nike de Futbolmania.',
      ca: 'Placa Air Zoom i tracció explosiva a la col·lecció oficial Nike de Futbolmania.',
      en: 'Air Zoom plate and explosive traction in Futbolmania’s official Nike range.',
    },
    cta: { es: 'Ver Nike Mercurial', ca: 'Veure Nike Mercurial', en: 'Shop Nike Mercurial' },
    image:
      'https://static.nike.com/a/images/f_auto,cs_srgb/w_1536,c_limit/47207456-2e2d-4b6e-b176-a8a7aed13a7b/mercurial-football-boots.jpg',
    fallbackImage: '/src/assets/images/product_football_boots_1797443341057.jpg',
    filterAction: { category: 'Botas', brand: 'Nike' },
  },
  {
    id: 'adidas-predator-espana',
    partnerBadge: 'ADIDAS · SELECCIÓN ESPAÑOLA & PREDATOR',
    eyebrow: {
      es: 'adidas Football · RFEF · UCL & Trionda 2026',
      ca: 'adidas Football · RFEF · UCL & Trionda 2026',
      en: 'adidas Football · Spain FA · UCL & Trionda 2026',
    },
    title: {
      es: 'España 26, Predator y Mundial Trionda',
      ca: 'Espanya 26, Predator i Mundial Trionda',
      en: 'Spain 26, Predator & Trionda Pack',
    },
    subtitle: {
      es: 'Equipaciones de Lamine Yamal y Pedri, guantes Predator Pro y balones oficiales.',
      ca: 'Equipacions de Lamine Yamal i Pedri, guants Predator Pro i pilotes oficials.',
      en: 'Official Spain kits, Predator Pro keeper gloves, and match balls.',
    },
    cta: { es: 'Explorar adidas', ca: 'Explorar adidas', en: 'Shop adidas' },
    image:
      'https://brand.assets.adidas.com/image/upload/f_auto,q_auto:best,fl_lossy/global_mp4_final_rush_football_fw26_launch_plp_boots_pack_statement_card_2_d_c3e5a87b39.jpg',
    fallbackImage: '/src/assets/images/hero_campaign_pitch_1797443341420.jpg',
    filterAction: { brand: 'adidas' },
  },
  {
    id: 'barcelona-nike-club',
    partnerBadge: 'FC BARCELONA × NIKE · BARCELONA STORE',
    eyebrow: {
      es: 'Ronda de Sant Pau 25 · Recogida gratis en 2h',
      ca: 'Ronda de Sant Pau 25 · Recollida gratis en 2h',
      en: 'Ronda de Sant Pau 25 · Free 2h Click & Collect',
    },
    title: {
      es: 'Colección Oficial FC Barcelona',
      ca: 'Col·lecció Oficial FC Barcelona',
      en: 'Official FC Barcelona Collection',
    },
    subtitle: {
      es: 'Camisetas Strike Dri-Fit, mochilas Academy y chanclas Victori One con EXTRA25.',
      ca: 'Samarretes Strike Dri-Fit, motxilles Academy i xancletes Victori One amb EXTRA25.',
      en: 'Strike Dri-Fit jerseys, Academy backpacks, and Victori One slides with EXTRA25.',
    },
    cta: { es: 'Ver FC Barcelona', ca: 'Veure FC Barcelona', en: 'Shop FC Barcelona' },
    image:
      'https://static.nike.com/a/images/w_1200,h_1200,c_fill,f_auto/341fdeed-734d-4a9b-b4c1-63179ef50865/image.png',
    fallbackImage: '/src/assets/images/product_football_jersey_1797443342513.jpg',
    filterAction: { query: 'barcelona' },
  },
  {
    id: 'puma-joma-reusch',
    partnerBadge: 'PUMA LALIGA · JOMA LNFS · REUSCH PRO',
    eyebrow: {
      es: 'Futbolmania · La tienda de fútbol más grande',
      ca: 'Futbolmania · La botiga de futbol més gran',
      en: 'Futbolmania · World’s Largest Football Store',
    },
    title: {
      es: 'Orbita LaLiga, Top Flex IN y Attrakt',
      ca: 'Orbita LaLiga, Top Flex IN i Attrakt',
      en: 'Orbita LaLiga, Top Flex IN & Attrakt',
    },
    subtitle: {
      es: 'Balones FIFA Quality Pro, zapatillas de sala Joma y látex alemán Reusch.',
      ca: 'Pilotes FIFA Quality Pro, sabatilles de sala Joma i làtex alemany Reusch.',
      en: 'FIFA Quality Pro match balls, Joma indoor shoes, and Reusch Pro latex.',
    },
    cta: { es: 'Ver catálogo completo', ca: 'Veure catàleg complet', en: 'Browse full catalog' },
    image: '/src/assets/images/hero_campaign_pitch_1797443341420.jpg',
    fallbackImage: '/src/assets/images/hero_campaign_pitch_1797443341420.jpg',
    filterAction: { sort: 'rec' },
  },
];

interface HeroCarouselProps {
  lang: Lang;
  t: Translations;
  onSelectPromo: (action: PromoSlide['filterAction']) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ lang, onSelectPromo }) => {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const pausedUntil = useRef<number>(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const goTo = (nextIdx: number) => {
    pausedUntil.current = Date.now() + 7000;
    setIndex((nextIdx + SLIDES.length) % SLIDES.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 40) {
      goTo(diff < 0 ? index + 1 : index - 1);
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-[#090909] text-white"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Campaign highlights"
    >
      <div
        className="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {SLIDES.map((slide) => (
          <div
            key={slide.id}
            className="relative flex min-h-[290px] min-w-full items-end sm:min-h-[350px] lg:min-h-[410px]"
          >
            <img
              src={slide.image}
              alt={slide.title[lang]}
              referrerPolicy="no-referrer"
              onError={(e) => {
                if (slide.fallbackImage && e.currentTarget.src !== new URL(slide.fallbackImage, window.location.origin).href) {
                  e.currentTarget.src = slide.fallbackImage;
                }
              }}
              className="absolute inset-0 h-full w-full object-cover object-center brightness-90"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/60 to-black/30 sm:bg-gradient-to-r sm:from-black/92 sm:via-black/62 sm:to-black/20"
              aria-hidden="true"
            />

            <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-11 pt-12 sm:px-6 lg:px-8 lg:pb-14">
              <div className="max-w-xl">
                <div className="inline-block rounded-md bg-white/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-white backdrop-blur-xs">
                  {slide.partnerBadge}
                </div>
                <div className="mt-2.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#EBE717]">
                  {slide.eyebrow[lang]}
                </div>
                <h1 className="mt-1.5 font-display text-4xl font-black uppercase leading-[0.94] tracking-tight text-white text-balance sm:text-5xl lg:text-6xl">
                  {slide.title[lang]}
                </h1>
                <p className="mt-2.5 max-w-md text-sm text-neutral-200 sm:text-base">
                  {slide.subtitle[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPromo(slide.filterAction)}
                  className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[#EBE717] px-5 font-display text-sm font-black uppercase tracking-wide text-[#090909] shadow-lg transition-transform active:scale-95"
                >
                  <span>{slide.cta[lang]}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto flex items-center gap-1.5">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-7 bg-[#EBE717]' : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous slide"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next slide"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
