import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  LogOut,
  Package,
  ShieldAlert,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import { PRODUCTS, formatEUR, getProductName, type OrderRecord, type Product } from '../data/catalog';
import type { Lang, Translations } from '../data/i18n';
import type { CustomerProfile } from './CartSheet';
import { ProductCard } from './ProductCard';

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  carnetNumber: string | null;
  carnetVerified: boolean;
  isMember: boolean;
  createdAt: string;
}

interface ProfileViewProps {
  lang: Lang;
  t: Translations;
  isMember: boolean;
  authUser: AccountUser | null;
  authToken: string | null;
  onAuthChange: (user: AccountUser | null, token: string | null) => void;
  orders: OrderRecord[];
  favorites: Record<string, boolean>;
  onToggleFavorite: (id: string) => void;
  onOpenProduct: (p: Product) => void;
  onOpenDatabase: () => void;
  onOrderCreated?: (order: OrderRecord) => void;
  profile: CustomerProfile;
  onSaveProfile: (next: CustomerProfile) => void;
  onToast: (msg: string) => void;
  isAdmin?: boolean;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  lang,
  t,
  isMember,
  authUser,
  authToken,
  onAuthChange,
  orders,
  favorites,
  onToggleFavorite,
  onOpenProduct,
  onOpenDatabase,
  onOrderCreated,
  profile,
  onSaveProfile,
  onToast,
  isAdmin = false,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCarnet, setRegCarnet] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [joinEmail, setJoinEmail] = useState(authUser?.email || profile.email || '');
  const [joinPayMethod, setJoinPayMethod] = useState('Tarjeta');
  const [joinLoading, setJoinLoading] = useState(false);
  const [showExistingCarnet, setShowExistingCarnet] = useState(false);
  const [carnetInput, setCarnetInput] = useState(authUser?.carnetNumber || '');
  const [carnetError, setCarnetError] = useState<string | null>(null);
  const [carnetLoading, setCarnetLoading] = useState(false);

  const [form, setForm] = useState<CustomerProfile>(profile);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  useEffect(() => {
    setCarnetInput(authUser?.carnetNumber || '');
    if (authUser?.email) setJoinEmail(authUser.email);
  }, [authUser?.carnetNumber, authUser?.email]);

  const favProducts = PRODUCTS.filter((p) => favorites[p.id]);
  const langPrefix = lang === 'ca' ? 'ca' : lang === 'en' ? 'en' : 'es';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as { user?: AccountUser; token?: string; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error || 'Error');
        return;
      }
      onAuthChange(data.user, data.token || null);
      setLoginPassword('');
      onToast(t.authSuccessLogin);
    } catch {
      setAuthError('Error de conexión con el servidor.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          phone: regPhone,
          carnetNumber: regCarnet,
        }),
      });
      const data = (await res.json()) as { user?: AccountUser; token?: string; error?: string };
      if (!res.ok || !data.user) {
        setAuthError(data.error || 'Error');
        return;
      }
      onAuthChange(data.user, data.token || null);
      setRegPassword('');
      onToast(t.authSuccessRegister);
    } catch {
      setAuthError('Error de conexión con el servidor.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleJoinSocio = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarnetError(null);
    setJoinLoading(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'fetch',
      };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/carnet/join', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: authUser?.email || joinEmail,
          paymentMethod: joinPayMethod,
        }),
      });
      const data = (await res.json()) as {
        user?: AccountUser;
        token?: string;
        order?: OrderRecord;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setCarnetError(data.error || 'Error al activar el Carnet Socio');
        return;
      }
      onAuthChange(data.user, data.token || authToken);
      if (data.order) onOrderCreated?.(data.order);
      onToast(`${t.carnetVerifiedBadge} · ${data.user.carnetNumber}`);
    } catch {
      setCarnetError('Error de conexión con el servidor.');
    } finally {
      setJoinLoading(false);
    }
  };

  const handleVerifyCarnet = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarnetError(null);
    setCarnetLoading(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'fetch',
      };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/carnet/verify', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          carnetNumber: carnetInput,
          holderEmail: authUser?.email,
        }),
      });
      const data = (await res.json()) as { user?: AccountUser; error?: string };
      if (!res.ok || !data.user) {
        setCarnetError(data.error || 'Error al verificar Carnet');
        return;
      }
      onAuthChange(data.user, authToken);
      onToast(`${t.carnetVerifiedBadge} · ${data.user.carnetNumber}`);
    } catch {
      setCarnetError('Error de conexión con el servidor.');
    } finally {
      setCarnetLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const headers: Record<string, string> = { 'X-Requested-With': 'fetch' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      await fetch('/api/auth/logout', { method: 'POST', headers });
    } catch {}
    onAuthChange(null, null);
    onToast(t.authSuccessLogout);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    if (authUser) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'fetch',
        };
        if (authToken) headers.Authorization = `Bearer ${authToken}`;
        const res = await fetch('/api/auth/profile', {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            name: form.name,
            phone: form.phone,
            address: form.address,
          }),
        });
        const data = (await res.json()) as { user?: AccountUser };
        if (res.ok && data.user) {
          onAuthChange(data.user, authToken);
        }
      } catch {}
    }
    onToast(t.detailsSaved);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8 animate-view-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
          {t.profileTitle}
        </h1>
        {isAdmin && (
          <button
            type="button"
            onClick={onOpenDatabase}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-xs font-black uppercase tracking-wide text-neutral-900 transition-all hover:border-neutral-950 active:scale-95 dark:border-neutral-700 dark:bg-neutral-900 dark:text-[#EBE717]"
          >
            <Database className="h-4 w-4" />
            <span>{t.dbOpenBtn}</span>
          </button>
        )}
      </div>

      <section className="mt-3.5 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 sm:p-5">
        {authUser ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBE717] text-[#090909]">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {t.authLoggedInAs}
                </div>
                <div className="text-lg font-black text-neutral-950 dark:text-white">{authUser.name}</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-300">
                  {authUser.email}
                  {authUser.carnetVerified && authUser.carnetNumber ? ` · ${authUser.carnetNumber}` : ''}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-300 px-4 text-xs font-bold text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-800"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.authLogoutBtn}</span>
            </button>
          </div>
        ) : (
          <div>
            <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
              {t.authSectionTitle}
            </h2>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{t.authSectionSub}</p>

            <div className="mt-4 flex gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
                className={`h-9 rounded-lg px-4 text-xs font-bold transition-colors ${
                  authMode === 'login'
                    ? 'bg-neutral-950 text-white dark:bg-[#EBE717] dark:text-[#090909]'
                    : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                }`}
              >
                {t.authTabLogin}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                }}
                className={`h-9 rounded-lg px-4 text-xs font-bold transition-colors ${
                  authMode === 'register'
                    ? 'bg-neutral-950 text-white dark:bg-[#EBE717] dark:text-[#090909]'
                    : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                }`}
              >
                {t.authTabRegister}
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={t.emailLabel}
                  className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder={t.authPasswordLabel}
                  className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="h-11 rounded-xl bg-[#EBE717] px-5 font-display text-sm font-black uppercase tracking-wide text-[#090909] disabled:opacity-60"
                >
                  {t.authLoginBtn}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={t.fullName}
                  className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder={t.emailLabel}
                  className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder={t.authPasswordLabel}
                  className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder={t.phoneLabel}
                  className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <input
                  type="text"
                  value={regCarnet}
                  onChange={(e) => setRegCarnet(e.target.value)}
                  placeholder={`${t.authCarnetLabel} (${t.authCarnetPlaceholder})`}
                  className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm uppercase outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="h-11 rounded-xl bg-[#EBE717] px-5 font-display text-sm font-black uppercase tracking-wide text-[#090909] disabled:opacity-60"
                >
                  {t.authRegisterBtn}
                </button>
              </form>
            )}

            {authError && (
              <div className="mt-3 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                {authError}
              </div>
            )}
          </div>
        )}
      </section>

      <section className="mt-3.5 rounded-2xl bg-[#090909] p-4 text-white shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#EBE717]">
              <span>{t.memberCardKicker}</span>
              {isMember && authUser?.carnetNumber && (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-neutral-950">
                  <CheckCircle2 className="h-3 w-3" />
                  {t.carnetVerifiedBadge} · {authUser.carnetNumber}
                </span>
              )}
              {!isMember && (
                <span className="inline-flex items-center gap-1 rounded bg-neutral-800 px-2 py-0.5 text-[10px] font-bold text-neutral-300">
                  <ShieldAlert className="h-3 w-3 text-[#EBE717]" />
                  {t.carnetUnverifiedBadge}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 font-display text-3xl font-black uppercase leading-none text-white">
              {t.socioFaqTitle}
            </h2>
            <p className="mt-2 text-xs text-neutral-300 sm:text-sm">{t.carnetVerifyDesc}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { q: t.socioFaq1Q, a: t.socioFaq1A },
            { q: t.socioFaq2Q, a: t.socioFaq2A },
            { q: t.socioFaq3Q, a: t.socioFaq3A },
          ].map((faq) => (
            <div
              key={faq.q}
              className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-3.5"
            >
              <div className="text-xs font-black uppercase tracking-wide text-[#EBE717]">{faq.q}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-200">{faq.a}</p>
            </div>
          ))}
        </div>

        {isMember && authUser ? (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>
              {t.socioBoxActive} ({authUser.carnetNumber})
            </span>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <form
              onSubmit={handleJoinSocio}
              className="rounded-xl border border-neutral-800 bg-neutral-900/90 p-3.5"
            >
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                {t.socioJoinSub}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto_auto]">
                <input
                  type="email"
                  required
                  value={authUser?.email || joinEmail}
                  disabled={Boolean(authUser?.email)}
                  onChange={(e) => setJoinEmail(e.target.value)}
                  placeholder={t.emailLabel}
                  className="h-11 rounded-xl border border-neutral-700 bg-neutral-950 px-3.5 text-sm text-white outline-none focus:border-[#EBE717] disabled:opacity-75"
                />
                <select
                  value={joinPayMethod}
                  onChange={(e) => setJoinPayMethod(e.target.value)}
                  aria-label={t.paymentMethod}
                  className="h-11 rounded-xl border border-neutral-700 bg-neutral-950 px-3 text-xs font-bold text-white outline-none focus:border-[#EBE717]"
                >
                  <option value="Tarjeta">Tarjeta</option>
                  <option value="Bizum">Bizum</option>
                  <option value="Apple Pay / Google Pay">Apple Pay / Google Pay</option>
                </select>
                <button
                  type="submit"
                  disabled={joinLoading}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#EBE717] px-5 font-display text-sm font-black uppercase tracking-wide text-[#090909] transition-transform active:scale-95 disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{t.socioJoinBtn}</span>
                </button>
              </div>
            </form>

            <div>
              <button
                type="button"
                onClick={() => setShowExistingCarnet((prev) => !prev)}
                className="text-xs font-bold text-neutral-400 underline underline-offset-4 hover:text-[#EBE717]"
              >
                {t.socioExistingToggle}
              </button>

              {showExistingCarnet && (
                <div className="mt-2.5">
                  {!authUser ? (
                    <div className="rounded-xl border border-neutral-800 bg-neutral-900/90 px-4 py-3 text-xs font-semibold text-neutral-300">
                      {t.carnetVerifyNeedLogin}
                    </div>
                  ) : (
                    <form onSubmit={handleVerifyCarnet} className="flex flex-col gap-2.5 sm:flex-row">
                      <input
                        type="text"
                        required
                        value={carnetInput}
                        onChange={(e) => setCarnetInput(e.target.value)}
                        placeholder={t.authCarnetPlaceholder}
                        className="h-11 flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 font-mono-sku text-sm uppercase text-white outline-none focus:border-[#EBE717]"
                      />
                      <button
                        type="submit"
                        disabled={carnetLoading}
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#EBE717] px-5 font-display text-sm font-black uppercase tracking-wide text-[#EBE717] transition-transform active:scale-95 disabled:opacity-60"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>{t.carnetVerifyBtn}</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {carnetError && (
          <div className="mt-3 rounded-xl bg-red-950/60 px-3.5 py-2 text-xs font-semibold text-red-300">
            {carnetError}
          </div>
        )}
      </section>

      <section className="mt-4 rounded-2xl border border-neutral-200 bg-[#F4F4F0] p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="text-xs font-extrabold uppercase tracking-wider text-neutral-900 dark:text-white">
          {t.authWebSyncTitle}
        </div>
        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">{t.authWebSyncDesc}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: t.authWebLoginLink, url: `https://www.futbolmania.com/${langPrefix}/customer/account/login/` },
            { label: t.authWebRegisterLink, url: `https://www.futbolmania.com/${langPrefix}/customer/account/create/` },
            { label: t.authWebGuestOrdersLink, url: `https://www.futbolmania.com/${langPrefix}/customer/account/guestOrders/` },
            { label: t.authWebCarnetLink, url: `https://www.futbolmania.com/${langPrefix}/customer/account/member/` },
          ].map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-bold text-neutral-900 transition-colors hover:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
            >
              <span>{link.label}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
            <Package className="h-5 w-5" />
            <span>
              {t.myOrders} ({orders.length})
            </span>
          </h2>
        </div>

        {orders.length === 0 ? (
          <p className="mt-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            {t.noOrders}
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-2.5 dark:border-neutral-800">
                  <div>
                    <span className="font-mono-sku text-xs font-bold text-neutral-950 dark:text-white">
                      #{order.id}
                    </span>
                    <span className="mx-2 text-neutral-300 dark:text-neutral-700">·</span>
                    <span className="text-xs text-neutral-500">
                      {new Date(order.createdAt).toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES')}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="mt-2.5 space-y-1 text-xs text-neutral-600 dark:text-neutral-300">
                  {order.items.map((item, idx) => {
                    const catalogProd = PRODUCTS.find((p) => p.id === item.productId);
                    const itemName = catalogProd ? getProductName(catalogProd, lang) : item.name;
                    return (
                      <div key={idx} className="flex justify-between gap-2">
                        <span className="truncate">
                          {item.qty}x {itemName}
                          {item.size ? ` (${item.size})` : ''}
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums">
                          {formatEUR(item.unitPrice * item.qty, lang)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2.5 text-xs dark:border-neutral-800">
                  <span className="truncate text-neutral-500">{order.customer.address}</span>
                  <span className="text-sm font-black tabular-nums text-neutral-950 dark:text-[#EBE717]">
                    {formatEUR(order.total, lang)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-5">
        <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
          {t.myFavorites} ({favProducts.length})
        </h2>
        {favProducts.length === 0 ? (
          <p className="mt-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            {t.noFavorites}
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {favProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                lang={lang}
                t={t}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onOpen={onOpenProduct}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-5 pb-4">
        <h2 className="flex items-center gap-2 font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
          <User className="h-5 w-5" />
          <span>{t.myDetails}</span>
        </h2>
        <form
          onSubmit={handleSave}
          className="mt-3 grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 sm:grid-cols-2"
        >
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={t.fullName}
            className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder={t.emailLabel}
            className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          />
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder={t.phoneLabel}
            className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          />
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder={t.addressLabel}
            className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="h-11 rounded-xl bg-neutral-950 px-6 font-display text-sm font-black uppercase tracking-wide text-white dark:bg-[#EBE717] dark:text-[#090909]"
            >
              {t.saveDetails}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
