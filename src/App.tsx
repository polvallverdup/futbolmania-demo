import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Home as HomeIcon,
  Menu,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  User as UserIcon,
  WifiOff,
} from 'lucide-react';
import { AdminDatabasePanel } from './components/AdminDatabasePanel';
import { AssistantWidget } from './components/AssistantWidget';
import { FlagIcon, FutbolmaniaWordmark } from './components/BrandMark';
import { CartSheet, type CartLine, type CustomerProfile } from './components/CartSheet';
import { CategoryDrawer, type DrawerFilterAction } from './components/CategoryDrawer';
import { HeroCarousel, type PromoSlide } from './components/HeroCarousel';
import { LanguageGate } from './components/LanguageGate';
import { MoreView, type ThemeMode } from './components/MoreView';
import { ProductCard } from './components/ProductCard';
import { ProductSheet } from './components/ProductSheet';
import { ProfileView, type AccountUser } from './components/ProfileView';
import {
  PRODUCTS,
  PROMO_CODES,
  getCategoryLabel,
  getPositionLabel,
  getProductName,
  getProductSummary,
  getPublicPrice,
  getSportLabel,
  type OrderRecord,
  type Product,
  type ProductVariant,
} from './data/catalog';
import { I18N, type Lang } from './data/i18n';
import { useOnlineStatus } from './hooks/usePWAInstall';

type Tab = 'inicio' | 'catalogo' | 'perfil' | 'mas';

const CATEGORY_ORDER = [
  'Balones',
  'Botas',
  'Multitaco',
  'Fútbol sala',
  'Camisetas',
  'Ropa',
  'Porteros',
  'Espinilleras',
  'Accesorios',
];

const FEATURED_TEAMS: { label: Record<Lang, string>; query: string }[] = [
  { label: { es: 'España', ca: 'Espanya', en: 'Spain' }, query: 'españa' },
  { label: { es: 'FC Barcelona', ca: 'FC Barcelona', en: 'FC Barcelona' }, query: 'barcelona' },
  { label: { es: 'Real Madrid', ca: 'Real Madrid', en: 'Real Madrid' }, query: 'real madrid' },
  { label: { es: 'Argentina', ca: 'Argentina', en: 'Argentina' }, query: 'argentina' },
  { label: { es: 'Brasil', ca: 'Brasil', en: 'Brazil' }, query: 'brasil' },
  { label: { es: 'Arsenal', ca: 'Arsenal', en: 'Arsenal' }, query: 'arsenal' },
  { label: { es: 'Chelsea', ca: 'Chelsea', en: 'Chelsea' }, query: 'chelsea' },
  { label: { es: 'Liverpool', ca: 'Liverpool', en: 'Liverpool' }, query: 'liverpool' },
  { label: { es: 'Champions League', ca: 'Champions League', en: 'Champions League' }, query: 'ucl' },
  { label: { es: 'LaLiga', ca: 'LaLiga', en: 'LaLiga' }, query: 'laliga' },
];

