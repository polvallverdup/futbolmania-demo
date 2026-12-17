import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { formatEUR, type OrderRecord } from '../data/catalog';
import type { Lang, Translations } from '../data/i18n';
import type { AccountUser } from './ProfileView';

interface CarnetRecord {
  carnetNumber: string;
  holderName: string;
  holderEmail: string | null;
  status: 'active' | 'revoked';
  issuedAt: string;
}

interface AdminDatabasePanelProps {
  open: boolean;
  lang: Lang;
  t: Translations;
  onClose: () => void;
  onToast: (msg: string) => void;
  onUserUpdated?: (user: AccountUser) => void;
  onAdminChange?: (isAdmin: boolean) => void;
}

export const AdminDatabasePanel: React.FC<AdminDatabasePanelProps> = ({
  open,
  lang,
  t,
  onClose,
  onToast,
  onUserUpdated,
  onAdminChange,
}) => {
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    onAdminChange?.(Boolean(adminToken));
  }, [adminToken, onAdminChange]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<'users' | 'orders' | 'carnets'>('users');
  const [users, setUsers] = useState<AccountUser[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [carnets, setCarnets] = useState<CarnetRecord[]>([]);
  const [newCarnetHolder, setNewCarnetHolder] = useState('');
  const [newCarnetCode, setNewCarnetCode] = useState('');

  const fetchStatus = async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch('/api/admin/status', { headers });
      const data = (await res.json()) as { configured?: boolean; authenticated?: boolean };
      setConfigured(Boolean(data.configured));
      if (!data.authenticated && adminToken) setAdminToken(null);
    } catch {
      setConfigured(true);
    }
  };

  const fetchDatabase = async (tok: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/database', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        return;
      }
      const data = (await res.json()) as {
        users?: AccountUser[];
        orders?: OrderRecord[];
        carnets?: CarnetRecord[];
      };
      setUsers(data.users || []);
      setOrders(data.orders || []);
      setCarnets(data.carnets || []);
    } catch {
      onToast('Error al cargar base de datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    fetchStatus();
    if (adminToken) fetchDatabase(adminToken);
  }, [open, adminToken]);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const endpoint = configured === false ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Error de acceso');
        return;
      }
      setAdminToken(data.token);
      setPasscode('');
      await fetchDatabase(data.token);
    } catch {
      setAuthError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
  };

  const handleToggleUserCarnet = async (u: AccountUser, verified: boolean) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}/carnet`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ verified }),
      });
      const data = (await res.json()) as { user?: AccountUser; error?: string };
      if (!res.ok || !data.user) {
        onToast(data.error || 'Error');
        return;
      }
      setUsers((prev) => prev.map((x) => (x.id === u.id ? data.user! : x)));
      onUserUpdated?.(data.user);
      await fetchDatabase(adminToken);
      onToast(`${data.user.name} · ${verified ? t.carnetVerifiedBadge : t.carnetUnverifiedBadge}`);
    } catch {
      onToast('Error de red');
    }
  };

  const handleIssueCarnet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const res = await fetch('/api/admin/carnets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          holderName: newCarnetHolder || 'Socio Futbolmania',
          carnetNumber: newCarnetCode || undefined,
        }),
      });
      const data = (await res.json()) as { carnet?: CarnetRecord; error?: string };
      if (!res.ok || !data.carnet) {
        onToast(data.error || 'Error');
        return;
      }
      setCarnets((prev) => [data.carnet!, ...prev]);
      setNewCarnetHolder('');
      setNewCarnetCode('');
      onToast(data.carnet.carnetNumber);
    } catch {
      onToast('Error al emitir Carnet');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="animate-backdrop-in absolute inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.dbTitle}
        className="animate-sheet-in relative z-10 flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-[#111111] sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#090909] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#EBE717]" />
            <div>
              <h2 className="font-display text-xl font-black uppercase leading-none text-white">
                {t.dbTitle}
              </h2>
              <p className="mt-0.5 text-[11px] text-neutral-400">{t.dbSub}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {adminToken && (
              <>
                <button
                  type="button"
                  onClick={() => fetchDatabase(adminToken)}
                  aria-label="Refresh"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-300 hover:bg-neutral-800 hover:text-white"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Lock"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-300 hover:bg-neutral-800 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-300 hover:bg-neutral-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!adminToken ? (
            <form onSubmit={handleAuthSubmit} className="mx-auto max-w-md space-y-4 py-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBE717] text-[#090909]">
                <Lock className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-black uppercase text-neutral-950 dark:text-white">
                  {configured === false ? t.dbClaimTitle : t.dbLoginTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                  {configured === false ? t.dbClaimSub : t.dbSub}
                </p>
              </div>

              <input
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={t.dbPassPlaceholder}
                className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              />

              {authError && (
                <div className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-xl bg-[#EBE717] font-display text-sm font-black uppercase tracking-wide text-[#090909] disabled:opacity-60"
              >
                {configured === false ? t.dbClaimBtn : t.dbLoginBtn}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800">
                {[
                  { id: 'users' as const, label: `${t.dbUsersTab} (${users.length})` },
                  { id: 'orders' as const, label: `${t.dbOrdersTab} (${orders.length})` },
                  { id: 'carnets' as const, label: `${t.dbCarnetsTab} (${carnets.length})` },
                ].map((tb) => (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => setTab(tb.id)}
                    className={`h-9 rounded-lg px-4 text-xs font-bold transition-colors ${
                      tab === tb.id
                        ? 'bg-neutral-950 text-white dark:bg-[#EBE717] dark:text-[#090909]'
                        : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                    }`}
                  >
                    {tb.label}
                  </button>
                ))}
              </div>

              {tab === 'users' && (
                <div className="space-y-2.5">
                  {users.length === 0 ? (
                    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
                      <Users className="mx-auto mb-2 h-6 w-6 text-neutral-400" />
                      {t.noOrders.replace('pedido', 'cliente')}
                    </div>
                  ) : (
                    users.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-neutral-900"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-neutral-950 dark:text-white">{u.name}</span>
                            {u.carnetVerified ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                <ShieldCheck className="h-3 w-3" />
                                {u.carnetNumber}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-md bg-neutral-200 px-2 py-0.5 text-[10px] font-bold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
                                <ShieldAlert className="h-3 w-3" />
                                {t.carnetUnverifiedBadge}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-300">
                            {u.email}
                            {u.phone ? ` · ${u.phone}` : ''}
                          </div>
                          <div className="mt-0.5 text-[11px] text-neutral-400">
                            {new Date(u.createdAt).toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES')}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleUserCarnet(u, !u.carnetVerified)}
                          className={`h-9 rounded-lg px-3 text-xs font-bold transition-colors ${
                            u.carnetVerified
                              ? 'border border-neutral-300 bg-white text-neutral-700 hover:bg-red-50 hover:text-red-700 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300'
                              : 'bg-[#EBE717] text-[#090909]'
                          }`}
                        >
                          {u.carnetVerified ? t.dbRevokeBtn : t.dbVerifyBtn}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'orders' && (
                <div className="space-y-2.5">
                  {orders.length === 0 ? (
                    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
                      {t.noOrders}
                    </div>
                  ) : (
                    orders.map((o) => (
                      <div
                        key={o.id}
                        className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs dark:border-neutral-800 dark:bg-neutral-900"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                          <span className="font-mono-sku">#{o.id}</span>
                          <span>{o.customer.name} · {o.customer.email}</span>
                          <span className="text-sm font-black tabular-nums text-neutral-950 dark:text-[#EBE717]">
                            {formatEUR(o.total, lang)}
                          </span>
                        </div>
                        <div className="mt-1 text-neutral-500">
                          {o.items.length} · {o.paymentMethod} · {o.customer.address}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'carnets' && (
                <div className="space-y-3">
                  <form onSubmit={handleIssueCarnet} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={newCarnetHolder}
                      onChange={(e) => setNewCarnetHolder(e.target.value)}
                      placeholder={t.fullName}
                      className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-xs outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={newCarnetCode}
                      onChange={(e) => setNewCarnetCode(e.target.value)}
                      placeholder="FM-2026-XXXX"
                      className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 font-mono-sku text-xs uppercase outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#EBE717] px-4 text-xs font-black uppercase text-[#090909]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t.dbIssueCarnetBtn}</span>
                    </button>
                  </form>

                  <div className="space-y-2">
                    {carnets.map((c) => (
                      <div
                        key={c.carnetNumber}
                        className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs dark:border-neutral-800 dark:bg-neutral-900"
                      >
                        <div>
                          <div className="font-mono-sku font-black text-neutral-950 dark:text-white">
                            {c.carnetNumber}
                          </div>
                          <div className="text-neutral-500">
                            {c.holderName}
                            {c.holderEmail ? ` · ${c.holderEmail}` : ' · Disponible'}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-black uppercase ${
                            c.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
