import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  PRODUCTS,
  PROMO_CODES,
  getEffectivePrice,
  getProductName,
  getProductSummary,
} from './src/data/catalog.ts';
import type { OrderItem, OrderRecord } from './src/data/catalog.ts';
import type { Lang } from './src/data/i18n.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, '.data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const CARNETS_FILE = path.join(DATA_DIR, 'carnets.json');
const ADMIN_CONFIG_FILE = path.join(DATA_DIR, 'admin.json');
const ADMIN_SESSIONS_FILE = path.join(DATA_DIR, 'admin_sessions.json');

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  carnetNumber: string | null;
  carnetVerified?: boolean;
  isMember: boolean;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

export interface PublicUser {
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

interface StoredSession {
  tokenHash: string;
  userId: string;
  expiresAt: number;
}

export interface CarnetRecord {
  carnetNumber: string;
  holderName: string;
  holderEmail: string | null;
  status: 'active' | 'revoked';
  issuedAt: string;
}

interface AdminConfig {
  adminHash: string;
  adminSalt: string;
  createdAt: string;
}

interface AdminSession {
  tokenHash: string;
  expiresAt: number;
}

const DEFAULT_CARNETS: CarnetRecord[] = [
  {
    carnetNumber: 'FM-2026-1001',
    holderName: 'Socio Futbolmania 01',
    holderEmail: null,
    status: 'active',
    issuedAt: '2026-01-15T10:00:00.000Z',
  },
  {
    carnetNumber: 'FM-2026-1002',
    holderName: 'Socio Futbolmania 02',
    holderEmail: null,
    status: 'active',
    issuedAt: '2026-01-15T10:00:00.000Z',
  },
  {
    carnetNumber: 'FM-2026-1003',
    holderName: 'Socio Futbolmania 03',
    holderEmail: null,
    status: 'active',
    issuedAt: '2026-01-15T10:00:00.000Z',
  },
];

function ensureDataFiles(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '[]', 'utf8');
  if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]', 'utf8');
  if (!fs.existsSync(SESSIONS_FILE)) fs.writeFileSync(SESSIONS_FILE, '[]', 'utf8');
  if (!fs.existsSync(CARNETS_FILE)) {
    fs.writeFileSync(CARNETS_FILE, JSON.stringify(DEFAULT_CARNETS, null, 2), 'utf8');
  }
  if (!fs.existsSync(ADMIN_SESSIONS_FILE)) fs.writeFileSync(ADMIN_SESSIONS_FILE, '[]', 'utf8');
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    ensureDataFiles();
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile<T>(filePath: string, data: T): void {
  ensureDataFiles();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function readAdminConfig(): AdminConfig | null {
  try {
    ensureDataFiles();
    if (!fs.existsSync(ADMIN_CONFIG_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_CONFIG_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminConfig>;
    if (parsed.adminHash && parsed.adminSalt) {
      return parsed as AdminConfig;
    }
    return null;
  } catch {
    return null;
  }
}

function readOrders(): OrderRecord[] {
  return readJsonFile<OrderRecord[]>(ORDERS_FILE, []);
}

function saveOrder(order: OrderRecord): void {
  const orders = readOrders();
  orders.unshift(order);
  writeJsonFile(ORDERS_FILE, orders.slice(0, 100));
}

function isUserVerifiedMember(u: StoredUser): boolean {
  return Boolean(u.carnetVerified && u.isMember && u.carnetNumber);
}

function toPublicUser(u: StoredUser): PublicUser {
  const verified = Boolean(u.carnetVerified);
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    address: u.address,
    carnetNumber: u.carnetNumber,
    carnetVerified: verified,
    isMember: verified && u.isMember,
    createdAt: u.createdAt,
  };
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPassword(password: string, saltHex: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function createSession(userId: string): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const sessions = readJsonFile<StoredSession[]>(SESSIONS_FILE, []).filter(
    (s) => s.expiresAt > Date.now(),
  );
  sessions.unshift({
    tokenHash: hashToken(rawToken),
    userId,
    expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
  });
  writeJsonFile(SESSIONS_FILE, sessions.slice(0, 200));
  return rawToken;
}

function deleteSession(rawToken: string): void {
  const target = hashToken(rawToken);
  const sessions = readJsonFile<StoredSession[]>(SESSIONS_FILE, []).filter(
    (s) => s.tokenHash !== target && s.expiresAt > Date.now(),
  );
  writeJsonFile(SESSIONS_FILE, sessions);
}

function extractBearerToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const t = authHeader.slice(7).trim();
    if (t) return t;
  }
  return null;
}

function extractSessionToken(req: express.Request): string | null {
  const bearer = extractBearerToken(req);
  if (bearer) return bearer;
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.fm_session) return cookies.fm_session;
  return null;
}

