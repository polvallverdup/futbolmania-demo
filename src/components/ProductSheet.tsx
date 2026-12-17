import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, Heart, MapPin, PackageCheck, Ruler, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import {
  PRODUCTS,
  formatEUR,
  getCategoryLabel,
  getDiscountPercent,
  getEffectivePrice,
  getPositionLabel,
  getProductName,
  getProductSizes,
  getProductSummary,
  getPublicPrice,
  getSocioPrice,
  getSportLabel,
  getVariantColor,
  getVariantLabel,
  getVariantNote,
  type Product,
  type ProductVariant,
} from '../data/catalog';
import type { Lang, Translations } from '../data/i18n';

interface ProductSheetProps {
  product: Product | null;
  lang: Lang;
  t: Translations;
  isMember: boolean;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onGoProfile: () => void;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, size: string | null) => void;
  onOpenProduct: (product: Product) => void;
  onToast: (message: string) => void;
}

const BOOT_SIZE_CHART = [
  { eu: '38', uk: '5', us: '5.5', cm: '24.0' },
  { eu: '39', uk: '5.5', us: '6.5', cm: '24.5' },
  { eu: '40', uk: '6', us: '7', cm: '25.0' },
  { eu: '41', uk: '7', us: '8', cm: '26.0' },
  { eu: '42', uk: '7.5', us: '8.5', cm: '26.5' },
  { eu: '43', uk: '8.5', us: '9.5', cm: '27.5' },
  { eu: '44', uk: '9', us: '10', cm: '28.0' },
  { eu: '45', uk: '10', us: '11', cm: '29.0' },
  { eu: '46', uk: '11', us: '12', cm: '30.0' },
];

const GLOVE_SIZE_CHART = [
  { size: '6', palmCm: '15.5 – 16.5' },
  { size: '7', palmCm: '17.0 – 18.0' },
  { size: '8', palmCm: '18.5 – 19.5' },
  { size: '9', palmCm: '20.0 – 21.0' },
  { size: '10', palmCm: '21.5 – 22.5' },
  { size: '11', palmCm: '23.0 – 24.0' },
  { size: '12', palmCm: '24.5 – 25.5' },
];

const APPAREL_SIZE_CHART = [
  { size: 'XS', chest: '82 – 88 cm', waist: '68 – 74 cm' },
  { size: 'S', chest: '88 – 96 cm', waist: '74 – 81 cm' },
  { size: 'M', chest: '96 – 104 cm', waist: '81 – 89 cm' },
  { size: 'L', chest: '104 – 112 cm', waist: '89 – 97 cm' },
  { size: 'XL', chest: '112 – 122 cm', waist: '97 – 107 cm' },
  { size: 'XXL', chest: '122 – 132 cm', waist: '107 – 117 cm' },
];

