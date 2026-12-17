import catalogData from './catalogData.json' with { type: 'json' };
import type { Lang } from './i18n';

export interface LocalizedText {
  es: string;
  ca: string;
  en: string;
}

export interface ProductStock {
  barcelona: number;
  badalona: number;
  online: number;
}

export interface ProductVariant {
  sku: string;
  skuVerified?: boolean;
  label: string;
  labelI18n?: LocalizedText;
  color: string;
  colorI18n?: LocalizedText;
  hex: string;
  price: number;
  salePrice: number | null;
  memberPrice: number | null;
  promoCode: string | null;
  note: string;
  noteI18n?: LocalizedText;
  stock: ProductStock;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  name: string;
  nameI18n?: LocalizedText;
  category: string;
  summary: string;
  summaryI18n?: LocalizedText;
  image: string;
  fallbackImage?: string;
  isBestSeller?: boolean;
  sports: string[];
  positions: string[];
  variants: ProductVariant[];
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  brand: string;
  variantLabel: string;
  size: string | null;
  qty: number;
  unitPrice: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  userId?: string | null;
  status: 'confirmado' | 'preparando' | 'listo_recogida';
  deliveryType: 'shipping' | 'pickup_bcn' | 'pickup_bdn';
  paymentMethod: string;
  promoCode: string | null;
  discountAmount: number;
  shippingCost: number;
  total: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  items: OrderItem[];
}

export const PRODUCTS: Product[] = catalogData.products as Product[];
export const ACCESSORY_TYPES: string[] = catalogData.accessoryTypes as string[];
export const ALL_BRANDS: string[] = catalogData.brands as string[];
export const ALL_TEAMS: string[] = catalogData.teams as string[];

export const PROMO_CODES: Record<string, { discountPct: number; minTotal: number }> = {
  EXTRA15: { discountPct: 15, minTotal: 30 },
  EXTRA20: { discountPct: 20, minTotal: 60 },
  EXTRA25: { discountPct: 25, minTotal: 90 },
  BLACKW2: { discountPct: 20, minTotal: 40 },
};

const CATEGORY_TRANSLATIONS: Record<string, LocalizedText> = {
  Balones: { es: 'Balones', ca: 'Pilotes', en: 'Balls' },
  Botas: { es: 'Botas', ca: 'Botes', en: 'Boots' },
  Multitaco: { es: 'Multitaco', ca: 'Multitac', en: 'Turf Boots' },
  'Fútbol sala': { es: 'Fútbol sala', ca: 'Futbol sala', en: 'Futsal' },
  Camisetas: { es: 'Camisetas', ca: 'Samarretes', en: 'Jerseys' },
  Ropa: { es: 'Ropa', ca: 'Roba', en: 'Apparel' },
  Porteros: { es: 'Porteros', ca: 'Porters', en: 'Goalkeepers' },
  Espinilleras: { es: 'Espinilleras', ca: 'Canyelleres', en: 'Shinguards' },
  Accesorios: { es: 'Accesorios', ca: 'Accessoris', en: 'Accessories' },
};

const SPORT_TRANSLATIONS: Record<string, LocalizedText> = {
  'Fútbol 11': { es: 'Fútbol 11', ca: 'Futbol 11', en: '11-a-side Football' },
  'Fútbol sala': { es: 'Fútbol sala', ca: 'Futbol sala', en: 'Futsal' },
  'Fútbol femenino': { es: 'Fútbol femenino', ca: 'Futbol femení', en: "Women's Football" },
};

const POSITION_TRANSLATIONS: Record<string, LocalizedText> = {
  Todas: { es: 'Todas', ca: 'Totes', en: 'All positions' },
  Portero: { es: 'Portero', ca: 'Porter', en: 'Goalkeeper' },
  Defensa: { es: 'Defensa', ca: 'Defensa', en: 'Defender' },
  Centrocampista: { es: 'Centrocampista', ca: 'Migcampista', en: 'Midfielder' },
  Delantero: { es: 'Delantero', ca: 'Davanter', en: 'Forward' },
};

