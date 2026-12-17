import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Minus, Plus, Store, Trash2, Truck, X } from 'lucide-react';
import {
  PROMO_CODES,
  formatEUR,
  getEffectivePrice,
  getProductName,
  getVariantLabel,
  type OrderRecord,
  type Product,
  type ProductVariant,
} from '../data/catalog';
import type { Lang, Translations } from '../data/i18n';

export interface CartLine {
  product: Product;
  variant: ProductVariant;
  size: string | null;
  qty: number;
}

export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface CartSheetProps {
  open: boolean;
  lang: Lang;
  t: Translations;
  isMember: boolean;
  authToken: string | null;
  lines: CartLine[];
  profile: CustomerProfile;
  onClose: () => void;
  onUpdateQty: (idx: number, delta: number) => void;
  onRemoveLine: (idx: number) => void;
  onClearCart: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onGoCatalog: () => void;
  onGoOrders: () => void;
  onToast: (msg: string) => void;
}

const PAYMENT_OPTIONS = [
  'Tarjeta Bancaria (Visa / Mastercard)',
  'Bizum',
  'Apple Pay',
  'Google Pay',
  'PayPal',
  'Pago en Tienda',
];

export const CartSheet: React.FC<CartSheetProps> = ({
  open,
  lang,
  t,
  isMember,
  authToken,
  lines,
  profile,
  onClose,
  onUpdateQty,
  onRemoveLine,
  onClearCart,
  onOrderCreated,
  onGoCatalog,
  onGoOrders,
  onToast,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [deliveryType, setDeliveryType] = useState<'shipping' | 'pickup_bcn' | 'pickup_bdn'>('shipping');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0]);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
    setAddress(profile.address);
  }, [profile]);

  if (!open) return null;

  const subtotal = lines.reduce((sum, l) => sum + getEffectivePrice(l.variant, isMember) * l.qty, 0);
  const promo = appliedCode && PROMO_CODES[appliedCode] ? PROMO_CODES[appliedCode] : null;
  const discountAmount = promo && subtotal >= promo.minTotal ? Number(((subtotal * promo.discountPct) / 100).toFixed(2)) : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingCost = deliveryType === 'shipping' && afterDiscount < 50 && lines.length > 0 ? 4.95 : 0;
  const total = Number((afterDiscount + shippingCost).toFixed(2));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const match = PROMO_CODES[code];
    if (!match || subtotal < match.minTotal) {
      onToast(t.invalidCode);
      return;
    }
    setAppliedCode(code);
    onToast(`${t.codeApplied}: ${code} (-${match.discountPct}%)`);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'fetch',
      };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          items: lines.map((l) => ({
            productId: l.product.id,
            sku: l.variant.sku,
            size: l.size,
            qty: l.qty,
          })),
          deliveryType,
          paymentMethod,
          promoCode: appliedCode,
          customer: { name, email, phone, address },
        }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'Error al procesar el pedido.');
        setSubmitting(false);
        return;
      }
      setConfirmedOrder(data.order);
      onOrderCreated(data.order);
      onClearCart();
      setAppliedCode(null);
      setPromoInput('');
    } catch {
      setErrorMsg('Error de conexión con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-4">
      <div className="animate-backdrop-in absolute inset-0 bg-black/65 backdrop-blur-xs" onClick={handleClose} aria-hidden="true" />

      <aside
        className="animate-sheet-in relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-[#111111] sm:rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={t.bagTitle}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3.5 dark:border-neutral-800">
          <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
            {confirmedOrder ? t.orderSuccessTitle : t.bagTitle}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {confirmedOrder ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600 dark:text-emerald-400" />
              <div className="mt-3 font-mono-sku text-sm font-bold text-neutral-500 dark:text-neutral-400">
                #{confirmedOrder.id}
              </div>
              <h3 className="mt-1 font-display text-3xl font-black uppercase text-neutral-950 dark:text-white">
                {t.orderSuccessTitle}
              </h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{t.orderSuccessSub}</p>

              <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-left text-xs dark:border-neutral-800 dark:bg-neutral-900">
                <div className="flex justify-between py-1">
                  <span className="text-neutral-500">{t.deliveryMethod}</span>
                  <span className="font-bold text-neutral-950 dark:text-white">{confirmedOrder.customer.address}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-500">{t.paymentMethod}</span>
                  <span className="font-bold text-neutral-950 dark:text-white">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-neutral-200 pt-2 text-sm font-black dark:border-neutral-800">
                  <span>{t.totalLabel}</span>
                  <span className="tabular-nums">{formatEUR(confirmedOrder.total, lang)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onGoOrders();
                }}
                className="mt-6 h-12 w-full rounded-xl bg-[#EBE717] font-display text-base font-black uppercase tracking-wide text-[#090909]"
              >
                {t.viewOrders}
              </button>
            </div>
          ) : lines.length === 0 ? (
            <div className="py-12 text-center">
              <h3 className="font-display text-2xl font-black uppercase text-neutral-900 dark:text-white">
                {t.bagEmpty}
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">{t.bagEmptySub}</p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onGoCatalog();
                }}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#EBE717] px-6 font-display text-sm font-black uppercase tracking-wide text-[#090909]"
              >
                {t.exploreCatalog}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {lines.map((line, idx) => {
                  const unit = getEffectivePrice(line.variant, isMember);
                  const displayName = getProductName(line.product, lang);
                  const displayVariantLabel = getVariantLabel(line.variant, lang);
                  return (
                    <div key={`${line.variant.sku}-${line.size || 'std'}`} className="flex gap-3 py-3">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4F4F0] dark:bg-neutral-900">
                        <img
                          src={line.product.image}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const fallback = line.product.fallbackImage;
                            if (fallback && e.currentTarget.src !== new URL(fallback, window.location.origin).href) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className="h-full w-full object-contain p-2"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                          {line.product.brand} · <span className="font-mono-sku">{line.variant.sku}</span>
                        </div>
                        <div className="line-clamp-1 text-sm font-bold text-neutral-950 dark:text-white">
                          {displayName}
                        </div>
                        <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                          {displayVariantLabel}
                          {line.size ? ` · ${t.sizeLabel} ${line.size}` : ''}
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-1 py-0.5 dark:border-neutral-700">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(idx, -1)}
                              aria-label="Decrease"
                              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-4 text-center text-xs font-bold tabular-nums">{line.qty}</span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(idx, 1)}
                              aria-label="Increase"
                              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold tabular-nums text-neutral-950 dark:text-[#EBE717]">
                              {formatEUR(unit * line.qty, lang)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveLine(idx)}
                              aria-label="Remove"
                              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-600 dark:hover:bg-neutral-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={t.promoInputPlaceholder}
                  className="h-11 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm font-medium uppercase outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-[#EBE717]"
                />
                <button
                  type="submit"
                  className="h-11 shrink-0 rounded-xl bg-neutral-950 px-4 text-xs font-black uppercase tracking-wide text-white dark:bg-neutral-800"
                >
                  {t.applyCode}
                </button>
              </form>

              <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
                    {t.deliveryMethod}
                  </div>
                  <div className="space-y-2">
                    {[
                      { id: 'shipping' as const, label: t.deliveryShipping, icon: Truck },
                      { id: 'pickup_bcn' as const, label: t.deliveryPickupBcn, icon: Store },
                      { id: 'pickup_bdn' as const, label: t.deliveryPickupBdn, icon: Store },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = deliveryType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryType(opt.id)}
                          className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                            active
                              ? 'border-neutral-950 bg-[#EBE717]/20 text-neutral-950 dark:border-[#EBE717] dark:text-white'
                              : 'border-neutral-200 text-neutral-700 dark:border-neutral-800 dark:text-neutral-300'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
                    {t.paymentMethod}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {PAYMENT_OPTIONS.map((pm) => {
                      const active = paymentMethod === pm;
                      return (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => setPaymentMethod(pm)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition-colors ${
                            active
                              ? 'border-neutral-950 bg-neutral-950 text-white dark:border-[#EBE717] dark:bg-[#EBE717] dark:text-[#090909]'
                              : 'border-neutral-200 text-neutral-700 dark:border-neutral-800 dark:text-neutral-300'
                          }`}
                        >
                          <CreditCard className="h-4 w-4 shrink-0" />
                          <span className="truncate">{pm}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    {t.customerDetails}
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.fullName}
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                  />
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailLabel}
                      className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phoneLabel}
                      className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                    />
                  </div>
                  {deliveryType === 'shipping' && (
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t.addressLabel}
                      className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                    />
                  )}
                </div>

                {errorMsg && (
                  <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                    {errorMsg}
                  </div>
                )}
              </form>
            </div>
          )}
        </div>

        {!confirmedOrder && lines.length > 0 && (
          <div className="border-t border-neutral-200 bg-white px-5 py-3.5 pb-[max(14px,env(safe-area-inset-bottom))] dark:border-neutral-800 dark:bg-[#111111]">
            <div className="mb-3 space-y-1 text-xs">
              <div className="flex justify-between text-neutral-500">
                <span>{t.subtotal}</span>
                <span className="tabular-nums">{formatEUR(subtotal, lang)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-bold text-emerald-700 dark:text-emerald-400">
                  <span>
                    {t.discount} ({appliedCode})
                  </span>
                  <span className="tabular-nums">-{formatEUR(discountAmount, lang)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-500">
                <span>{t.shippingCost}</span>
                <span className="tabular-nums">
                  {shippingCost === 0 ? t.freeLabel : formatEUR(shippingCost, lang)}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-base font-black text-neutral-950 dark:text-white">
                <span>{t.totalLabel}</span>
                <span className="tabular-nums">{formatEUR(total, lang)}</span>
              </div>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-[#EBE717] font-display text-base font-black uppercase tracking-wide text-[#090909] transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? t.processingOrder : t.confirmOrder}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