function getAuthenticatedUser(req: express.Request): StoredUser | null {
  const token = extractSessionToken(req);
  if (!token) return null;
  const target = hashToken(token);
  const sessions = readJsonFile<StoredSession[]>(SESSIONS_FILE, []);
  const session = sessions.find((s) => s.tokenHash === target && s.expiresAt > Date.now());
  if (!session) return null;
  const users = readJsonFile<StoredUser[]>(USERS_FILE, []);
  return users.find((u) => u.id === session.userId) || null;
}

function createAdminSession(): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const sessions = readJsonFile<AdminSession[]>(ADMIN_SESSIONS_FILE, []).filter(
    (s) => s.expiresAt > Date.now(),
  );
  sessions.unshift({
    tokenHash: hashToken(rawToken),
    expiresAt: Date.now() + 12 * 60 * 60 * 1000,
  });
  writeJsonFile(ADMIN_SESSIONS_FILE, sessions.slice(0, 30));
  return rawToken;
}

function isAdminAuthenticated(req: express.Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  const target = hashToken(token);
  const sessions = readJsonFile<AdminSession[]>(ADMIN_SESSIONS_FILE, []);
  return sessions.some((s) => s.tokenHash === target && s.expiresAt > Date.now());
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: 'Acceso restringido. Inicia sesión como administrador.' });
    return;
  }
  next();
}

function setSessionCookie(req: express.Request, res: express.Response, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const maxAge = 30 * 24 * 60 * 60;
  if (isHttps) {
    res.append(
      'Set-Cookie',
      `fm_session=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`,
    );
  } else {
    res.append(
      'Set-Cookie',
      `fm_session=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`,
    );
  }
}

function clearSessionCookie(req: express.Request, res: express.Response): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  if (isHttps) {
    res.append(
      'Set-Cookie',
      'fm_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned',
    );
  } else {
    res.append('Set-Cookie', 'fm_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
  }
}

function hasValidCsrfOrigin(req: express.Request): boolean {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) return true;
  if (req.headers['x-requested-with'] === 'fetch') return true;
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (origin && host) {
    try {
      return new URL(String(origin)).host === String(host);
    } catch {
      return false;
    }
  }
  return true;
}

function verifyAndBindCarnet(carnetCode: string, userEmail: string): { ok: true; record: CarnetRecord } | { ok: false; error: string } {
  const cleanCode = carnetCode.trim().toUpperCase();
  if (!cleanCode) return { ok: false, error: 'Introduce tu número de Carnet Futbolmaniaco.' };

  const carnets = readJsonFile<CarnetRecord[]>(CARNETS_FILE, DEFAULT_CARNETS);
  const idx = carnets.findIndex((c) => c.carnetNumber.toUpperCase() === cleanCode);
  if (idx === -1) {
    return { ok: false, error: 'Número de Carnet no encontrado en el registro oficial de socios.' };
  }

  const record = carnets[idx];
  if (record.status !== 'active') {
    return { ok: false, error: 'Este Carnet Futbolmaniaco está revocado o inactivo.' };
  }

  const normalizedEmail = userEmail.trim().toLowerCase();
  if (record.holderEmail && record.holderEmail.toLowerCase() !== normalizedEmail) {
    return { ok: false, error: 'Este Carnet ya está vinculado a otra cuenta de cliente.' };
  }

  if (!record.holderEmail) {
    carnets[idx] = { ...record, holderEmail: normalizedEmail };
    writeJsonFile(CARNETS_FILE, carnets);
  }

  return { ok: true, record: carnets[idx] };
}

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function selectCandidateProducts(queryText: string, activeProductId?: string | null) {
  const tokens = queryText
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);

  const scored = PRODUCTS.map((p) => {
    const hay = [
      p.id,
      p.brand,
      p.name,
      p.nameI18n?.ca || '',
      p.nameI18n?.en || '',
      p.category,
      p.summary,
      p.sports.join(' '),
      p.positions.join(' '),
      ...p.variants.map((v) => `${v.sku} ${v.color}`),
    ]
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    let score = 0;
    if (activeProductId && p.id === activeProductId) score += 20;
    if (p.isBestSeller) score += 3;
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 5;
    }
    return { p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 15).map((s) => s.p);
}

