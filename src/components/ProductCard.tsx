import React from 'react';
import { Heart } from 'lucide-react';
import {
  formatEUR,
  getProductName,
  getProductSummary,
  getPublicPrice,
  type Product,
} from '../data/catalog';
import type { Lang, Translations } from '../data/i18n';

interface ProductCardProps {
  product: Product;
  lang: Lang;
  t: Translations;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onOpen: (product: Product) => void;
  showBestSellerBadge?: boolean;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  lang,
  t,
  isFavorite,
  onToggleFavorite,
  onOpen,
  showBestSellerBadge = false,
  className = '',
}) => {
  const primary = product.variants[0];
  const publicPrice = getPublicPrice(primary);
  const publicDiscount =
    primary.salePrice != null && primary.salePrice < primary.price
      ? Math.round((1 - primary.salePrice / primary.price) * 100)
      : 0;
  const hasVariants = product.variants.length > 1;
  const displayName = getProductName(product, lang);
  const displaySummary = getProductSummary(product, lang);

  return (
    <article
      className={`animate-card-in group flex flex-col text-left transition-all duration-200 hover:-translate-y-1 ${className}`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F4F0] transition-shadow duration-200 group-hover:shadow-md dark:bg-neutral-900">
        <button
          type="button"
          onClick={() => onOpen(product)}
          className="block h-full w-full focus-visible:outline-2 focus-visible:outline-[#EBE717]"
          aria-label={`${product.brand} ${displayName}`}
        >
          <img
            src={product.image}
            alt={`${product.brand} ${displayName}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const fallback = product.fallbackImage;
              if (fallback && e.currentTarget.src !== new URL(fallback, window.location.origin).href) {
                e.currentTarget.src = fallback;
              }
            }}
            className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />
        </button>

        {publicDiscount > 0 ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-[#EBE717] px-2 py-0.5 font-display text-xs font-black tracking-wide text-[#090909] tabular-nums">
            -{publicDiscount}%
          </span>
        ) : showBestSellerBadge || product.isBestSeller ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-[#090909] px-2 py-0.5 font-display text-[11px] font-black tracking-wide text-[#EBE717]">
            {t.bestSellerBadge}
          </span>
        ) : null}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
          className="absolute right-1.5 top-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-neutral-900 backdrop-blur-sm transition-transform active:scale-90 dark:bg-neutral-950/75 dark:text-white"
        >
          <Heart
            className={`h-4.5 w-4.5 transition-all duration-200 ${
              isFavorite ? 'animate-pop fill-[#EBE717] text-[#090909] dark:text-[#EBE717]' : 'text-neutral-700 dark:text-neutral-200'
            }`}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onOpen(product)}
        className="mt-2.5 flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-[#EBE717]"
      >
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          <span className="truncate">{product.brand}</span>
        </div>

        <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-neutral-950 dark:text-neutral-100">
          {displayName}
        </h3>

        <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="truncate">{displaySummary}</span>
          {hasVariants && (
            <span className="inline-flex shrink-0 items-center gap-1" aria-label={`${product.variants.length} ${t.colorOptionLabel}`}>
              {product.variants.slice(0, 4).map((v) => (
                <span
                  key={v.sku}
                  className="h-2.5 w-2.5 rounded-full border border-black/20 dark:border-white/25"
                  style={{ backgroundColor: v.hex }}
                />
              ))}
            </span>
          )}
        </div>

        <div className="mt-auto pt-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              className={`text-base font-extrabold tabular-nums ${
                publicDiscount > 0 ? 'text-neutral-950 dark:text-[#EBE717]' : 'text-neutral-950 dark:text-white'
              }`}
            >
              {formatEUR(publicPrice, lang)}
            </span>
            {publicPrice < primary.price && (
              <span className="text-xs text-neutral-400 line-through tabular-nums">
                {formatEUR(primary.price, lang)}
              </span>
            )}
          </div>
          {primary.promoCode && primary.salePrice != null && (
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              {t.promoHint} {primary.promoCode}
            </div>
          )}
        </div>
      </button>
    </article>
  );
};
