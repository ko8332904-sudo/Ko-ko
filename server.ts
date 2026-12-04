import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(process.cwd(), '.voltex-data.json');

interface LiveMarketQuote {
  id: string;
  price: number;
  change: number;
  volumeLabel: string;
  history: number[];
  updatedAt: number;
}

interface AssetDefinition {
  id: string;
  source: 'binance' | 'yahoo';
  symbol: string;
}

const ASSET_DEFS: AssetDefinition[] = [
  // Crypto (Binance)
  { id: 'btc-usdt', source: 'binance', symbol: 'BTCUSDT' },
  { id: 'eth-usdt', source: 'binance', symbol: 'ETHUSDT' },
  { id: 'sol-usdt', source: 'binance', symbol: 'SOLUSDT' },
  { id: 'xrp-usdt', source: 'binance', symbol: 'XRPUSDT' },
  { id: 'bnb-usdt', source: 'binance', symbol: 'BNBUSDT' },
  // Stocks (Yahoo Finance)
  { id: 'aapl-usd', source: 'yahoo', symbol: 'AAPL' },
  { id: 'amzn-usd', source: 'yahoo', symbol: 'AMZN' },
  { id: 'googl-usd', source: 'yahoo', symbol: 'GOOGL' },
  { id: 'meta-usd', source: 'yahoo', symbol: 'META' },
  { id: 'msft-usd', source: 'yahoo', symbol: 'MSFT' },
  { id: 'nvda-usd', source: 'yahoo', symbol: 'NVDA' },
  { id: 'tsla-usd', source: 'yahoo', symbol: 'TSLA' },
  { id: 'spcx-usd', source: 'yahoo', symbol: 'SPCX' },
  // Commodities & Forex (Yahoo Finance)
  { id: 'xau-usd', source: 'yahoo', symbol: 'GC=F' },
  { id: 'xag-usd', source: 'yahoo', symbol: 'SI=F' },
  { id: 'cl-usd', source: 'yahoo', symbol: 'CL=F' },
  { id: 'eur-usd', source: 'yahoo', symbol: 'EURUSD=X' },
  { id: 'gbp-usd', source: 'yahoo', symbol: 'GBPUSD=X' },
];

function formatVolume(vol: number | undefined): string {
  if (!vol || !Number.isFinite(vol)) return '—';
  if (vol >= 1_000_000_000) return `${(vol / 1_000_000_000).toFixed(1)}B`;
  if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(1)}M`;
  if (vol >= 1_000) return `${(vol / 1_000).toFixed(1)}K`;
  return vol.toFixed(0);
}

let cachedQuotes: Record<string, LiveMarketQuote> = {};
let lastFetchTime = 0;
let inFlightFetch: Promise<Record<string, LiveMarketQuote>> | null = null;
const CACHE_TTL_MS = 2500;

async function fetchBinanceMarkets(): Promise<Record<string, LiveMarketQuote>> {
  const result: Record<string, LiveMarketQuote> = {};
  const binanceDefs = ASSET_DEFS.filter((d) => d.source === 'binance');
  const symbolsParam = encodeURIComponent(JSON.stringify(binanceDefs.map((d) => d.symbol)));

  const tickerRes = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${symbolsParam}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!tickerRes.ok) throw new Error(`Binance HTTP ${tickerRes.status}`);
  const tickers = (await tickerRes.json()) as Array<{
    symbol: string;
    lastPrice: string;
    priceChangePercent: string;
    volume: string;
  }>;

  // Fetch recent hourly candles for chart sparkline
  const klinePromises = binanceDefs.map(async (def) => {
    try {
      const kRes = await fetch(
        `https://api.binance.com/api/v3/klines?symbol=${def.symbol}&interval=1h&limit=16`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (!kRes.ok) return { id: def.id, closes: [] as number[] };
      const kData = (await kRes.json()) as Array<Array<string | number>>;
      const closes = kData.map((row) => parseFloat(String(row[4]))).filter(Number.isFinite);
      return { id: def.id, closes };
    } catch {
      return { id: def.id, closes: [] as number[] };
    }
  });

  const klineResults = await Promise.all(klinePromises);
  const klineMap = new Map(klineResults.map((k) => [k.id, k.closes]));

  for (const t of tickers) {
    const def = binanceDefs.find((d) => d.symbol === t.symbol);
    if (!def) continue;
    const price = parseFloat(t.lastPrice);
    const change = parseFloat(t.priceChangePercent);
    const vol = parseFloat(t.volume);
    const history = klineMap.get(def.id) ?? [];
    if (Number.isFinite(price)) {
      result[def.id] = {
        id: def.id,
        price,
        change: Number.isFinite(change) ? change : 0,
        volumeLabel: formatVolume(vol),
        history: history.length >= 2 ? history : [price * 0.99, price],
        updatedAt: Date.now(),
      };
    }
  }
  return result;
}