function parseAssistantJson(raw: string): { reply: string; suggestedProductIds: string[] } {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    const parsed = JSON.parse(cleaned) as { reply?: unknown; suggestedProductIds?: unknown };
    const reply = typeof parsed.reply === 'string' ? parsed.reply : '';
    const ids = Array.isArray(parsed.suggestedProductIds)
      ? parsed.suggestedProductIds.map((x) => String(x))
      : [];
    return { reply, suggestedProductIds: ids };
  } catch {
    return { reply: cleaned, suggestedProductIds: [] };
  }
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function createServer() {
  ensureDataFiles();
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, catalogCount: PRODUCTS.length });
  });

  app.get('/api/products', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || 'Todo');
    const brand = String(req.query.brand || 'Todo');
    const sport = String(req.query.sport || 'Todo');
    const position = String(req.query.position || 'Todo');

    const filtered = PRODUCTS.filter((p) => {
      if (category !== 'Todo' && p.category !== category) return false;
      if (brand !== 'Todo' && p.brand !== brand) return false;
      if (sport !== 'Todo' && !p.sports.includes(sport)) return false;
      if (position !== 'Todo' && !p.positions.includes(position) && !p.positions.includes('Todas')) return false;
      if (q) {
        const hay = `${p.id} ${p.brand} ${p.name} ${p.nameI18n?.ca || ''} ${p.nameI18n?.en || ''} ${p.summary} ${p.summaryI18n?.ca || ''} ${p.summaryI18n?.en || ''} ${p.category} ${p.variants.map((v) => `${v.sku} ${v.color}`).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    res.json({ products: filtered, total: filtered.length });
  });

  app.get('/api/products/:id', (req, res) => {
    const id = req.params.id;
    const product = PRODUCTS.find((p) => p.id === id || p.variants.some((v) => v.sku === id));
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json({ product });
  });

  // --- Auth & Account routes ---
  app.get('/api/auth/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    res.json({ user: user ? toPublicUser(user) : null });
  });

  app.post('/api/auth/register', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const body = req.body as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      address?: string;
      carnetNumber?: string;
    };

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();
    const carnetRaw = String(body.carnetNumber || '').trim().toUpperCase();

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Introduce un nombre y un correo electrónico válidos.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }

    const users = readJsonFile<StoredUser[]>(USERS_FILE, []);
    if (users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Ya existe una cuenta registrada con este correo.' });
      return;
    }

    let verifiedCarnet: string | null = null;
    let carnetVerified = false;
    if (carnetRaw) {
      const check = verifyAndBindCarnet(carnetRaw, email);
      if (!check.ok) {
        res.status(400).json({ error: check.error });
        return;
      }
      verifiedCarnet = check.record.carnetNumber;
      carnetVerified = true;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const newUser: StoredUser = {
      id: `usr_${crypto.randomBytes(8).toString('hex')}`,
      name,
      email,
      phone,
      address,
      carnetNumber: verifiedCarnet,
      carnetVerified,
      isMember: carnetVerified,
      passwordHash: hashPassword(password, salt),
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeJsonFile(USERS_FILE, users);

    const token = createSession(newUser.id);
    setSessionCookie(req, res, token);
    res.status(201).json({ user: toPublicUser(newUser), token });
  });

  app.post('/api/auth/login', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const body = req.body as { email?: string; password?: string };
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      res.status(400).json({ error: 'Introduce tu correo y contraseña.' });
      return;
    }

    const users = readJsonFile<StoredUser[]>(USERS_FILE, []);
    const user = users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
      return;
    }

    const token = createSession(user.id);
    setSessionCookie(req, res, token);
    res.json({ user: toPublicUser(user), token });
  });

  app.put('/api/auth/profile', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const current = getAuthenticatedUser(req);
    if (!current) {
      res.status(401).json({ error: 'Debes iniciar sesión para actualizar tu cuenta.' });
      return;
    }

    const body = req.body as {
      name?: string;
      phone?: string;
      address?: string;
    };

    const users = readJsonFile<StoredUser[]>(USERS_FILE, []);
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    // Security: clients can update contact fields only; carnetVerified/isMember cannot be self-asserted here
    users[idx] = {
      ...users[idx],
      name: body.name !== undefined ? String(body.name).trim() || users[idx].name : users[idx].name,
      phone: body.phone !== undefined ? String(body.phone).trim() : users[idx].phone,
      address: body.address !== undefined ? String(body.address).trim() : users[idx].address,
    };

    writeJsonFile(USERS_FILE, users);
    res.json({ user: toPublicUser(users[idx]) });
  });

  app.post('/api/carnet/verify', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const current = getAuthenticatedUser(req);
    if (!current) {
      res.status(401).json({ error: 'Inicia sesión primero en tu cuenta Futbolmania para validar tu Carnet.' });
      return;
    }

    const body = req.body as { carnetNumber?: string; holderEmail?: string };
    const carnetCode = String(body.carnetNumber || '').trim().toUpperCase();
    const checkEmail = String(body.holderEmail || current.email).trim().toLowerCase();

    if (checkEmail !== current.email) {
      res.status(400).json({ error: 'El correo de verificación debe coincidir con el de tu cuenta.' });
      return;
    }

    const verification = verifyAndBindCarnet(carnetCode, current.email);
    if (!verification.ok) {
      res.status(400).json({ error: verification.error });
      return;
    }

    const users = readJsonFile<StoredUser[]>(USERS_FILE, []);
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    users[idx] = {
      ...users[idx],
      carnetNumber: verification.record.carnetNumber,
      carnetVerified: true,
      isMember: true,
    };
    writeJsonFile(USERS_FILE, users);
    res.json({ user: toPublicUser(users[idx]) });
  });

  app.post('/api/carnet/join', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }

    const current = getAuthenticatedUser(req);
    const body = req.body as { email?: string; paymentMethod?: string };
    const email = (current ? current.email : String(body.email || '')).trim().toLowerCase();
    const paymentMethod = String(body.paymentMethod || 'Tarjeta').trim() || 'Tarjeta';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Introduce un correo electrónico válido para darte de alta como Socio.' });
      return;
    }

    const users = readJsonFile<StoredUser[]>(USERS_FILE, []);
    let userIdx = current ? users.findIndex((u) => u.id === current.id) : -1;

    if (!current) {
      const existing = users.find((u) => u.email === email);
      if (existing) {
        res.status(409).json({
          error: 'Ya existe una cuenta con este correo. Inicia sesión arriba primero para activar tu Carnet de 5 €.',
        });
        return;
      }
    }

    if (userIdx !== -1 && users[userIdx].carnetVerified && users[userIdx].carnetNumber) {
      res.json({ user: toPublicUser(users[userIdx]), alreadyMember: true });
      return;
    }

    const carnets = readJsonFile<CarnetRecord[]>(CARNETS_FILE, DEFAULT_CARNETS);
    let nextNum = 1004;
    while (carnets.some((c) => c.carnetNumber === `FM-2026-${nextNum}`)) {
      nextNum++;
    }
    const carnetNumber = `FM-2026-${nextNum}`;
    const displayName =
      userIdx !== -1
        ? users[userIdx].name
        : email
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Socio Futbolmania';

    const newCarnet: CarnetRecord = {
      carnetNumber,
      holderName: displayName,
      holderEmail: email,
      status: 'active',
      issuedAt: new Date().toISOString(),
    };
    carnets.unshift(newCarnet);
    writeJsonFile(CARNETS_FILE, carnets);

    let issuedToken: string | undefined;
    if (userIdx === -1) {
      const salt = crypto.randomBytes(16).toString('hex');
      const randomSecret = crypto.randomBytes(24).toString('hex');
      const newUser: StoredUser = {
        id: `usr_${crypto.randomBytes(8).toString('hex')}`,
        name: displayName,
        email,
        phone: '',
        address: '',
        carnetNumber,
        carnetVerified: true,
        isMember: true,
        passwordSalt: salt,
        passwordHash: hashPassword(randomSecret, salt),
        createdAt: new Date().toISOString(),
      };
      users.unshift(newUser);
      userIdx = 0;
      issuedToken = createSession(newUser.id);
      setSessionCookie(req, res, issuedToken);
    } else {
      users[userIdx] = {
        ...users[userIdx],
        carnetNumber,
        carnetVerified: true,
        isMember: true,
      };
    }
    writeJsonFile(USERS_FILE, users);

    // Record the 5 EUR Carnet Futbolmaniaco alta order
    const orders = readJsonFile<OrderRecord[]>(ORDERS_FILE, []);
    const carnetOrder: OrderRecord = {
      id: `SOC-${Date.now().toString(36).toUpperCase()}`,
      userId: users[userIdx].id,
      createdAt: new Date().toISOString(),
      status: 'confirmado',
      deliveryType: 'shipping',
      paymentMethod,
      promoCode: null,
      discountAmount: 0,
      shippingCost: 0,
      total: 5,
      customer: {
        name: users[userIdx].name,
        email: users[userIdx].email,
        phone: users[userIdx].phone || '-',
        address: 'Carnet Digital Futbolmaniaco',
      },
      items: [
        {
          productId: 'CARNET-SOCIO-5',
          sku: carnetNumber,
          name: 'Carnet Futbolmaniaco (Alta Socio · Pago único)',
          brand: 'Futbolmania',
          variantLabel: 'Alta Socio',
          size: null,
          qty: 1,
          unitPrice: 5,
          image: '/src/assets/images/logo_futbolmania_dark.png',
        },
      ],
    };
    orders.unshift(carnetOrder);
    writeJsonFile(ORDERS_FILE, orders);

    res.status(201).json({
      user: toPublicUser(users[userIdx]),
      token: issuedToken,
      carnet: newCarnet,
      order: carnetOrder,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const token = extractSessionToken(req);
    if (token) deleteSession(token);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // --- Protected Store Admin / Customer Database routes ---
  app.get('/api/admin/status', (req, res) => {
    const envCode = (process.env.ADMIN_PASSCODE || '').trim();
    const fileConfig = readAdminConfig();
    res.json({
      configured: Boolean(envCode || fileConfig),
      usesEnvPasscode: Boolean(envCode),
      authenticated: isAdminAuthenticated(req),
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const envCode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envCode || readAdminConfig()) {
      res.status(403).json({ error: 'La clave de administrador ya está configurada. Inicia sesión.' });
      return;
    }
    const body = req.body as { passcode?: string };
    const passcode = String(body.passcode || '').trim();
    if (passcode.length < 6) {
      res.status(400).json({ error: 'El código de administrador debe tener al menos 6 caracteres.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const config: AdminConfig = {
      adminHash: hashPassword(passcode, salt),
      adminSalt: salt,
      createdAt: new Date().toISOString(),
    };
    writeJsonFile(ADMIN_CONFIG_FILE, config);
    const token = createAdminSession();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const body = req.body as { passcode?: string };
    const passcode = String(body.passcode || '').trim();
    if (!passcode) {
      res.status(400).json({ error: 'Introduce el código de administrador.' });
      return;
    }

    const envCode = (process.env.ADMIN_PASSCODE || '').trim();
    let valid = false;
    if (envCode) {
      valid = safeEqualStrings(passcode, envCode);
    } else {
      const cfg = readAdminConfig();
      if (!cfg) {
        res.status(400).json({ error: 'Primero configura una clave de administrador.' });
        return;
      }
      valid = verifyPassword(passcode, cfg.adminSalt, cfg.adminHash);
    }

    if (!valid) {
      res.status(401).json({ error: 'Código de administrador incorrecto.' });
      return;
    }

    const token = createAdminSession();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const target = hashToken(token);
      const next = readJsonFile<AdminSession[]>(ADMIN_SESSIONS_FILE, []).filter(
        (s) => s.tokenHash !== target && s.expiresAt > Date.now(),
      );
      writeJsonFile(ADMIN_SESSIONS_FILE, next);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/database', requireAdmin, (_req, res) => {
    const users = readJsonFile<StoredUser[]>(USERS_FILE, []).map(toPublicUser);
    const orders = readOrders();
    const carnets = readJsonFile<CarnetRecord[]>(CARNETS_FILE, DEFAULT_CARNETS);
    res.json({ users, orders, carnets });
  });

  app.put('/api/admin/users/:id/carnet', requireAdmin, (req, res) => {
    const targetId = req.params.id;
    const body = req.body as { verified?: boolean; carnetNumber?: string | null };
    const users = readJsonFile<StoredUser[]>(USERS_FILE, []);
    const idx = users.findIndex((u) => u.id === targetId);
    if (idx === -1) {
      res.status(404).json({ error: 'Cliente no encontrado.' });
      return;
    }

    const nextVerified = Boolean(body.verified);
    let nextNumber =
      body.carnetNumber !== undefined
        ? String(body.carnetNumber || '').trim().toUpperCase() || null
        : users[idx].carnetNumber;

    if (nextVerified && !nextNumber) {
      nextNumber = `FM-2026-${Math.floor(2000 + Math.random() * 7999)}`;
    }

    const carnets = readJsonFile<CarnetRecord[]>(CARNETS_FILE, DEFAULT_CARNETS);
    if (nextNumber) {
      const cIdx = carnets.findIndex((c) => c.carnetNumber === nextNumber);
      if (cIdx === -1 && nextVerified) {
        carnets.unshift({
          carnetNumber: nextNumber,
          holderName: users[idx].name,
          holderEmail: users[idx].email,
          status: 'active',
          issuedAt: new Date().toISOString(),
        });
      } else if (cIdx > -1) {
        carnets[cIdx] = {
          ...carnets[cIdx],
          status: nextVerified ? 'active' : 'revoked',
          holderEmail: users[idx].email,
        };
      }
      writeJsonFile(CARNETS_FILE, carnets);
    }

    users[idx] = {
      ...users[idx],
      carnetNumber: nextNumber,
      carnetVerified: nextVerified,
      isMember: nextVerified,
    };
    writeJsonFile(USERS_FILE, users);
    res.json({ user: toPublicUser(users[idx]) });
  });

  app.post('/api/admin/carnets', requireAdmin, (req, res) => {
    const body = req.body as { carnetNumber?: string; holderName?: string; holderEmail?: string | null };
    const rawCode = String(body.carnetNumber || `FM-2026-${Math.floor(2000 + Math.random() * 7999)}`)
      .trim()
      .toUpperCase();
    const holderName = String(body.holderName || 'Socio Futbolmania').trim();
    const holderEmail = body.holderEmail ? String(body.holderEmail).trim().toLowerCase() : null;

    const carnets = readJsonFile<CarnetRecord[]>(CARNETS_FILE, DEFAULT_CARNETS);
    if (carnets.some((c) => c.carnetNumber === rawCode)) {
      res.status(409).json({ error: 'Ese número de Carnet ya existe.' });
      return;
    }

    const created: CarnetRecord = {
      carnetNumber: rawCode,
      holderName,
      holderEmail,
      status: 'active',
      issuedAt: new Date().toISOString(),
    };
    carnets.unshift(created);
    writeJsonFile(CARNETS_FILE, carnets);
    res.status(201).json({ carnet: created });
  });

  // --- Orders ---
  app.get('/api/orders', (req, res) => {
    const authUser = getAuthenticatedUser(req);
    const allOrders = readOrders();
    const visible = authUser
      ? allOrders.filter((o) => o.userId === authUser.id || o.customer.email.toLowerCase() === authUser.email)
      : allOrders.filter((o) => !o.userId);
    res.json({ orders: visible });
  });

  app.post('/api/orders', (req, res) => {
    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin' });
      return;
    }
    const authUser = getAuthenticatedUser(req);
    const body = req.body as {
      items?: Array<{ productId: string; sku: string; size?: string | null; qty: number }>;
      deliveryType?: 'shipping' | 'pickup_bcn' | 'pickup_bdn';
      paymentMethod?: string;
      promoCode?: string | null;
      customer?: { name?: string; email?: string; phone?: string; address?: string };
    };

    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      res.status(400).json({ error: 'El pedido no contiene artículos.' });
      return;
    }

    const customerName = String(body.customer?.name || authUser?.name || '').trim();
    const customerEmail = String(body.customer?.email || authUser?.email || '').trim();
    const customerPhone = String(body.customer?.phone || authUser?.phone || '').trim();
    const deliveryType = body.deliveryType || 'shipping';
    const customerAddress = String(body.customer?.address || authUser?.address || '').trim();

    if (!customerName || !customerEmail || !customerPhone) {
      res.status(400).json({ error: 'Faltan datos de contacto del cliente.' });
      return;
    }
    if (deliveryType === 'shipping' && !customerAddress) {
      res.status(400).json({ error: 'Introduce una dirección de envío.' });
      return;
    }

    // Strict Carnet Socio pricing: only granted to authenticated users with verified Carnet
    const effectiveMember = authUser ? isUserVerifiedMember(authUser) : false;
    const verifiedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const reqItem of body.items) {
      const product = PRODUCTS.find((p) => p.id === reqItem.productId || p.variants.some((v) => v.sku === reqItem.sku));
      if (!product) continue;
      const variant = product.variants.find((v) => v.sku === reqItem.sku) || product.variants[0];
      const qty = Math.max(1, Math.min(20, Number(reqItem.qty) || 1));
      const unitPrice = getEffectivePrice(variant, effectiveMember);
      subtotal += unitPrice * qty;
      verifiedItems.push({
        productId: product.id,
        sku: variant.sku,
        name: product.name,
        brand: product.brand,
        variantLabel: variant.label,
        size: reqItem.size || null,
        qty,
        unitPrice,
        image: product.image,
      });
    }

    if (verifiedItems.length === 0) {
      res.status(400).json({ error: 'No se han podido verificar los productos.' });
      return;
    }

    const codeKey = body.promoCode ? body.promoCode.trim().toUpperCase() : '';
    const promo = codeKey && PROMO_CODES[codeKey] ? PROMO_CODES[codeKey] : null;
    const discountAmount = promo && subtotal >= promo.minTotal ? Number(((subtotal * promo.discountPct) / 100).toFixed(2)) : 0;
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const shippingCost = deliveryType === 'shipping' && afterDiscount < 50 ? 4.95 : 0;
    const total = Number((afterDiscount + shippingCost).toFixed(2));

    const order: OrderRecord = {
      id: `FM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      userId: authUser?.id || null,
      status: deliveryType === 'shipping' ? 'preparando' : 'listo_recogida',
      deliveryType,
      paymentMethod: String(body.paymentMethod || 'Tarjeta'),
      promoCode: discountAmount > 0 ? codeKey : null,
      discountAmount,
      shippingCost,
      total,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        address:
          deliveryType === 'shipping'
            ? customerAddress
            : deliveryType === 'pickup_bcn'
              ? 'Recogida Ronda de Sant Pau, 25 (Barcelona)'
              : 'Recogida Bèlgica, 65 (Badalona Outlet)',
      },
      items: verifiedItems,
    };

    saveOrder(order);
    res.status(201).json({ order });
  });

  // --- Fast Gemini Assistant with Customer Support routing ---
  app.post('/api/assistant', async (req, res) => {
    const { message, lang = 'es', history = [], context = {} } = req.body as {
      message?: string;
      lang?: Lang;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      context?: { activeTab?: string; cartCount?: number; activeProductId?: string | null };
    };

    const userText = String(message || '').trim();
    if (!userText) {
      res.status(400).json({ error: 'Empty message' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error: 'El asistente inteligente requiere la clave GEMINI_API_KEY configurada en el servidor.',
      });
      return;
    }

    const candidates = selectCandidateProducts(userText, context.activeProductId);
    const compactCatalog = candidates
      .map((p) => {
        const v0 = p.variants[0];
        return `${p.id}|${p.brand}|${getProductName(p, lang)}|${p.category}|${getEffectivePrice(v0, false)}€|${getProductSummary(p, lang)}`;
      })
      .join('\n');

    const languageName = lang === 'ca' ? 'Catalán (Català)' : lang === 'en' ? 'English' : 'Español';

    const systemInstruction = `Eres el asistente virtual oficial de Futbolmania (Barcelona: Ronda de Sant Pau 25 y Badalona Outlet Bèlgica 65).
Responde en ${languageName}, claro, rápido y directo (máx. 3 frases). Sin emojis.
1. Recomienda hasta 3 artículos EXACTOS usando su ID en suggestedProductIds.
2. Tallas: botas EU 38-48 (dejar 0.5 cm), guantes 6-12, ropa XS-XXL.
3. Carnet Futbolmaniaco: requiere iniciar sesión en Perfil y validar el nº de Carnet oficial para aplicar tarifa socio en ficha y bolsa.
4. Códigos promo: EXTRA15 (>30€), EXTRA20 (>60€), EXTRA25 (>90€), BLACKW2 (>40€). Envío 24/48h gratis desde 50€, recogida en tienda en 2h, devoluciones 30 días.
5. Atención al Cliente humano: si el cliente tiene un fallo, incidencia de pedido o prefiere hablar con una persona, indícale que puede usar los botones de Atención al Cliente justo debajo del chat (Tel: 830 83 00 00 o atencioncliente@futbolmania.com).
Contexto: pestaña=${context.activeTab || 'inicio'}, bolsa=${context.cartCount || 0}.
Artículos:\n${compactCatalog}`;

    const recentTranscript = history
      .slice(-3)
      .map((h) => `${h.role === 'user' ? 'U' : 'A'}: ${h.text}`)
      .join('\n');

    const fullInput = recentTranscript ? `${recentTranscript}\nU: ${userText}` : userText;

    const callModel = async (model: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen') => {
      return withTimeout(
        ai.interactions.create({
          model,
          system_instruction: systemInstruction,
          input: fullInput,
          store: false,
          ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' } } : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                reply: { type: 'string' },
                suggestedProductIds: { type: 'array', items: { type: 'string' } },
              },
              required: ['reply', 'suggestedProductIds'],
            },
          },
        }),
        14000,
        model,
      );
    };

    try {
      let interaction;
      try {
        interaction = await callModel('gemini-3.5-flash-lite');
      } catch {
        interaction = await callModel('gemini-4-hydrogen');
      }

      const rawText = interaction.output_text?.trim() || '{}';
      const parsed = parseAssistantJson(rawText);
      const validIds = parsed.suggestedProductIds
        .map((id) => PRODUCTS.find((p) => p.id.toLowerCase() === id.trim().toLowerCase())?.id)
        .filter((id): id is string => Boolean(id))
        .slice(0, 3);

      res.json({
        reply: parsed.reply,
        suggestedProductIds: validIds,
      });
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Error al conectar con el asistente';
      res.status(502).json({ error: messageText });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Futbolmania server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