const FEATURED_BRANDS = ['Nike', 'adidas', 'Puma', 'Joma', 'Reusch', 'Futbolmania'];

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('fm-lang') as Lang | null;
      return saved && I18N[saved] ? saved : 'es';
    } catch {
      return 'es';
    }
  });
  const [langGateOpen, setLangGateOpen] = useState<boolean>(() => {
    try {
      return !localStorage.getItem('fm-lang');
    } catch {
      return true;
    }
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return (localStorage.getItem('fm-theme') as ThemeMode) || 'system';
    } catch {
      return 'system';
    }
  });

  const [tab, setTab] = useState<Tab>('inicio');
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [authUser, setAuthUser] = useState<AccountUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  const isMember = Boolean(authUser?.isMember && authUser?.carnetVerified);
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('fm-favs') || '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fm-cart') || '[]') as CartLine[];
    } catch {
      return [];
    }
  });
  const [profile, setProfile] = useState<CustomerProfile>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('fm-profile') || 'null') || {
          name: '',
          email: '',
          phone: '',
          address: '',
        }
      );
    } catch {
      return { name: '', email: '', phone: '', address: '' };
    }
  });
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todo');
  const [brandFilter, setBrandFilter] = useState('Todo');
  const [sportFilter, setSportFilter] = useState('Todo');
  const [positionFilter, setPositionFilter] = useState('Todo');
  const [sortBy, setSortBy] = useState<'rec' | 'asc' | 'desc' | 'pct'>('rec');
  const [shownCount, setShownCount] = useState(24);

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dbOpen, setDbOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  const t = I18N[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const applyDark = (isDark: boolean) => {
      document.documentElement.classList.toggle('dark', isDark);
    };
    if (theme === 'dark') {
      applyDark(true);
      return;
    }
    if (theme === 'light') {
      applyDark(false);
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    applyDark(mq.matches);
    const handler = (e: MediaQueryListEvent) => applyDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { products?: Product[] } | null) => {
        if (data?.products?.length) setCatalogProducts(data.products);
      })
      .catch(() => {});

    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { user?: AccountUser | null } | null) => {
        if (data?.user) {
          setAuthUser(data.user);
          setProfile({
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone,
            address: data.user.address,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const headers: Record<string, string> = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    fetch('/api/orders', { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { orders?: OrderRecord[] } | null) => {
        if (data?.orders) setOrders(data.orders);
      })
      .catch(() => {});
  }, [authUser?.id, authToken]);

  useEffect(() => {
    try {
      localStorage.setItem('fm-favs', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('fm-cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleSelectLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    setLangGateOpen(false);
    try {
      localStorage.setItem('fm-lang', nextLang);
    } catch {}
  };

  const handleChangeTheme = (next: ThemeMode) => {
    setTheme(next);
    try {
      localStorage.setItem('fm-theme', next);
    } catch {}
  };

  const handleAuthChange = (user: AccountUser | null, token: string | null) => {
    setAuthUser(user);
    setAuthToken(token);
    if (user) {
      setProfile({
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      });
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddToCart = (product: Product, variant: ProductVariant, size: string | null) => {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.variant.sku === variant.sku && l.size === size);
      if (idx > -1) {
        return prev.map((l, i) => (i === idx ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { product, variant, size, qty: 1 }];
    });
    setActiveProduct(null);
    showToast(t.addedToBagToast);
  };

  const navigateCatalog = (opts: PromoSlide['filterAction']) => {
    setCategoryFilter(opts.category || 'Todo');
    setBrandFilter(opts.brand || 'Todo');
    setSortBy(opts.sort || 'rec');
    setQuery(opts.query || '');
    setSportFilter('Todo');
    setPositionFilter('Todo');
    setShownCount(24);
    setTab('catalogo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bestSellers = useMemo(() => {
    return catalogProducts.filter((p) => p.isBestSeller).slice(0, 10);
  }, [catalogProducts]);

  const hotDeals = useMemo(() => {
    const getSalePct = (p: Product) => {
      const v = p.variants[0];
      return v.salePrice != null && v.salePrice < v.price
        ? Math.round((1 - v.salePrice / v.price) * 100)
        : 0;
    };
    return [...catalogProducts]
      .filter((p) => getSalePct(p) > 0)
      .sort((a, b) => getSalePct(b) - getSalePct(a))
      .slice(0, 10);
  }, [catalogProducts]);

  const newArrivals = useMemo(() => {
    return catalogProducts
      .filter((p) => ['Botas', 'Camisetas', 'Porteros', 'Fútbol sala', 'Multitaco'].includes(p.category) && !p.isBestSeller)
      .slice(0, 10);
  }, [catalogProducts]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    catalogProducts.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [catalogProducts]);

  const allBrandsSorted = useMemo(() => {
    const counts: Record<string, number> = {};
    catalogProducts.forEach((p) => {
      counts[p.brand] = (counts[p.brand] || 0) + 1;
    });
    return ['Todo', ...Object.keys(counts).sort((a, b) => counts[b] - counts[a])];
  }, [catalogProducts]);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalogProducts.filter((p) => {
      if (categoryFilter !== 'Todo' && p.category !== categoryFilter) return false;
      if (brandFilter !== 'Todo' && p.brand !== brandFilter) return false;
      if (sportFilter !== 'Todo' && !p.sports.includes(sportFilter)) return false;
      if (positionFilter !== 'Todo' && !p.positions.includes(positionFilter) && !p.positions.includes('Todas')) {
        return false;
      }
      if (q) {
        const hay = `${p.id} ${p.brand} ${p.name} ${getProductName(p, lang)} ${p.summary} ${getProductSummary(p, lang)} ${p.category} ${getCategoryLabel(p.category, lang)} ${p.variants
          .map((v) => `${v.sku} ${v.color} ${v.label}`)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'asc') {
      list.sort((a, b) => getPublicPrice(a.variants[0]) - getPublicPrice(b.variants[0]));
    } else if (sortBy === 'desc') {
      list.sort((a, b) => getPublicPrice(b.variants[0]) - getPublicPrice(a.variants[0]));
    } else if (sortBy === 'pct') {
      const pct = (p: Product) => {
        const v = p.variants[0];
        return v.salePrice != null && v.salePrice < v.price ? Math.round((1 - v.salePrice / v.price) * 100) : 0;
      };
      list.sort((a, b) => pct(b) - pct(a));
    }
    return list;
  }, [catalogProducts, query, categoryFilter, brandFilter, sportFilter, positionFilter, sortBy, lang]);

  const cartCount = cart.reduce((sum, l) => sum + l.qty, 0);

  return (
    <div className="min-h-dvh bg-white pb-20 text-neutral-950 dark:bg-[#090909] dark:text-neutral-50 lg:pb-12">
      <header className="sticky top-0 z-30 border-b border-neutral-800 bg-[#090909] text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t.navCategories}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors hover:border-[#EBE717] hover:text-[#EBE717] active:scale-95"
            >
              <Menu className="h-4.5 w-4.5" />
              <span className="hidden sm:inline">{t.navCategories}</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('inicio')}
              className="shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#EBE717]"
              aria-label="Futbolmania Home"
            >
              <FutbolmaniaWordmark className="text-2xl sm:text-[26px]" />
            </button>
          </div>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {[
              { id: 'inicio' as const, label: t.navHome },
              { id: 'catalogo' as const, label: t.navSearch },
              { id: 'perfil' as const, label: t.navProfile },
              { id: 'mas' as const, label: t.navMore },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 text-sm font-bold transition-colors ${
                  tab === item.id
                    ? 'text-[#EBE717] underline decoration-2 underline-offset-8'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setLangGateOpen(true)}
              aria-label={t.chooseLang}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 text-[11px] font-black uppercase tracking-wider text-white transition-colors hover:border-[#EBE717]"
            >
              <FlagIcon lang={lang} className="w-4 h-2.5" />
              <span>{lang.toUpperCase()}</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('catalogo')}
              aria-label={t.searchAria}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-neutral-800"
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t.bagAria}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-neutral-800"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#EBE717] px-1 text-[10px] font-black text-[#090909] tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-1.5 text-xs font-bold text-neutral-950">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      <main>
        {tab === 'inicio' && (
          <div className="animate-view-in">
            <HeroCarousel lang={lang} t={t} onSelectPromo={navigateCatalog} />

            <div className="mx-auto max-w-6xl space-y-7 px-4 py-5 sm:px-6 lg:px-8">
              <section>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white sm:text-3xl">
                      {t.bestSellersTitle}
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">{t.bestSellersSub}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateCatalog({ sort: 'rec' })}
                    className="whitespace-nowrap shrink-0 text-xs font-bold underline underline-offset-4 hover:text-neutral-600 dark:hover:text-[#EBE717]"
                  >
                    {t.viewAll}
                  </button>
                </div>

                <div className="no-scrollbar mt-3.5 flex gap-3.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-5">
                  {bestSellers.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      lang={lang}
                      t={t}
                      showBestSellerBadge={true}
                      isFavorite={!!favorites[p.id]}
                      onToggleFavorite={toggleFavorite}
                      onOpen={setActiveProduct}
                      className="w-[44%] shrink-0 sm:w-auto"
                    />
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white sm:text-3xl">
                    {t.featuredTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateCatalog({ sort: 'pct' })}
                    className="whitespace-nowrap shrink-0 text-xs font-bold underline underline-offset-4 hover:text-neutral-600 dark:hover:text-[#EBE717]"
                  >
                    {t.viewAll}
                  </button>
                </div>

                <div className="no-scrollbar mt-3.5 flex gap-3.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-5">
                  {hotDeals.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      lang={lang}
                      t={t}
                      isFavorite={!!favorites[p.id]}
                      onToggleFavorite={toggleFavorite}
                      onOpen={setActiveProduct}
                      className="w-[44%] shrink-0 sm:w-auto"
                    />
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white sm:text-3xl">
                    {t.newArrivalsTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateCatalog({ sort: 'rec' })}
                    className="whitespace-nowrap shrink-0 text-xs font-bold underline underline-offset-4 hover:text-neutral-600 dark:hover:text-[#EBE717]"
                  >
                    {t.viewAll}
                  </button>
                </div>

                <div className="no-scrollbar mt-3.5 flex gap-3.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-5">
                  {newArrivals.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      lang={lang}
                      t={t}
                      isFavorite={!!favorites[p.id]}
                      onToggleFavorite={toggleFavorite}
                      onOpen={setActiveProduct}
                      className="w-[44%] shrink-0 sm:w-auto"
                    />
                  ))}
                </div>
              </section>

              <section>
                <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white sm:text-3xl">
                  {t.categoriesTitle}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                  {CATEGORY_ORDER.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => navigateCatalog({ category: cat })}
                      className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#F4F4F0] p-3.5 text-left transition-all hover:border-neutral-400 active:scale-[0.98] dark:border-neutral-800 dark:bg-neutral-900"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-black uppercase leading-none text-neutral-950 dark:text-white sm:text-xl">
                          {getCategoryLabel(cat, lang)}
                        </span>
                        <ArrowRight className="h-4 w-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-neutral-950 dark:group-hover:text-[#EBE717]" />
                      </div>
                      <span className="mt-2.5 text-xs font-semibold text-neutral-500 tabular-nums dark:text-neutral-400">
                        {categoryCounts[cat] || 0} {t.articlesCount}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div>
                  <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
                    {t.shopByTeam}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {FEATURED_TEAMS.map((team) => (
                      <button
                        key={team.query}
                        type="button"
                        onClick={() => navigateCatalog({ query: team.query })}
                        className="h-10 rounded-xl border border-neutral-200 bg-white px-3.5 text-xs font-bold text-neutral-900 transition-colors hover:border-neutral-950 hover:bg-[#EBE717] hover:text-[#090909] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
                      >
                        {team.label[lang]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
                    {t.brandStores}
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {FEATURED_BRANDS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => navigateCatalog({ brand: b })}
                        className="flex h-12 items-center justify-between rounded-xl border border-neutral-200 bg-white px-3.5 font-display text-lg font-black uppercase text-neutral-950 transition-colors hover:border-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white dark:hover:border-[#EBE717]"
                      >
                        <span>{b}</span>
                        <ArrowRight className="h-4 w-4 text-neutral-400" />
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <section className="flex flex-col justify-between rounded-2xl bg-[#F4F4F0] p-4 dark:bg-neutral-900 sm:p-5">
                  <div>
                    <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
                      {t.promoCodesTitle}
                    </h2>
                    <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 sm:text-sm">
                      {t.promoCodesSub}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Object.entries(PROMO_CODES).map(([code, meta]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(code).catch(() => {});
                          showToast(`${t.copiedToast}: ${code} (-${meta.discountPct}%)`);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-neutral-950 bg-white px-3.5 py-1.5 font-mono-sku text-xs font-black text-neutral-950 transition-colors hover:bg-[#EBE717] dark:border-[#EBE717] dark:bg-neutral-950 dark:text-white dark:hover:text-[#090909] sm:text-sm"
                      >
                        <span>{code}</span>
                        <span className="text-xs font-bold text-neutral-500">-{meta.discountPct}%</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="flex flex-col justify-between rounded-2xl bg-[#090909] p-4 text-white sm:p-5">
                  <div>
                    <h2 className="font-display text-2xl font-black uppercase leading-none text-[#EBE717] sm:text-3xl">
                      {t.memberTitle}
                    </h2>
                    <p className="mt-1.5 max-w-lg text-xs text-neutral-300 sm:text-sm">{t.memberSub}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('perfil')}
                    className="mt-3.5 inline-flex h-10 w-fit items-center justify-center rounded-xl bg-[#EBE717] px-5 font-display text-sm font-black uppercase tracking-wide text-[#090909]"
                  >
                    {isMember ? t.memberActive : t.memberCtaVerify}
                  </button>
                </section>
              </div>
            </div>
          </div>
        )}

        {tab === 'catalogo' && (
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 animate-view-in">
            <div className="flex items-center justify-between gap-3">
              <h1 className="font-display text-3xl font-black uppercase tracking-tight text-neutral-950 dark:text-white">
                {t.catalogTitle}
              </h1>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-[#F4F4F0] px-3.5 text-xs font-black uppercase tracking-wide text-neutral-900 transition-all hover:border-neutral-950 active:scale-95 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{t.navCategories}</span>
              </button>
            </div>

            <div className="mt-4 flex h-12 items-center gap-2.5 rounded-xl border border-neutral-200 bg-[#F4F4F0] px-3.5 dark:border-neutral-800 dark:bg-neutral-900">
              <Search className="h-4.5 w-4.5 shrink-0 text-neutral-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShownCount(24);
                }}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchAria}
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-500 dark:text-white"
              />
            </div>

            <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
              {['Todo', ...CATEGORY_ORDER].map((c) => {
                const active = categoryFilter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(c);
                      setShownCount(24);
                    }}
                    className={`h-9 shrink-0 rounded-lg px-3.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#EBE717] text-[#090909]'
                        : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200'
                    }`}
                  >
                    {c === 'Todo' ? t.allCategories : getCategoryLabel(c, lang)}
                  </button>
                );
              })}
            </div>

            <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
              {allBrandsSorted.map((b) => {
                const active = brandFilter === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      setBrandFilter(b);
                      setShownCount(24);
                    }}
                    className={`h-8 shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-300'
                    }`}
                  >
                    {b === 'Todo' ? t.allBrands : b}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <select
                value={sportFilter}
                onChange={(e) => {
                  setSportFilter(e.target.value);
                  setShownCount(24);
                }}
                aria-label={t.sportLabel}
                className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-bold dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              >
                <option value="Todo">{t.allSports}</option>
                <option value="Fútbol 11">{getSportLabel('Fútbol 11', lang)}</option>
                <option value="Fútbol sala">{getSportLabel('Fútbol sala', lang)}</option>
                <option value="Fútbol femenino">{getSportLabel('Fútbol femenino', lang)}</option>
              </select>

              <select
                value={positionFilter}
                onChange={(e) => {
                  setPositionFilter(e.target.value);
                  setShownCount(24);
                }}
                aria-label={t.positionLabel}
                className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-bold dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              >
                <option value="Todo">{t.allPositions}</option>
                <option value="Portero">{getPositionLabel('Portero', lang)}</option>
                <option value="Defensa">{getPositionLabel('Defensa', lang)}</option>
                <option value="Centrocampista">{getPositionLabel('Centrocampista', lang)}</option>
                <option value="Delantero">{getPositionLabel('Delantero', lang)}</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'rec' | 'asc' | 'desc' | 'pct')}
                aria-label="Sort"
                className="col-span-2 h-10 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-bold sm:col-span-1 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              >
                <option value="rec">{t.sortRec}</option>
                <option value="asc">{t.sortAsc}</option>
                <option value="desc">{t.sortDesc}</option>
                <option value="pct">{t.sortPct}</option>
              </select>
            </div>

            <div className="mt-3 text-xs font-semibold text-neutral-500 tabular-nums dark:text-neutral-400">
              {filteredCatalog.length} {filteredCatalog.length === 1 ? t.productCountSingle : t.productsCount}
            </div>

            {filteredCatalog.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
                {t.noResults}
              </div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredCatalog.slice(0, shownCount).map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      lang={lang}
                      t={t}
                      isFavorite={!!favorites[p.id]}
                      onToggleFavorite={toggleFavorite}
                      onOpen={setActiveProduct}
                    />
                  ))}
                </div>

                {filteredCatalog.length > shownCount && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setShownCount((prev) => prev + 24)}
                      className="inline-flex h-11 items-center justify-center rounded-xl bg-neutral-950 px-8 font-display text-sm font-black uppercase tracking-wide text-white dark:bg-[#EBE717] dark:text-[#090909]"
                    >
                      {t.loadMore}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'perfil' && (
          <ProfileView
            lang={lang}
            t={t}
            isMember={isMember}
            authUser={authUser}
            authToken={authToken}
            onAuthChange={handleAuthChange}
            orders={orders}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onOpenProduct={setActiveProduct}
            onOpenDatabase={() => setDbOpen(true)}
            onOrderCreated={(order) => setOrders((prev) => [order, ...prev])}
            profile={profile}
            onSaveProfile={(next) => {
              setProfile(next);
              try {
                localStorage.setItem('fm-profile', JSON.stringify(next));
              } catch {}
            }}
            onToast={showToast}
            isAdmin={isAdmin}
          />
        )}

        {tab === 'mas' && (
          <MoreView
            lang={lang}
            t={t}
            theme={theme}
            onChangeTheme={handleChangeTheme}
            onOpenDatabase={() => setDbOpen(true)}
            onToast={showToast}
            isAdmin={isAdmin}
          />
        )}
      </main>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-neutral-800 bg-[#090909] pb-[max(6px,env(safe-area-inset-bottom))] pt-1.5 text-neutral-400 md:hidden"
      >
        {[
          { id: 'inicio' as const, label: t.navHome, icon: HomeIcon },
          { id: 'catalogo' as const, label: t.navSearch, icon: Search },
          { id: 'perfil' as const, label: t.navProfile, icon: UserIcon },
          { id: 'mas' as const, label: t.navMore, icon: Menu },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                window.scrollTo({ top: 0 });
              }}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                active ? 'text-[#EBE717]' : 'text-neutral-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <ProductSheet
        product={activeProduct}
        lang={lang}
        t={t}
        isMember={isMember}
        isFavorite={activeProduct ? !!favorites[activeProduct.id] : false}
        onToggleFavorite={toggleFavorite}
        onGoProfile={() => setTab('perfil')}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenProduct={(next) => setActiveProduct(next)}
        onToast={showToast}
      />

      <CartSheet
        open={cartOpen}
        lang={lang}
        t={t}
        isMember={isMember}
        authToken={authToken}
        lines={cart}
        profile={profile}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(idx, delta) => {
          setCart((prev) =>
            prev
              .map((l, i) => (i === idx ? { ...l, qty: l.qty + delta } : l))
              .filter((l) => l.qty > 0),
          );
        }}
        onRemoveLine={(idx) => setCart((prev) => prev.filter((_, i) => i !== idx))}
        onClearCart={() => setCart([])}
        onOrderCreated={(order) => setOrders((prev) => [order, ...prev])}
        onGoCatalog={() => setTab('catalogo')}
        onGoOrders={() => setTab('perfil')}
        onToast={showToast}
      />

      <LanguageGate
        open={langGateOpen}
        currentLang={lang}
        t={t}
        onSelect={handleSelectLanguage}
      />

      <CategoryDrawer
        open={drawerOpen}
        lang={lang}
        t={t}
        categoryCounts={categoryCounts}
        onClose={() => setDrawerOpen(false)}
        onSelectFilter={(filter: DrawerFilterAction) => {
          navigateCatalog(filter);
        }}
      />

      <AdminDatabasePanel
        open={dbOpen}
        lang={lang}
        t={t}
        onClose={() => setDbOpen(false)}
        onToast={showToast}
        onAdminChange={setIsAdmin}
        onUserUpdated={(updated) => {
          if (authUser && updated.id === authUser.id) {
            setAuthUser(updated);
          }
        }}
      />

      <AssistantWidget
        lang={lang}
        t={t}
        activeTab={tab}
        cartCount={cartCount}
        activeProductId={activeProduct?.id || null}
        onOpenProduct={(prod) => setActiveProduct(prod)}
        onGoSupport={() => setTab('mas')}
      />

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#090909] px-5 py-2.5 text-xs font-bold text-white shadow-xl dark:bg-[#EBE717] dark:text-[#090909]"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