async function fetchYahooQuote(def: AssetDefinition, range = '1d', interval = '1h'): Promise<LiveMarketQuote | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      def.symbol
    )}?range=${range}&interval=${interval}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            regularMarketPrice?: number;
            chartPreviousClose?: number;
            previousClose?: number;
            regularMarketVolume?: number;
          };
          indicators?: {
            quote?: Array<{
              close?: Array<number | null>;
            }>;
          };
        }>;
      };
    };

    const item = json.chart?.result?.[0];
    const meta = item?.meta;
    if (!meta || !Number.isFinite(meta.regularMarketPrice)) return null;

    const price = Number(meta.regularMarketPrice);
    const prev = Number(meta.chartPreviousClose ?? meta.previousClose ?? price);
    const change = prev > 0 ? ((price - prev) / prev) * 100 : 0;
    const rawCloses = item?.indicators?.quote?.[0]?.close ?? [];
    const closes = rawCloses.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const history = closes.length >= 2 ? closes.slice(-24) : [prev, price];
    if (history[history.length - 1] !== price) {
      history[history.length - 1] = price;
    }

    return {
      id: def.id,
      price,
      change,
      volumeLabel: formatVolume(meta.regularMarketVolume),
      history,
      updatedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

async function refreshAllMarkets(): Promise<Record<string, LiveMarketQuote>> {
  const now = Date.now();
  if (now - lastFetchTime < CACHE_TTL_MS && Object.keys(cachedQuotes).length > 0) {
    return cachedQuotes;
  }
  if (inFlightFetch) return inFlightFetch;

  inFlightFetch = (async () => {
    const next: Record<string, LiveMarketQuote> = { ...cachedQuotes };
    const yahooDefs = ASSET_DEFS.filter((d) => d.source === 'yahoo');

    const [binanceRes, yahooRes] = await Promise.allSettled([
      fetchBinanceMarkets(),
      Promise.all(yahooDefs.map((d) => fetchYahooQuote(d))),
    ]);

    if (binanceRes.status === 'fulfilled') {
      Object.assign(next, binanceRes.value);
    }
    if (yahooRes.status === 'fulfilled') {
      for (const q of yahooRes.value) {
        if (q) next[q.id] = q;
      }
    }

    cachedQuotes = next;
    lastFetchTime = Date.now();
    inFlightFetch = null;
    return next;
  })();

  return inFlightFetch;
}

async function fetchCandlesForAsset(id: string, timeframe: string): Promise<number[]> {
  const def = ASSET_DEFS.find((d) => d.id === id);
  if (!def) return [];

  if (def.source === 'binance') {
    const tfMap: Record<string, string> = {
      '15m': '15m',
      '1H': '1h',
      '4H': '4h',
      '1D': '1d',
    };
    const interval = tfMap[timeframe] ?? '1h';
    try {
      const res = await fetch(
        `https://api.binance.com/api/v3/klines?symbol=${def.symbol}&interval=${interval}&limit=24`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (!res.ok) return [];
      const data = (await res.json()) as Array<Array<string | number>>;
      return data.map((row) => parseFloat(String(row[4]))).filter(Number.isFinite);
    } catch {
      return [];
    }
  }

  const yahooTfMap: Record<string, { range: string; interval: string }> = {
    '15m': { range: '1d', interval: '15m' },
    '1H': { range: '5d', interval: '1h' },
    '4H': { range: '1mo', interval: '1h' },
    '1D': { range: '3mo', interval: '1d' },
  };
  const cfg = yahooTfMap[timeframe] ?? yahooTfMap['1H'];
  const q = await fetchYahooQuote(def, cfg.range, cfg.interval);
  return q ? q.history : [];
}

interface WalletHolding {
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  fixedUsdPrice?: number;
}

interface OpenOrder {
  id: string;
  side: 'Buy' | 'Sell';
  orderType: 'Limit' | 'Market';
  pair: string;
  base: string;
  quote: string;
  amount: number;
  price: number;
  unitLabel: string;
  createdAt: string;
}

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  balance: number;
  active: boolean;
  holdings: WalletHolding[];
  fundingBalance: number;
  openOrders: OpenOrder[];
}

interface PendingRequest {
  id: string;
  userId: string;
  name: string;
  type: 'Deposit' | 'Withdraw';
  amount: number;
  method: string;
  destination?: string;
  receiptName?: string;
}

interface SupportMessage {
  id: string;
  userId?: string;
  sender: 'support' | 'user';
  text: string;
  time: string;
}

interface SupportTicket {
  id: string;
  userId: string;
  name: string;
  message: string;
  reply: string;
  messages: SupportMessage[];
}

interface ActivityLogEntry {
  id: string;
  action: string;
  time: string;
  tone: 'text-primary-text' | 'text-error' | 'text-success' | 'text-on-surface';
}

interface PlatformState {
  users: ManagedUser[];
  totalUsersCount: number;
  requests: PendingRequest[];
  supportTickets: SupportTicket[];
  activityLogs: ActivityLogEntry[];
}

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function fmtUsd(val: number): string {
  return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function createZeroHoldings(usdtAmount = 0): WalletHolding[] {
  return [{ symbol: 'USDT', name: 'TetherUS', balance: usdtAmount, decimals: 2, fixedUsdPrice: 1 }];
}

function getInitialPlatformState(): PlatformState {
  return {
    users: [
      {
        id: 'VTX-1089',
        name: 'Su Myat',
        email: 'sumyat@gmail.com',
        balance: 8420.0,
        active: true,
        holdings: createZeroHoldings(8420.0),
        fundingBalance: 1200.0,
        openOrders: [],
      },
      {
        id: 'VTX-1104',
        name: 'Kyaw Zin',
        email: 'kyawzin@gmail.com',
        balance: 51200.75,
        active: true,
        holdings: createZeroHoldings(51200.75),
        fundingBalance: 5000.0,
        openOrders: [],
      },
      {
        id: 'VTX-1137',
        name: 'Hnin Wai',
        email: 'hninwai@gmail.com',
        balance: 1940.1,
        active: false,
        holdings: createZeroHoldings(1940.1),
        fundingBalance: 0,
        openOrders: [],
      },
      {
        id: 'VTX-1192',
        name: 'Min Khant',
        email: 'minkhant@gmail.com',
        balance: 14680.0,
        active: true,
        holdings: createZeroHoldings(14680.0),
        fundingBalance: 2000.0,
        openOrders: [],
      },
    ],
    totalUsersCount: 1284,
    requests: [
      { id: 'REQ-801', userId: 'VTX-1089', name: 'Su Myat', type: 'Deposit', amount: 2500.0, method: 'USDT TRC20' },
      { id: 'REQ-802', userId: 'VTX-1104', name: 'Kyaw Zin', type: 'Withdraw', amount: 1200.0, method: 'KBZPay' },
    ],
    supportTickets: [
      {
        id: '#VTX-9485',
        userId: 'VTX-1137',
        name: 'Hnin Wai',
        message: 'My account is frozen. How to verify KYC?',
        reply: '',
        messages: [
          {
            id: 'MSG-9485-1',
            userId: 'VTX-1137',
            sender: 'user',
            text: 'My account is frozen. How to verify KYC?',
            time: '21:45',
          },
        ],
      },
    ],
    activityLogs: [
      { id: 'LOG-1', action: 'Admin session verified via 2FA', time: 'Just now', tone: 'text-primary-text' },
      { id: 'LOG-2', action: 'Frozen account VTX-1137 · Hnin Wai', time: '14m ago', tone: 'text-error' },
    ],
  };
}

function loadPlatformState(): PlatformState {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as PlatformState;
      if (parsed && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to clean initial state
  }
  const initial = getInitialPlatformState();
  savePlatformState(initial);
  return initial;
}

function savePlatformState(state: PlatformState): void {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist Voltex state:', err);
  }
}

let platformState: PlatformState = loadPlatformState();

function pushLog(action: string, tone: ActivityLogEntry['tone'] = 'text-on-surface') {
  platformState.activityLogs = [
    { id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, action, time: nowHHMM(), tone },
    ...platformState.activityLogs.slice(0, 19),
  ];
}

function applyUserBalanceDelta(userId: string, delta: number): ManagedUser | null {
  const idx = platformState.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const user = platformState.users[idx];
  const nextHoldings = (user.holdings && user.holdings.length > 0 ? user.holdings : createZeroHoldings(user.balance)).map(
    (h) => ({ ...h })
  );
  const usdt = nextHoldings.find((h) => h.symbol === 'USDT');
  if (usdt) {
    usdt.balance = Math.max(0, Number((usdt.balance + delta).toFixed(2)));
  } else {
    nextHoldings.unshift({
      symbol: 'USDT',
      name: 'TetherUS',
      balance: Math.max(0, Number(delta.toFixed(2))),
      decimals: 2,
      fixedUsdPrice: 1,
    });
  }
  const nextBalance = Math.max(0, Number((user.balance + delta).toFixed(2)));
  const updated: ManagedUser = {
    ...user,
    balance: nextBalance,
    holdings: nextHoldings,
  };
  platformState.users[idx] = updated;
  return updated;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json());

  app.get('/api/state', (_req, res) => {
    res.json({ ok: true, state: platformState });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const isSignup = Boolean(req.body?.isSignup);

    if (!email) {
      res.status(400).json({ ok: false, error: 'Email is required' });
      return;
    }

    let user = platformState.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      const cleanName = name || email.split('@')[0] || 'New User';
      const newId = `VTX-${1200 + platformState.users.length}`;
      user = {
        id: newId,
        name: cleanName,
        email,
        balance: 0,
        active: true,
        holdings: createZeroHoldings(0),
        fundingBalance: 0,
        openOrders: [],
      };
      platformState.users = [user, ...platformState.users];
      platformState.totalUsersCount += 1;
      pushLog(`Registered new user ${newId} · ${cleanName}`, 'text-primary-text');
      savePlatformState(platformState);
    } else if (isSignup && name) {
      user.name = name;
      savePlatformState(platformState);
    }

    res.json({ ok: true, user, state: platformState });
  });

  app.post('/api/users/create', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const rawBalance = Number(req.body?.balance);
    const balance = Number.isFinite(rawBalance) ? Math.max(0, Number(rawBalance.toFixed(2))) : 0;

    if (!name) {
      res.status(400).json({ ok: false, error: 'Name is required' });
      return;
    }

    const cleanEmail = email || `${name.toLowerCase().replace(/\s+/g, '')}@gmail.com`;
    const newId = `VTX-${1200 + platformState.users.length}`;
    const newUser: ManagedUser = {
      id: newId,
      name,
      email: cleanEmail,
      balance,
      active: true,
      holdings: createZeroHoldings(balance),
      fundingBalance: 0,
      openOrders: [],
    };
    platformState.users = [newUser, ...platformState.users];
    platformState.totalUsersCount += 1;
    pushLog(`Created user ${newId} (${name})`, 'text-primary-text');
    savePlatformState(platformState);
    res.json({ ok: true, user: newUser, state: platformState });
  });

  app.post('/api/admin/adjust-balance', (req, res) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    const delta = Number(req.body?.delta);
    if (!userId || !Number.isFinite(delta) || delta === 0) {
      res.status(400).json({ ok: false, error: 'Valid userId and non-zero delta required' });
      return;
    }

    const updated = applyUserBalanceDelta(userId, delta);
    if (!updated) {
      res.status(404).json({ ok: false, error: 'User not found' });
      return;
    }

    pushLog(
      `${delta >= 0 ? 'Added' : 'Deducted'} ${fmtUsd(Math.abs(delta))} ${delta >= 0 ? 'to' : 'from'} ${userId} (${updated.name})`,
      delta >= 0 ? 'text-success' : 'text-error'
    );
    savePlatformState(platformState);
    res.json({ ok: true, user: updated, state: platformState });
  });

  app.post('/api/admin/set-balance', (req, res) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    const targetBalance = Number(req.body?.balance);
    if (!userId || !Number.isFinite(targetBalance) || targetBalance < 0) {
      res.status(400).json({ ok: false, error: 'Valid userId and non-negative balance required' });
      return;
    }
    const idx = platformState.users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'User not found' });
      return;
    }
    const user = platformState.users[idx];
    const nextBalance = Number(targetBalance.toFixed(2));
    platformState.users[idx] = {
      ...user,
      balance: nextBalance,
      holdings: createZeroHoldings(nextBalance),
      fundingBalance: Math.min(user.fundingBalance || 0, nextBalance),
    };
    pushLog(`Set ${userId} (${user.name}) balance to ${fmtUsd(nextBalance)}`, 'text-primary-text');
    savePlatformState(platformState);
    res.json({ ok: true, user: platformState.users[idx], state: platformState });
  });

  app.post('/api/admin/toggle-status', (req, res) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    const idx = platformState.users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'User not found' });
      return;
    }
    const nextActive = !platformState.users[idx].active;
    platformState.users[idx] = { ...platformState.users[idx], active: nextActive };
    pushLog(`${nextActive ? 'Activated' : 'Froze'} ${userId}`, nextActive ? 'text-success' : 'text-error');
    savePlatformState(platformState);
    res.json({ ok: true, state: platformState });
  });

  app.post('/api/admin/update-user', (req, res) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    const newId = typeof req.body?.newId === 'string' ? req.body.newId.trim() : '';
    const newName = typeof req.body?.newName === 'string' ? req.body.newName.trim() : '';
    const newEmail = typeof req.body?.newEmail === 'string' ? req.body.newEmail.trim() : '';

    const idx = platformState.users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'User not found' });
      return;
    }
    if (!newId || !newName) {
      res.status(400).json({ ok: false, error: 'User ID and Name cannot be empty' });
      return;
    }
    if (newId !== userId && platformState.users.some((u) => u.id === newId)) {
      res.status(409).json({ ok: false, error: 'Another user already has that ID' });
      return;
    }

    const oldUser = platformState.users[idx];
    const updatedUser: ManagedUser = {
      ...oldUser,
      id: newId,
      name: newName,
      email: newEmail || oldUser.email,
    };
    platformState.users[idx] = updatedUser;

    // Keep linked requests and support tickets in sync
    platformState.requests = platformState.requests.map((r) =>
      r.userId === userId ? { ...r, userId: newId, name: newName } : r
    );
    platformState.supportTickets = platformState.supportTickets.map((tk) =>
      tk.userId === userId
        ? {
            ...tk,
            userId: newId,
            name: newName,
            messages: (tk.messages || []).map((m) =>
              m.userId === userId ? { ...m, userId: newId } : m
            ),
          }
        : tk
    );

    pushLog(`Updated profile ${userId} → ${newId} · ${newName}`, 'text-primary-text');
    savePlatformState(platformState);
    res.json({ ok: true, user: updatedUser, state: platformState });
  });

  app.post('/api/admin/delete-user', (req, res) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    platformState.users = platformState.users.filter((u) => u.id !== userId);
    platformState.totalUsersCount = Math.max(0, platformState.totalUsersCount - 1);
    pushLog(`Removed user ${userId}`, 'text-error');
    savePlatformState(platformState);
    res.json({ ok: true, state: platformState });
  });

  app.post('/api/requests', (req, res) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    const name = typeof req.body?.name === 'string' ? req.body.name : 'User';
    const type = req.body?.type === 'Withdraw' ? 'Withdraw' : 'Deposit';
    const amount = Number(req.body?.amount);
    const method = typeof req.body?.method === 'string' ? req.body.method : 'USDT TRC20';
    const destination = typeof req.body?.destination === 'string' ? req.body.destination : undefined;
    const receiptName = typeof req.body?.receiptName === 'string' ? req.body.receiptName : undefined;

    if (!userId || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ ok: false, error: 'Invalid request payload' });
      return;
    }

    const reqItem: PendingRequest = {
      id: `REQ-${Math.floor(810 + Math.random() * 9189)}`,
      userId,
      name,
      type,
      amount: Number(amount.toFixed(2)),
      method,
      destination,
      receiptName,
    };
    platformState.requests = [reqItem, ...platformState.requests];
    pushLog(
      `New ${type.toLowerCase()} request ${fmtUsd(amount)} from ${name} (${userId})`,
      'text-primary-text'
    );
    savePlatformState(platformState);
    res.json({ ok: true, request: reqItem, state: platformState });
  });

  app.post('/api/admin/requests/:id/approve', (req, res) => {
    const reqId = req.params.id;
    const target = platformState.requests.find((r) => r.id === reqId);
    if (!target) {
      res.status(404).json({ ok: false, error: 'Request not found' });
      return;
    }
    const delta = target.type === 'Deposit' ? target.amount : -target.amount;
    applyUserBalanceDelta(target.userId, delta);
    platformState.requests = platformState.requests.filter((r) => r.id !== reqId);
    pushLog(
      `Approved ${target.type.toLowerCase()} ${fmtUsd(target.amount)} for ${target.userId}`,
      'text-success'
    );
    savePlatformState(platformState);
    res.json({ ok: true, state: platformState });
  });

  app.post('/api/admin/requests/:id/reject', (req, res) => {
    const reqId = req.params.id;
    const target = platformState.requests.find((r) => r.id === reqId);
    if (!target) {
      res.status(404).json({ ok: false, error: 'Request not found' });
      return;
    }
    platformState.requests = platformState.requests.filter((r) => r.id !== reqId);
    pushLog(
      `Rejected ${target.type.toLowerCase()} ${fmtUsd(target.amount)} for ${target.userId}`,
      'text-error'
    );
    savePlatformState(platformState);
    res.json({ ok: true, state: platformState });
  });

  app.post('/api/support/message', (req, res) => {
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    const name = typeof req.body?.name === 'string' ? req.body.name : 'User';
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!userId || !text) {
      res.status(400).json({ ok: false, error: 'userId and text required' });
      return;
    }

    const msg: SupportMessage = {
      id: `MSG-${Date.now()}`,
      userId,
      sender: 'user',
      text,
      time: nowHHMM(),
    };

    const existingIdx = platformState.supportTickets.findIndex((tk) => tk.userId === userId);
    if (existingIdx !== -1) {
      const existing = platformState.supportTickets[existingIdx];
      const updatedTicket: SupportTicket = {
        ...existing,
        name,
        message: text,
        reply: '',
        messages: [...(existing.messages || []), msg],
      };
      platformState.supportTickets = [
        updatedTicket,
        ...platformState.supportTickets.filter((_, i) => i !== existingIdx),
      ];
    } else {
      const ticketId = `#VTX-${Math.floor(1000 + Math.random() * 9000)}`;
      const newTicket: SupportTicket = {
        id: ticketId,
        userId,
        name,
        message: text,
        reply: '',
        messages: [msg],
      };
      platformState.supportTickets = [newTicket, ...platformState.supportTickets];
    }

    pushLog(`New support inquiry from ${name} (${userId})`, 'text-primary-text');
    savePlatformState(platformState);
    res.json({ ok: true, state: platformState });
  });

  app.post('/api/support/reply', (req, res) => {
    const ticketId = typeof req.body?.ticketId === 'string' ? req.body.ticketId : '';
    const replyText = typeof req.body?.replyText === 'string' ? req.body.replyText.trim() : '';
    if (!ticketId || !replyText) {
      res.status(400).json({ ok: false, error: 'ticketId and replyText required' });
      return;
    }

    const idx = platformState.supportTickets.findIndex((tk) => tk.id === ticketId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'Ticket not found' });
      return;
    }

    const tk = platformState.supportTickets[idx];
    const replyMsg: SupportMessage = {
      id: `MSG-${Date.now()}`,
      userId: tk.userId,
      sender: 'support',
      text: replyText,
      time: nowHHMM(),
    };
    platformState.supportTickets[idx] = {
      ...tk,
      reply: replyText,
      messages: [...(tk.messages || []), replyMsg],
    };

    pushLog(`Replied to ${ticketId} (${tk.name})`, 'text-primary-text');
    savePlatformState(platformState);
    res.json({ ok: true, state: platformState });
  });

  app.post('/api/users/:id/wallet-sync', (req, res) => {
    const userId = req.params.id;
    const idx = platformState.users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'User not found' });
      return;
    }
    const user = platformState.users[idx];
    const holdings = Array.isArray(req.body?.holdings) ? (req.body.holdings as WalletHolding[]) : user.holdings;
    const fundingBalance = Number.isFinite(Number(req.body?.fundingBalance))
      ? Number(req.body.fundingBalance)
      : user.fundingBalance;
    const openOrders = Array.isArray(req.body?.openOrders) ? (req.body.openOrders as OpenOrder[]) : user.openOrders;
    const balance = Number.isFinite(Number(req.body?.balance))
      ? Number(Number(req.body.balance).toFixed(2))
      : user.balance;

    platformState.users[idx] = {
      ...user,
      holdings,
      fundingBalance,
      openOrders,
      balance,
    };
    savePlatformState(platformState);
    res.json({ ok: true, user: platformState.users[idx], state: platformState });
  });

  app.get('/api/markets', async (_req, res) => {
    try {
      const quotes = await refreshAllMarkets();
      res.json({ ok: true, quotes, timestamp: Date.now() });
    } catch (err) {
      res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Market fetch failed' });
    }
  });

  app.get('/api/markets/:id/candles', async (req, res) => {
    const id = req.params.id;
    const tf = typeof req.query.tf === 'string' ? req.query.tf : '1H';
    try {
      const history = await fetchCandlesForAsset(id, tf);
      res.json({ ok: true, id, tf, history });
    } catch {
      res.status(500).json({ ok: false, history: [] });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'voltex-trade' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Voltex server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