export const ProductSheet: React.FC<ProductSheetProps> = ({
  product,
  lang,
  t,
  isMember,
  isFavorite,
  onToggleFavorite,
  onGoProfile,
  onClose,
  onAddToCart,
  onOpenProduct,
  onToast,
}) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [copiedSku, setCopiedSku] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedSize(null);
    setShowGuide(false);
    setCopiedSku(false);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0 });
    }
  }, [product?.id]);

  const similarProducts = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter(
      (p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand),
    )
      .sort((a, b) => (a.category === product.category ? -1 : 1) - (b.category === product.category ? -1 : 1))
      .slice(0, 8);
  }, [product]);

  if (!product) return null;

  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const publicPrice = getPublicPrice(variant);
  const socioPrice = getSocioPrice(variant);
  const effectivePrice = getEffectivePrice(variant, isMember);
  const discount = getDiscountPercent(variant, isMember);
  const sizes = getProductSizes(product, lang);
  const hasMultipleVariants = product.variants.length > 1;
  const displayName = getProductName(product, lang);
  const displaySummary = getProductSummary(product, lang);
  const displayNote = getVariantNote(variant, lang);

  const handleCopySku = () => {
    navigator.clipboard?.writeText(variant.sku).catch(() => {});
    setCopiedSku(true);
    onToast(`${t.refLabel} ${variant.sku}`);
    setTimeout(() => setCopiedSku(false), 1800);
  };

  const handleAdd = () => {
    if (sizes.list.length > 0 && !selectedSize) {
      onToast(t.chooseSizeToast);
      return;
    }
    onAddToCart(product, variant, selectedSize);
  };

  const surfaceSummary =
    product.category === 'Fútbol sala'
      ? t.surfaceIn
      : product.category === 'Multitaco'
        ? t.surfaceTf
        : product.category === 'Botas'
          ? /ag/i.test(product.name)
            ? t.surfaceAg
            : t.surfaceFg
          : displaySummary;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="animate-backdrop-in absolute inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className="animate-sheet-in relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-[#111111] sm:rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={displayName}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{getCategoryLabel(product.category, lang)}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-pressed={isFavorite}
              aria-label="Favorite"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <Heart
                className={`h-5 w-5 ${
                  isFavorite ? 'fill-[#EBE717] text-[#090909] dark:text-[#EBE717]' : 'text-neutral-700 dark:text-neutral-200'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-6 pt-3 sm:px-6">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F4F4F0] dark:bg-neutral-900">
            <img
              src={product.image}
              alt={`${product.brand} ${displayName}`}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const fallback = product.fallbackImage;
                if (fallback && e.currentTarget.src !== new URL(fallback, window.location.origin).href) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="h-full w-full object-contain p-5"
            />
            {discount > 0 && (
              <span className="absolute left-3 top-3 rounded-md bg-[#EBE717] px-2.5 py-1 font-display text-sm font-black text-[#090909] tabular-nums">
                -{discount}%
              </span>
            )}
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySku}
                  className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2.5 py-1 font-mono-sku text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
                >
                  <span>
                    {t.refLabel} {variant.sku}
                  </span>
                  {copiedSku ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {variant.skuVerified ? t.verifiedSkuTag : t.catalogRefTag}
                </span>
              </div>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {getVariantColor(variant, lang)}
              </span>
            </div>

            <h2 className="mt-2 font-display text-3xl font-black uppercase leading-tight tracking-tight text-neutral-950 dark:text-white">
              {displayName}
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {displayNote || displaySummary}
            </p>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-black text-neutral-950 tabular-nums dark:text-[#EBE717]">
                {formatEUR(effectivePrice, lang)}
              </span>
              {effectivePrice < variant.price && (
                <span className="text-base text-neutral-400 line-through tabular-nums">
                  {formatEUR(variant.price, lang)}
                </span>
              )}
              {isMember && socioPrice != null && socioPrice < publicPrice && (
                <span className="text-xs font-semibold text-neutral-500 tabular-nums dark:text-neutral-400">
                  PVP {formatEUR(publicPrice, lang)}
                </span>
              )}
            </div>

            {socioPrice != null && (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-[#090909] px-4 py-3 text-white dark:border-neutral-800">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#EBE717]" />
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#EBE717]">
                      {t.memberPriceLabel}: <span className="text-sm font-black tabular-nums">{formatEUR(socioPrice, lang)}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-neutral-300">
                      {isMember ? t.socioBoxActive : t.socioBoxInactive}
                    </p>
                  </div>
                </div>
                {!isMember && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoProfile();
                    }}
                    className="shrink-0 rounded-lg bg-[#EBE717] px-3 py-1.5 text-xs font-black uppercase tracking-wide text-[#090909]"
                  >
                    {t.socioBoxCta}
                  </button>
                )}
              </div>
            )}
          </div>

          {hasMultipleVariants && (
            <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                <span>{t.colorOptionLabel}</span>
                <span className="text-neutral-950 dark:text-white">{getVariantLabel(variant, lang)}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((v, idx) => {
                  const active = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-all ${
                        active
                          ? 'border-neutral-950 bg-neutral-950 text-white dark:border-[#EBE717] dark:bg-[#EBE717] dark:text-[#090909]'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/20 dark:border-white/30"
                        style={{ backgroundColor: v.hex }}
                      />
                      <span>{getVariantLabel(v, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sizes.list.length > 0 && (
            <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                  {t.sizeLabel} ({sizes.unit})
                </span>
                <button
                  type="button"
                  onClick={() => setShowGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-900 underline underline-offset-4 dark:text-[#EBE717]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>{t.sizeGuideLink}</span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showGuide ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {sizes.list.map((s) => {
                  const active = selectedSize === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      aria-pressed={active}
                      className={`h-11 rounded-lg border text-sm font-bold tabular-nums transition-all active:scale-95 ${
                        active
                          ? 'border-neutral-950 bg-[#EBE717] text-[#090909]'
                          : 'border-neutral-200 bg-white text-neutral-900 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>

              {showGuide && (
                <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs dark:border-neutral-800 dark:bg-neutral-900">
                  <div className="font-bold text-neutral-900 dark:text-white">{t.sizeGuideTitle}</div>
                  {sizes.guideType === 'boots' && (
                    <table className="mt-2 w-full text-left tabular-nums">
                      <thead>
                        <tr className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-700">
                          <th className="py-1">EU</th>
                          <th className="py-1">UK</th>
                          <th className="py-1">US</th>
                          <th className="py-1">CM</th>
                        </tr>
                      </thead>
                      <tbody>
                        {BOOT_SIZE_CHART.map((row) => (
                          <tr key={row.eu} className="border-b border-neutral-100 dark:border-neutral-800">
                            <td className="py-1 font-bold">{row.eu}</td>
                            <td className="py-1">{row.uk}</td>
                            <td className="py-1">{row.us}</td>
                            <td className="py-1">{row.cm} cm</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  {sizes.guideType === 'gloves' && (
                    <table className="mt-2 w-full text-left tabular-nums">
                      <thead>
                        <tr className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-700">
                          <th className="py-1">{t.sizeLabel}</th>
                          <th className="py-1">{t.sizeGuidePalm}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {GLOVE_SIZE_CHART.map((row) => (
                          <tr key={row.size} className="border-b border-neutral-100 dark:border-neutral-800">
                            <td className="py-1 font-bold">{row.size}</td>
                            <td className="py-1">{row.palmCm} cm</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  {sizes.guideType === 'apparel' && (
                    <table className="mt-2 w-full text-left tabular-nums">
                      <thead>
                        <tr className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-700">
                          <th className="py-1">{t.sizeLabel}</th>
                          <th className="py-1">{t.sizeGuideChest}</th>
                          <th className="py-1">{t.sizeGuideWaist}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {APPAREL_SIZE_CHART.map((row) => (
                          <tr key={row.size} className="border-b border-neutral-100 dark:border-neutral-800">
                            <td className="py-1 font-bold">{row.size}</td>
                            <td className="py-1">{row.chest}</td>
                            <td className="py-1">{row.waist}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
              {t.storeAvailability}
            </h3>
            <div className="mt-2.5 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center justify-between py-2.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-100">
                  <MapPin className="h-4 w-4 text-neutral-500" />
                  <span>{t.bcnStoreName}</span>
                </div>
                <span className="font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                  {variant.stock.barcelona} {t.inStockUnits} · {t.pickupReady2h}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-100">
                  <MapPin className="h-4 w-4 text-neutral-500" />
                  <span>{t.bdnStoreName}</span>
                </div>
                <span className="font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                  {variant.stock.badalona} {t.inStockUnits}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-100">
                  <PackageCheck className="h-4 w-4 text-neutral-500" />
                  <span>{t.onlineWarehouse}</span>
                </div>
                <span className="font-bold text-neutral-700 tabular-nums dark:text-neutral-300">
                  {variant.stock.online} {t.inStockUnits}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
              {t.productDetails}
            </h3>
            <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-neutral-500 dark:text-neutral-400">{t.refDetailLabel}</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-mono-sku font-bold text-neutral-950 dark:text-white">
                  <span>{variant.sku}</span>
                  <button
                    type="button"
                    onClick={handleCopySku}
                    aria-label={`${t.refLabel} ${variant.sku}`}
                    className="inline-flex items-center rounded bg-neutral-100 p-1 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
                  >
                    {copiedSku ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500 dark:text-neutral-400">{t.sportLabel}</dt>
                <dd className="mt-0.5 font-semibold text-neutral-950 dark:text-white">
                  {product.sports.map((sp) => getSportLabel(sp, lang)).join(' · ')}
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500 dark:text-neutral-400">{t.positionLabel}</dt>
                <dd className="mt-0.5 font-semibold text-neutral-950 dark:text-white">
                  {product.positions.map((pos) => getPositionLabel(pos, lang)).join(' · ')}
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500 dark:text-neutral-400">{t.surfaceLabel}</dt>
                <dd className="mt-0.5 font-semibold text-neutral-950 dark:text-white">{surfaceSummary}</dd>
              </div>
            </dl>
          </div>

          {similarProducts.length > 0 && (
            <div className="mt-6 border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <h3 className="font-display text-lg font-black uppercase tracking-tight text-neutral-950 dark:text-white">
                {t.similarProducts}
              </h3>
              <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-2">
                {similarProducts.map((sim) => {
                  const simV = sim.variants[0];
                  const simPrice = getPublicPrice(simV);
                  const simName = getProductName(sim, lang);
                  return (
                    <button
                      key={sim.id}
                      type="button"
                      onClick={() => onOpenProduct(sim)}
                      className="w-36 shrink-0 rounded-xl border border-neutral-200 bg-white p-2.5 text-left transition-transform hover:-translate-y-0.5 dark:border-neutral-800 dark:bg-neutral-900"
                    >
                      <div className="aspect-square w-full overflow-hidden rounded-lg bg-[#F4F4F0] dark:bg-neutral-800">
                        <img
                          src={sim.image}
                          alt={simName}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const fallback = sim.fallbackImage;
                            if (fallback && e.currentTarget.src !== new URL(fallback, window.location.origin).href) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className="h-full w-full object-contain p-2"
                        />
                      </div>
                      <div className="mt-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        {sim.brand}
                      </div>
                      <div className="line-clamp-2 text-xs font-semibold text-neutral-950 dark:text-white">
                        {simName}
                      </div>
                      <div className="mt-1 text-xs font-extrabold tabular-nums text-neutral-950 dark:text-[#EBE717]">
                        {formatEUR(simPrice, lang)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-neutral-200 bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] dark:border-neutral-800 dark:bg-[#111111] sm:px-6">
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#EBE717] font-display text-base font-black uppercase tracking-wide text-[#090909] shadow-sm transition-transform active:scale-[0.98]"
          >
            <ShoppingBag className="h-5 w-5" />
            <span>{t.addToBag}</span>
            <span className="tabular-nums">· {formatEUR(effectivePrice, lang)}</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