export function getProductName(p: Product, lang: Lang): string {
  return p.nameI18n?.[lang] || p.name;
}

export function getProductSummary(p: Product, lang: Lang): string {
  return p.summaryI18n?.[lang] || p.summary;
}

export function getCategoryLabel(category: string, lang: Lang): string {
  return CATEGORY_TRANSLATIONS[category]?.[lang] || category;
}

export function getSportLabel(sport: string, lang: Lang): string {
  return SPORT_TRANSLATIONS[sport]?.[lang] || sport;
}

export function getPositionLabel(position: string, lang: Lang): string {
  return POSITION_TRANSLATIONS[position]?.[lang] || position;
}

export function getVariantLabel(v: ProductVariant, lang: Lang): string {
  return v.labelI18n?.[lang] || v.label;
}

export function getVariantColor(v: ProductVariant, lang: Lang): string {
  return v.colorI18n?.[lang] || v.color;
}

export function getVariantNote(v: ProductVariant, lang: Lang): string {
  return v.noteI18n?.[lang] || v.note;
}

// Public storefront price (no socio discount shown in home/menus)
export function getPublicPrice(variant: ProductVariant): number {
  if (variant.salePrice != null && variant.salePrice < variant.price) {
    return variant.salePrice;
  }
  return variant.price;
}

// Socio / member price (displayed inside article detail & applied in bag when member)
export function getSocioPrice(variant: ProductVariant): number | null {
  if (variant.memberPrice != null && variant.memberPrice < getPublicPrice(variant)) {
    return variant.memberPrice;
  }
  return null;
}

// Effective checkout price (respects active socio session or promo discount)
export function getEffectivePrice(variant: ProductVariant, isMember = false): number {
  if (isMember && variant.memberPrice != null) {
    return variant.salePrice != null
      ? Math.min(variant.salePrice, variant.memberPrice)
      : variant.memberPrice;
  }
  if (variant.salePrice != null) return variant.salePrice;
  return variant.price;
}

export function getDiscountPercent(variant: ProductVariant, isMember = false): number {
  const effective = getEffectivePrice(variant, isMember);
  if (effective < variant.price) {
    return Math.round((1 - effective / variant.price) * 100);
  }
  return 0;
}

export function getProductSizes(
  product: Product,
  lang: Lang = 'es',
): { list: string[]; unit: string; guideType: 'boots' | 'gloves' | 'apparel' | null } {
  const txt = `${product.name} ${product.summary}`.toLowerCase();
  const unitSize = lang === 'en' ? 'Size' : 'Talla';
  if (product.category === 'Botas' || product.category === 'Multitaco' || product.category === 'Fútbol sala') {
    const list: string[] = [];
    for (let s = 38; s <= 48; s++) list.push(String(s));
    return { list, unit: 'EU', guideType: 'boots' };
  }
  if (product.category === 'Porteros' && /guantes|predator|copa|attrakt|reusch/.test(txt) && !/pantal|short|malla/.test(txt)) {
    return { list: ['6', '7', '8', '9', '10', '11', '12'], unit: unitSize, guideType: 'gloves' };
  }
  if (product.category === 'Camisetas' || product.category === 'Ropa' || (product.category === 'Porteros' && /pantal|short|malla/.test(txt))) {
    return { list: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], unit: unitSize, guideType: 'apparel' };
  }
  if (/guantes/.test(txt)) {
    return { list: ['S', 'M', 'L', 'XL'], unit: unitSize, guideType: 'gloves' };
  }
  return { list: [], unit: '', guideType: null };
}

export function formatEUR(amount: number, locale = 'es'): string {
  const intlLoc = locale === 'ca' ? 'ca-ES' : locale === 'en' ? 'en-GB' : 'es-ES';
  return `${amount.toLocaleString(intlLoc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}
