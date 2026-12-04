import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  ActivityLogEntry,
  ManagedUser,
  MarketAsset,
  OpenOrder,
  PageRoute,
  PendingRequest,
  SupportMessage,
  SupportTicket,
  UserSettings,
  WalletHolding,
} from '../types/voltex';

const INITIAL_MARKETS: MarketAsset[] = [
  {
    id: 'btc-usdt',
    pair: 'BTC / USDT',
    base: 'BTC',
    quote: 'USDT',
    name: 'Bitcoin',
    category: 'crypto',
    categoryLabel: 'Crypto',
    price: 53020.34,
    decimals: 2,
    prefix: '$',
    change: -11.26,
    lastTickDirection: null,
    volumeLabel: '28.4K',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Amount (BTC)',
    defaultAmount: 0.05,
    amountStep: 0.001,
    unitSingular: 'BTC',
    unitPlural: 'BTC',
    history: [59745, 58400, 57120, 56300, 55100, 54200, 53600, 53020.34],
  },
  {
    id: 'eth-usdt',
    pair: 'ETH / USDT',
    base: 'ETH',
    quote: 'USDT',
    name: 'Ethereum',
    category: 'crypto',
    categoryLabel: 'Crypto',
    price: 2340.5,
    decimals: 2,
    prefix: '$',
    change: 1.92,
    lastTickDirection: null,
    volumeLabel: '142.8K',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Amount (ETH)',
    defaultAmount: 0.5,
    amountStep: 0.01,
    unitSingular: 'ETH',
    unitPlural: 'ETH',
    history: [2290, 2305, 2312, 2308, 2320, 2331, 2335, 2340.5],
  },
  {
    id: 'sol-usdt',
    pair: 'SOL / USDT',
    base: 'SOL',
    quote: 'USDT',
    name: 'Solana',
    category: 'crypto',
    categoryLabel: 'Crypto',
    price: 162.4,
    decimals: 2,
    prefix: '$',
    change: -1.15,
    lastTickDirection: null,
    volumeLabel: '890.2K',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Amount (SOL)',
    defaultAmount: 5,
    amountStep: 0.1,
    unitSingular: 'SOL',
    unitPlural: 'SOL',
    history: [165.4, 164.8, 164.2, 163.9, 163.2, 162.8, 162.6, 162.4],
  },
  {
    id: 'xrp-usdt',
    pair: 'XRP / USDT',
    base: 'XRP',
    quote: 'USDT',
    name: 'Ripple',
    category: 'crypto',
    categoryLabel: 'Crypto',
    price: 1.48,
    decimals: 4,
    prefix: '$',
    change: 4.12,
    lastTickDirection: null,
    volumeLabel: '64.1M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Amount (XRP)',
    defaultAmount: 250,
    amountStep: 10,
    unitSingular: 'XRP',
    unitPlural: 'XRP',
    history: [1.41, 1.42, 1.43, 1.44, 1.45, 1.46, 1.47, 1.48],
  },
  {
    id: 'bnb-usdt',
    pair: 'BNB / USDT',
    base: 'BNB',
    quote: 'USDT',
    name: 'BNB',
    category: 'crypto',
    categoryLabel: 'Crypto',
    price: 618.2,
    decimals: 2,
    prefix: '$',
    change: 0.75,
    lastTickDirection: null,
    volumeLabel: '18.6K',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Amount (BNB)',
    defaultAmount: 1.5,
    amountStep: 0.1,
    unitSingular: 'BNB',
    unitPlural: 'BNB',
    history: [612.2, 613.5, 614.1, 615.0, 615.8, 616.9, 617.4, 618.2],
  },
  {
    id: 'aapl-usd',
    pair: 'AAPL / USDT',
    base: 'AAPL',
    quote: 'USDT',
    name: 'Apple',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 350.95,
    decimals: 2,
    prefix: '$',
    change: -0.07,
    lastTickDirection: null,
    volumeLabel: '41.2M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (AAPL)',
    defaultAmount: 10,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [351.4, 351.2, 351.5, 351.1, 350.8, 351.0, 350.9, 350.95],
  },
  {
    id: 'amzn-usd',
    pair: 'AMZN / USDT',
    base: 'AMZN',
    quote: 'USDT',
    name: 'Amazon',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 262.47,
    decimals: 2,
    prefix: '$',
    change: 0.0,
    lastTickDirection: null,
    volumeLabel: '32.4M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (AMZN)',
    defaultAmount: 10,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [261.8, 262.0, 262.1, 262.3, 262.2, 262.4, 262.45, 262.47],
  },
  {
    id: 'xau-usd',
    pair: 'XAU / USDT',
    base: 'XAU',
    quote: 'USDT',
    name: 'Gold',
    category: 'forex',
    categoryLabel: 'Commodities',
    price: 3760.4,
    decimals: 2,
    prefix: '$',
    change: 2.2,
    lastTickDirection: null,
    volumeLabel: '87.5K',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Lots (XAU)',
    defaultAmount: 0.5,
    amountStep: 0.05,
    unitSingular: 'Lot',
    unitPlural: 'Lots',
    history: [3679.5, 3695.0, 3712.4, 3724.3, 3741.8, 3756.2, 3761.8, 3760.4],
  },
  {
    id: 'xag-usd',
    pair: 'XAG / USDT',
    base: 'XAG',
    quote: 'USDT',
    name: 'Silver',
    category: 'forex',
    categoryLabel: 'Commodities',
    price: 46.51,
    decimals: 4,
    prefix: '$',
    change: 3.99,
    lastTickDirection: null,
    volumeLabel: '62.1K',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Lots (XAG)',
    defaultAmount: 10,
    amountStep: 1,
    unitSingular: 'Lot',
    unitPlural: 'Lots',
    history: [44.7, 45.1, 45.3, 45.7, 45.9, 46.2, 46.4, 46.51],
  },
  {
    id: 'googl-usd',
    pair: 'GOOGL / USDT',
    base: 'GOOGL',
    quote: 'USDT',
    name: 'Google',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 291.63,
    decimals: 2,
    prefix: '$',
    change: -2.78,
    lastTickDirection: null,
    volumeLabel: '24.7M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (GOOGL)',
    defaultAmount: 10,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [299.8, 298.4, 297.1, 295.6, 294.2, 293.0, 292.1, 291.63],
  },
  {
    id: 'meta-usd',
    pair: 'META / USDT',
    base: 'META',
    quote: 'USDT',
    name: 'Meta Platforms',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 646.3,
    decimals: 2,
    prefix: '$',
    change: -0.26,
    lastTickDirection: null,
    volumeLabel: '14.9M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (META)',
    defaultAmount: 5,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [648.0, 647.6, 647.9, 647.1, 646.8, 646.5, 646.4, 646.3],
  },
  {
    id: 'msft-usd',
    pair: 'MSFT / USDT',
    base: 'MSFT',
    quote: 'USDT',
    name: 'Microsoft',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 476.54,
    decimals: 2,
    prefix: '$',
    change: 0.23,
    lastTickDirection: null,
    volumeLabel: '19.4M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (MSFT)',
    defaultAmount: 5,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [475.1, 475.4, 475.6, 475.9, 476.0, 476.2, 476.4, 476.54],
  },
  {
    id: 'nvda-usd',
    pair: 'NVDA / USDT',
    base: 'NVDA',
    quote: 'USDT',
    name: 'NVIDIA',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 151.72,
    decimals: 2,
    prefix: '$',
    change: -3.0,
    lastTickDirection: null,
    volumeLabel: '62.5M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (NVDA)',
    defaultAmount: 10,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [156.4, 155.8, 154.9, 154.1, 153.4, 152.8, 152.1, 151.72],
  },
  {
    id: 'tsla-usd',
    pair: 'TSLA / USDT',
    base: 'TSLA',
    quote: 'USDT',
    name: 'Tesla',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 424.59,
    decimals: 2,
    prefix: '$',
    change: 0.03,
    lastTickDirection: null,
    volumeLabel: '53.9M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (TSLA)',
    defaultAmount: 5,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [424.1, 424.3, 424.2, 424.4, 424.5, 424.4, 424.55, 424.59],
  },
  {
    id: 'spcx-usd',
    pair: 'SPCX / USDT',
    base: 'SPCX',
    quote: 'USDT',
    name: 'SpaceX',
    category: 'stock',
    categoryLabel: 'Stock',
    price: 138.68,
    decimals: 2,
    prefix: '$',
    change: 2.45,
    lastTickDirection: null,
    volumeLabel: '1.8M',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Shares (SPCX)',
    defaultAmount: 10,
    amountStep: 1,
    unitSingular: 'Share',
    unitPlural: 'Shares',
    history: [135.4, 136.0, 136.5, 137.1, 137.6, 138.0, 138.4, 138.68],
  },
  {
    id: 'cl-usd',
    pair: 'CL / USDT',
    base: 'CL',
    quote: 'USDT',
    name: 'Crude Oil',
    category: 'forex',
    categoryLabel: 'Commodities',
    price: 85.65,
    decimals: 4,
    prefix: '$',
    change: -1.54,
    lastTickDirection: null,
    volumeLabel: '214.0K',
    priceLabel: 'Price (USDT)',
    amountLabel: 'Contracts (CL)',
    defaultAmount: 5,
    amountStep: 1,
    unitSingular: 'Contract',
    unitPlural: 'Contracts',
    history: [87.0, 86.8, 86.5, 86.3, 86.1, 85.9, 85.75, 85.65],
  },
  {
    id: 'eur-usd',
    pair: 'EUR / USD',
    base: 'EUR',
    quote: 'USD',
    name: 'Euro / US Dollar',
    category: 'forex',
    categoryLabel: 'Forex',
    price: 1.0542,
    decimals: 4,
    prefix: '',
    change: 0.18,
    lastTickDirection: null,
    volumeLabel: '184.0M',
    priceLabel: 'Rate (USD)',
    amountLabel: 'Lots (EUR)',
    defaultAmount: 1.0,
    amountStep: 0.01,
    unitSingular: 'Lot',
    unitPlural: 'Lots',
    history: [1.0518, 1.0522, 1.0521, 1.0529, 1.0531, 1.0536, 1.0539, 1.0542],
  },
  {
    id: 'gbp-usd',
    pair: 'GBP / USD',
    base: 'GBP',
    quote: 'USD',
    name: 'Pound / US Dollar',
    category: 'forex',
    categoryLabel: 'Forex',
    price: 1.2718,
    decimals: 4,
    prefix: '',
    change: -0.14,
    lastTickDirection: null,
    volumeLabel: '98.4M',
    priceLabel: 'Rate (USD)',
    amountLabel: 'Lots (GBP)',
    defaultAmount: 1.0,
    amountStep: 0.01,
    unitSingular: 'Lot',
    unitPlural: 'Lots',
    history: [1.2741, 1.2738, 1.2735, 1.2731, 1.2728, 1.2724, 1.2721, 1.2718],
  },
];

function createDefaultHoldings(usdtAmount = 0): WalletHolding[] {
  return [{ symbol: 'USDT', name: 'TetherUS', balance: usdtAmount, decimals: 2, fixedUsdPrice: 1 }];
}

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatTsHHMM(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    const d = (ts as Timestamp).toDate();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  return nowHHMM();
}

function tsMillis(ts: unknown): number {
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return 0;
}

function generateAccountId(): string {
  return `VTX-${Math.floor(1000 + Math.random() * 9000)}`;
}

function sanitizeAccountCode(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_\-]/g, '');
  return cleaned.slice(0, 32);
}

export function formatMoney(val: number, decimals = 2, prefix = '$'): string {
  return (
    prefix +
    val.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

interface LiveApiResponse {
  ok: boolean;
  quotes?: Record<
    string,
    {
      id: string;
      price: number;
      change: number;
      volumeLabel: string;
      history: number[];
    }
  >;
}

interface VoltexContextValue {
  route: PageRoute;
  navigate: (next: PageRoute, pairId?: string) => void;
  authReady: boolean;
  isAuthenticated: boolean;
  isAdminUser: boolean;
  firebaseEmail: string;
  loginUser: (email?: string, name?: string, isSignup?: boolean) => Promise<{ ok: boolean; error?: string }>;
  loginAdminWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logoutUser: () => void;
  markets: MarketAsset[];
  marketFeedConnected: boolean;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  fetchCandles: (id: string, tf: '15m' | '1H' | '4H' | '1D') => Promise<number[]>;
  selectedPairId: string;
  setSelectedPairId: (id: string) => void;
  selectedMarket: MarketAsset;
  holdings: WalletHolding[];
  usdtBalance: number;
  fundingBalance: number;
  spotBalance: number;
  totalEquityUsd: number;
  transferBetweenAccounts: (from: 'spot' | 'funding', amount: number) => boolean;
  openOrders: OpenOrder[];
  placeOrder: (params: {
    side: 'Buy' | 'Sell';
    orderType: 'Limit' | 'Market';
    price: number;
    amount: number;
  }) => { ok: boolean; message: string };
  cancelOrder: (id: string) => void;
  cancelAllOrders: () => void;
  submitDepositProof: (amount: number, network: string, receiptName?: string) => void;
  submitWithdrawal: (
    amount: number,
    network: string,
    fee: number,
    address: string
  ) => { ok: boolean; message: string };
  supportMessages: SupportMessage[];
  sendSupportMessage: (text: string) => void;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  users: ManagedUser[];
  totalUsersCount: number;
  requests: PendingRequest[];
  supportTickets: SupportTicket[];
  selectedAdminTicketId: string;
  setSelectedAdminTicketId: (id: string) => void;
  activityLogs: ActivityLogEntry[];
  adjustUserBalance: (userId: string, delta: number) => Promise<boolean>;
  setUserBalance: (userId: string, balance: number) => Promise<boolean>;
  updateUserProfile: (
    userId: string,
    patch: { newId: string; newName: string; newEmail?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;
  createUser: (name: string, email: string, balance: number) => Promise<void>;
  approveRequest: (reqId: string) => void;
  rejectRequest: (reqId: string) => void;
  replySupportTicket: (ticketId: string, replyText: string) => void;
  currentUser: ManagedUser;
}

const VoltexContext = createContext<VoltexContextValue | null>(null);

export const VoltexProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>(() => {
    const params = new URLSearchParams(window.location.search);
    const r = params.get('route');
    if (r === 'admin' || r === 'admin-login') return r as PageRoute;
    if (window.location.hash.includes('admin') || window.location.pathname.includes('/admin')) {
      return 'admin-login';
    }
    return 'home';
  });
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminDocExists, setAdminDocExists] = useState(false);
  const pendingSignupNameRef = useRef<string>('');

  const [markets, setMarkets] = useState<MarketAsset[]>(INITIAL_MARKETS);
  const [marketFeedConnected, setMarketFeedConnected] = useState<boolean>(false);
  const [favorites, setFavorites] = useState<string[]>(['btc-usdt', 'aapl-usd', 'xau-usd', 'nvda-usd']);
  const [selectedPairId, setSelectedPairId] = useState<string>('btc-usdt');

  const [ownUserDoc, setOwnUserDoc] = useState<ManagedUser | null>(null);
  const [ownTicket, setOwnTicket] = useState<SupportTicket | null>(null);
  const [ownTicketMessages, setOwnTicketMessages] = useState<SupportMessage[]>([]);

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [rawSupportTickets, setRawSupportTickets] = useState<SupportTicket[]>([]);
  const [selectedAdminTicketId, setSelectedAdminTicketId] = useState<string>('');
  const [selectedAdminTicketMessages, setSelectedAdminTicketMessages] = useState<SupportMessage[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);

  const [settings, setSettings] = useState<UserSettings>({
    twoFactorEnabled: true,
    priceAlertsEnabled: true,
    displayCurrency: 'USD ($)',
    language: 'English',
    hideBalance: false,
  });

  const isAuthenticated = Boolean(firebaseUser && firebaseUser.emailVerified);
  const isBootstrappedAdmin = Boolean(
    firebaseUser?.email &&
      firebaseUser.emailVerified &&
      firebaseUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
  const isAdminUser = isBootstrappedAdmin || adminDocExists;

  useEffect(() => {
    const isAdminRoute = route === 'admin' || route === 'admin-login';
    const canonicalHref = window.location.origin + (isAdminRoute ? '/admin' : '/');

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalHref;

    let ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalHref;

    const robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (robotsMeta) {
      robotsMeta.content = isAdminRoute ? 'noindex, nofollow' : 'index, follow';
    }
  }, [route]);

  const ensureUserProfile = useCallback(async (fbUser: User, preferredName?: string) => {
    if (!fbUser.emailVerified) return;
    const userPath = `users/${fbUser.uid}`;
    const userRef = doc(db, 'users', fbUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const cleanPreferred = (preferredName || pendingSignupNameRef.current || '').trim();
        const fallbackName = fbUser.displayName || fbUser.email?.split('@')[0] || 'User';
        const finalName = (cleanPreferred || fallbackName).slice(0, 80);
        const finalEmail = (fbUser.email || '').slice(0, 160);
        pendingSignupNameRef.current = '';

        await setDoc(userRef, {
          uid: fbUser.uid,
          accountId: generateAccountId(),
          name: finalName,
          email: finalEmail,
          balance: 0,
          fundingBalance: 0,
          active: true,
          holdings: createDefaultHoldings(0),
          openOrders: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }, []);

  // Firebase Auth state observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (fbUser && fbUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
          setAdminDocExists(adminSnap.exists());
        } catch {
          setAdminDocExists(false);
        }
        void ensureUserProfile(fbUser);
      } else {
        setAdminDocExists(false);
        setOwnUserDoc(null);
        setOwnTicket(null);
        setOwnTicketMessages([]);
        setUsers([]);
        setRequests([]);
        setRawSupportTickets([]);
        setSelectedAdminTicketMessages([]);
        setActivityLogs([]);
      }
    });
    return () => unsub();
  }, [ensureUserProfile]);

  // Listen to logged-in user's own profile + own support thread
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    const uid = firebaseUser.uid;

    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) {
          setOwnUserDoc(null);
          return;
        }
        const d = snap.data();
        setOwnUserDoc({
          uid: snap.id,
          id: typeof d.accountId === 'string' ? d.accountId : snap.id,
          name: typeof d.name === 'string' ? d.name : 'User',
          email: typeof d.email === 'string' ? d.email : '',
          balance: typeof d.balance === 'number' ? d.balance : 0,
          fundingBalance: typeof d.fundingBalance === 'number' ? d.fundingBalance : 0,
          active: typeof d.active === 'boolean' ? d.active : true,
          holdings: Array.isArray(d.holdings) ? (d.holdings as WalletHolding[]) : createDefaultHoldings(0),
          openOrders: Array.isArray(d.openOrders) ? (d.openOrders as OpenOrder[]) : [],
        });
      },
      (error) => handleFirestoreError(error, OperationType.GET, `users/${uid}`)
    );

    const unsubTicket = onSnapshot(
      doc(db, 'supportTickets', uid),
      (snap) => {
        if (!snap.exists()) {
          setOwnTicket(null);
          return;
        }
        const d = snap.data();
        setOwnTicket({
          id: snap.id,
          ownerUid: typeof d.ownerUid === 'string' ? d.ownerUid : uid,
          ticketCode: typeof d.ticketCode === 'string' ? d.ticketCode : snap.id,
          userId: typeof d.userId === 'string' ? d.userId : 'VTX-NEW',
          name: typeof d.name === 'string' ? d.name : 'User',
          message: typeof d.message === 'string' ? d.message : '',
          reply: typeof d.reply === 'string' ? d.reply : '',
        });
      },
      (error) => handleFirestoreError(error, OperationType.GET, `supportTickets/${uid}`)
    );

    const unsubMsgs = onSnapshot(
      query(collection(db, 'supportTickets', uid, 'messages'), where('ownerUid', '==', uid)),
      (snap) => {
        const list = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              userId: typeof d.userId === 'string' ? d.userId : '',
              sender: d.sender === 'support' ? ('support' as const) : ('user' as const),
              text: typeof d.text === 'string' ? d.text : '',
              time: typeof d.timeLabel === 'string' ? d.timeLabel : '',
              _ts: tsMillis(d.createdAt),
            };
          })
          .sort((a, b) => a._ts - b._ts)
          .map(({ _ts: _ignored, ...rest }) => rest);
        setOwnTicketMessages(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `supportTickets/${uid}/messages`)
    );

    return () => {
      unsubUser();
      unsubTicket();
      unsubMsgs();
    };
  }, [authReady, firebaseUser]);

  // Listen to global Admin collections when authenticated as Admin
  useEffect(() => {
    if (!authReady || !isAdminUser) return;

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list: ManagedUser[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              uid: docSnap.id,
              id: typeof d.accountId === 'string' ? d.accountId : docSnap.id,
              name: typeof d.name === 'string' ? d.name : 'User',
              email: typeof d.email === 'string' ? d.email : '',
              balance: typeof d.balance === 'number' ? d.balance : 0,
              fundingBalance: typeof d.fundingBalance === 'number' ? d.fundingBalance : 0,
              active: typeof d.active === 'boolean' ? d.active : true,
              holdings: Array.isArray(d.holdings) ? (d.holdings as WalletHolding[]) : createDefaultHoldings(0),
              openOrders: Array.isArray(d.openOrders) ? (d.openOrders as OpenOrder[]) : [],
              _ts: tsMillis(d.createdAt),
            };
          })
          .sort((a, b) => b._ts - a._ts)
          .map(({ _ts: _ignored, ...rest }) => rest);
        setUsers(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'users')
    );

    const unsubRequests = onSnapshot(
      query(collection(db, 'requests'), orderBy('createdAt', 'desc')),
      (snap) => {
        const list: PendingRequest[] = snap.docs
          .filter((docSnap) => docSnap.data().status === 'pending')
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              ownerUid: typeof d.ownerUid === 'string' ? d.ownerUid : '',
              userId: typeof d.userId === 'string' ? d.userId : '',
              name: typeof d.name === 'string' ? d.name : 'User',
              type: d.type === 'Withdraw' ? ('Withdraw' as const) : ('Deposit' as const),
              amount: typeof d.amount === 'number' ? d.amount : 0,
              method: typeof d.method === 'string' ? d.method : '',
              destination: typeof d.destination === 'string' && d.destination ? d.destination : undefined,
              receiptName: typeof d.receiptName === 'string' && d.receiptName ? d.receiptName : undefined,
            };
          });
        setRequests(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'requests')
    );

    const unsubTickets = onSnapshot(
      query(collection(db, 'supportTickets'), orderBy('updatedAt', 'desc')),
      (snap) => {
        const list: SupportTicket[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerUid: typeof d.ownerUid === 'string' ? d.ownerUid : docSnap.id,
            ticketCode: typeof d.ticketCode === 'string' ? d.ticketCode : docSnap.id,
            userId: typeof d.userId === 'string' ? d.userId : '',
            name: typeof d.name === 'string' ? d.name : 'User',
            message: typeof d.message === 'string' ? d.message : '',
            reply: typeof d.reply === 'string' ? d.reply : '',
          };
        });
        setRawSupportTickets(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'supportTickets')
    );

    const unsubLogs = onSnapshot(
      query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(25)),
      (snap) => {
        const list: ActivityLogEntry[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          const tone =
            d.tone === 'text-success' || d.tone === 'text-error' || d.tone === 'text-primary-text'
              ? d.tone
              : 'text-primary-text';
          return {
            id: docSnap.id,
            action: typeof d.action === 'string' ? d.action : '',
            time: formatTsHHMM(d.createdAt),
            tone,
          };
        });
        setActivityLogs(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'activityLogs')
    );

    return () => {
      unsubUsers();
      unsubRequests();
      unsubTickets();
      unsubLogs();
    };
  }, [authReady, isAdminUser]);

  // Listen to messages of the currently selected ticket in Admin Support Center
  useEffect(() => {
    const activeTicketId = selectedAdminTicketId || rawSupportTickets[0]?.id || '';
    if (!authReady || !isAdminUser || !activeTicketId) {
      setSelectedAdminTicketMessages([]);
      return;
    }

    const path = `supportTickets/${activeTicketId}/messages`;
    const unsub = onSnapshot(
      query(collection(db, 'supportTickets', activeTicketId, 'messages'), orderBy('createdAt', 'asc')),
      (snap) => {
        const msgs: SupportMessage[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            userId: typeof d.userId === 'string' ? d.userId : '',
            sender: d.sender === 'support' ? 'support' : 'user',
            text: typeof d.text === 'string' ? d.text : '',
            time: typeof d.timeLabel === 'string' ? d.timeLabel : '',
          };
        });
        setSelectedAdminTicketMessages(msgs);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, path)
    );

    return () => unsub();
  }, [authReady, isAdminUser, selectedAdminTicketId, rawSupportTickets]);

  const supportTickets = useMemo<SupportTicket[]>(() => {
    const activeId = selectedAdminTicketId || rawSupportTickets[0]?.id || '';
    return rawSupportTickets.map((t) =>
      t.id === activeId && selectedAdminTicketMessages.length > 0
        ? { ...t, messages: selectedAdminTicketMessages }
        : t
    );
  }, [rawSupportTickets, selectedAdminTicketId, selectedAdminTicketMessages]);

  // Real-market live feed polling (/api/markets -> Binance + Yahoo Finance)
  useEffect(() => {
    let active = true;

    const syncRealMarkets = async () => {
      try {
        const res = await fetch('/api/markets');
        if (!res.ok) return;
        const data = (await res.json()) as LiveApiResponse;
        if (!active || !data.ok || !data.quotes) return;

        setMarketFeedConnected(true);
        setMarkets((prev) =>
          prev.map((m) => {
            const q = data.quotes?.[m.id];
            if (!q || !Number.isFinite(q.price)) return m;
            const nextPrice = Number(q.price.toFixed(m.decimals));
            const dir = nextPrice > m.price ? 'up' : nextPrice < m.price ? 'down' : null;
            return {
              ...m,
              price: nextPrice,
              change: Number(q.change.toFixed(2)),
              volumeLabel: q.volumeLabel || m.volumeLabel,
              history: q.history && q.history.length >= 2 ? q.history : m.history,
              lastTickDirection: dir,
            };
          })
        );
      } catch {
        // Keep existing prices gracefully if network blips
      }
    };

    syncRealMarkets();
    const timer = window.setInterval(syncRealMarkets, 3000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const fetchCandles = useCallback(async (id: string, tf: '15m' | '1H' | '4H' | '1D') => {
    try {
      const res = await fetch(`/api/markets/${encodeURIComponent(id)}/candles?tf=${encodeURIComponent(tf)}`);
      if (!res.ok) return [];
      const data = (await res.json()) as { ok: boolean; history?: number[] };
      return data.ok && Array.isArray(data.history) ? data.history : [];
    } catch {
      return [];
    }
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const navigate = (next: PageRoute, pairId?: string) => {
    if (pairId) {
      setSelectedPairId(pairId);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginUser = async (
    email?: string,
    name?: string,
    isSignup = false
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const hint = email?.trim() || '';
      if (isSignup && name?.trim()) {
        pendingSignupNameRef.current = name.trim();
      } else {
        pendingSignupNameRef.current = '';
      }
      googleProvider.setCustomParameters({
        prompt: 'select_account',
        ...(hint ? { login_hint: hint } : {}),
      });
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        return { ok: false, error: 'Please use a verified Google account.' };
      }
      await ensureUserProfile(cred.user, isSignup ? name?.trim() : undefined);
      setRoute('home');
      return { ok: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        return { ok: false, error: 'Google sign-in popup was closed before completing.' };
      }
      if (msg.includes('popup-blocked')) {
        return { ok: false, error: 'Please allow browser popups to sign in with Google.' };
      }
      return { ok: false, error: 'Unable to complete Google sign-in. Please try again.' };
    }
  };

  const loginAdminWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      if (firebaseUser && isAdminUser) {
        setRoute('admin');
        return { ok: true };
      }
      googleProvider.setCustomParameters({
        prompt: 'select_account',
        login_hint: ADMIN_EMAIL,
      });
      const cred = await signInWithPopup(auth, googleProvider);
      const signedEmail = (cred.user.email || '').toLowerCase();
      let hasAdminDoc = false;
      try {
        const snap = await getDoc(doc(db, 'admins', cred.user.uid));
        hasAdminDoc = snap.exists();
      } catch {
        hasAdminDoc = false;
      }
      if (
        !cred.user.emailVerified ||
        (signedEmail !== ADMIN_EMAIL.toLowerCase() && !hasAdminDoc)
      ) {
        return {
          ok: false,
          error: `Admin access requires signing in with ${ADMIN_EMAIL}.`,
        };
      }
      await ensureUserProfile(cred.user);
      setRoute('admin');
      return { ok: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        return { ok: false, error: 'Google verification popup was closed.' };
      }
      return { ok: false, error: 'Admin Google verification failed. Please try again.' };
    }
  };

  const logoutUser = () => {
    void signOut(auth);
    setRoute('login');
  };

  const currentUser = useMemo<ManagedUser>(() => {
    if (ownUserDoc) return ownUserDoc;
    if (firebaseUser) {
      return {
        uid: firebaseUser.uid,
        id: 'VTX-NEW',
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
        email: firebaseUser.email || '',
        balance: 0,
        active: true,
        holdings: createDefaultHoldings(0),
        fundingBalance: 0,
        openOrders: [],
      };
    }
    return {
      uid: '',
      id: 'VTX-NEW',
      name: 'User',
      email: '',
      balance: 0,
      active: true,
      holdings: createDefaultHoldings(0),
      fundingBalance: 0,
      openOrders: [],
    };
  }, [ownUserDoc, firebaseUser]);

  const holdings = useMemo<WalletHolding[]>(() => {
    if (currentUser.holdings && currentUser.holdings.length > 0) {
      return currentUser.holdings;
    }
    return createDefaultHoldings(currentUser.balance ?? 0);
  }, [currentUser]);

  const fundingBalance = currentUser.fundingBalance ?? 0;
  const openOrders = currentUser.openOrders ?? [];

  const selectedMarket = useMemo(
    () => markets.find((m) => m.id === selectedPairId) ?? markets[0],
    [markets, selectedPairId]
  );

  const usdtBalance = useMemo(() => {
    const usdt = holdings.find((h) => h.symbol === 'USDT');
    return usdt ? usdt.balance : 0;
  }, [holdings]);

  const computeHoldingsUsd = useCallback(
    (list: WalletHolding[]) =>
      list.reduce((sum, h) => {
        if (h.fixedUsdPrice !== undefined) {
          return sum + h.balance * h.fixedUsdPrice;
        }
        const match = markets.find((m) => m.base === h.symbol);
        const price = match ? match.price : 0;
        return sum + h.balance * price;
      }, 0),
    [markets]
  );

  const totalEquityUsd = useMemo(() => computeHoldingsUsd(holdings), [holdings, computeHoldingsUsd]);
  const spotBalance = Math.max(0, totalEquityUsd - fundingBalance);

  const pushActivityLog = useCallback(
    async (action: string, tone: 'text-success' | 'text-error' | 'text-primary-text') => {
      const logId = `LOG-${Date.now()}-${Math.floor(Math.random() * 999)}`;
      try {
        await setDoc(doc(db, 'activityLogs', logId), {
          id: logId,
          action: action.slice(0, 300),
          tone,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `activityLogs/${logId}`);
      }
    },
    []
  );

  const syncUserWalletToFirestore = useCallback(
    (nextHoldings: WalletHolding[], nextFunding: number, nextOrders: OpenOrder[]) => {
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const nextEq = Number(computeHoldingsUsd(nextHoldings).toFixed(2));
      const boundedHoldings = nextHoldings.slice(0, 30);
      const boundedOrders = nextOrders.slice(0, 50);

      updateDoc(doc(db, 'users', uid), {
        holdings: boundedHoldings,
        fundingBalance: Math.max(0, nextFunding),
        openOrders: boundedOrders,
        balance: Math.max(0, nextEq),
        updatedAt: serverTimestamp(),
      }).catch((error) => handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`));
    },
    [firebaseUser, computeHoldingsUsd]
  );

  const transferBetweenAccounts = (from: 'spot' | 'funding', amount: number) => {
    if (!currentUser.active || !Number.isFinite(amount) || amount <= 0) return false;
    let nextFunding = fundingBalance;
    if (from === 'spot') {
      if (amount > spotBalance) return false;
      nextFunding = Number((fundingBalance + amount).toFixed(2));
    } else {
      if (amount > fundingBalance) return false;
      nextFunding = Number((fundingBalance - amount).toFixed(2));
    }
    syncUserWalletToFirestore(holdings, nextFunding, openOrders);
    return true;
  };

  const placeOrder = (params: {
    side: 'Buy' | 'Sell';
    orderType: 'Limit' | 'Market';
    price: number;
    amount: number;
  }): { ok: boolean; message: string } => {
    if (!currentUser.active) {
      return { ok: false, message: 'Your account is currently frozen by Admin.' };
    }
    const { side, orderType, price, amount } = params;
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Enter a valid order amount.' };
    }
    if (!Number.isFinite(price) || price <= 0) {
      return { ok: false, message: 'Enter a valid order price.' };
    }
    const execPrice = orderType === 'Market' ? selectedMarket.price : price;
    const totalCost = execPrice * amount;

    if (side === 'Buy' && totalCost > usdtBalance) {
      return { ok: false, message: 'Insufficient available USDT balance.' };
    }

    const unitLabel = amount === 1 ? selectedMarket.unitSingular : selectedMarket.unitPlural;

    if (orderType === 'Market') {
      const nextHoldings = holdings.map((h) => ({ ...h }));
      const usdt = nextHoldings.find((h) => h.symbol === 'USDT');
      const baseHolding = nextHoldings.find((h) => h.symbol === selectedMarket.base);

      if (side === 'Buy') {
        if (usdt) usdt.balance = Math.max(0, usdt.balance - totalCost);
        if (baseHolding) {
          baseHolding.balance += amount;
        } else {
          nextHoldings.push({
            symbol: selectedMarket.base,
            name: selectedMarket.name,
            balance: amount,
            decimals: selectedMarket.category === 'stock' ? 0 : 4,
          });
        }
      } else {
        if (!baseHolding || baseHolding.balance < amount) {
          return { ok: false, message: `Insufficient ${selectedMarket.base} balance to sell.` };
        }
        baseHolding.balance = Math.max(0, baseHolding.balance - amount);
        if (usdt) usdt.balance += totalCost;
      }

      syncUserWalletToFirestore(nextHoldings, fundingBalance, openOrders);
      return {
        ok: true,
        message: `Market ${side} filled: ${amount} ${unitLabel} @ ${selectedMarket.prefix}${execPrice.toLocaleString('en-US', {
          minimumFractionDigits: selectedMarket.decimals,
          maximumFractionDigits: selectedMarket.decimals,
        })}`,
      };
    }

    const newOrder: OpenOrder = {
      id: `ORD-${Math.floor(400 + Math.random() * 599)}`,
      side,
      orderType,
      pair: selectedMarket.pair,
      base: selectedMarket.base,
      quote: selectedMarket.quote,
      amount,
      price: execPrice,
      unitLabel,
      createdAt: nowHHMM(),
    };
    const nextOrders = [newOrder, ...openOrders].slice(0, 50);
    syncUserWalletToFirestore(holdings, fundingBalance, nextOrders);
    return {
      ok: true,
      message: `Limit ${side} order placed for ${amount} ${unitLabel}`,
    };
  };

  const cancelOrder = (id: string) => {
    if (!currentUser.active) return;
    const nextOrders = openOrders.filter((o) => o.id !== id);
    syncUserWalletToFirestore(holdings, fundingBalance, nextOrders);
  };

  const cancelAllOrders = () => {
    if (!currentUser.active) return;
    syncUserWalletToFirestore(holdings, fundingBalance, []);
  };

  const submitDepositProof = (amount: number, network: string, receiptName?: string) => {
    if (!firebaseUser || !Number.isFinite(amount) || amount <= 0) return;
    const reqId = `REQ-${Date.now()}`;
    setDoc(doc(db, 'requests', reqId), {
      id: reqId,
      ownerUid: firebaseUser.uid,
      userId: sanitizeAccountCode(currentUser.id) || 'VTX-NEW',
      name: currentUser.name.slice(0, 80),
      type: 'Deposit',
      amount,
      method: `USDT ${network}`.slice(0, 64),
      status: 'pending',
      destination: '',
      receiptName: (receiptName || '').slice(0, 200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch((error) => handleFirestoreError(error, OperationType.CREATE, `requests/${reqId}`));
  };

  const submitWithdrawal = (
    amount: number,
    network: string,
    fee: number,
    address: string
  ): { ok: boolean; message: string } => {
    if (!firebaseUser) {
      return { ok: false, message: 'Please sign in first.' };
    }
    if (!currentUser.active) {
      return { ok: false, message: 'Your account is currently frozen by Admin.' };
    }
    if (!address.trim()) {
      return { ok: false, message: 'Destination wallet address is required.' };
    }
    if (!Number.isFinite(amount) || amount < 10) {
      return { ok: false, message: 'Minimum withdrawal is 10.00 USDT.' };
    }
    if (amount > usdtBalance) {
      return { ok: false, message: 'Amount exceeds available Spot USDT balance.' };
    }

    const reqId = `REQ-${Date.now()}`;
    setDoc(doc(db, 'requests', reqId), {
      id: reqId,
      ownerUid: firebaseUser.uid,
      userId: sanitizeAccountCode(currentUser.id) || 'VTX-NEW',
      name: currentUser.name.slice(0, 80),
      type: 'Withdraw',
      amount,
      method: `USDT ${network}`.slice(0, 64),
      status: 'pending',
      destination: address.trim().slice(0, 200),
      receiptName: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch((error) => handleFirestoreError(error, OperationType.CREATE, `requests/${reqId}`));

    return {
      ok: true,
      message: `Withdrawal of ${formatMoney(amount - fee, 2, '')} USDT submitted for processing.`,
    };
  };

  const supportMessages = useMemo<SupportMessage[]>(() => {
    const welcome: SupportMessage = {
      id: `WELCOME-${currentUser.id}`,
      userId: currentUser.id,
      sender: 'support',
      text: `Hello ${currentUser.name}! Welcome to Voltex 24/7 Live Support. Send a message below and our admin team will reply directly here.`,
      time: 'Live',
    };
    if (ownTicketMessages.length > 0) {
      return [welcome, ...ownTicketMessages];
    }
    if (!ownTicket) return [welcome];
    return [
      welcome,
      {
        id: `MSG-${ownTicket.id}`,
        userId: ownTicket.userId,
        sender: 'user',
        text: ownTicket.message,
        time: nowHHMM(),
      },
      ...(ownTicket.reply
        ? [
            {
              id: `MSG-REPLY-${ownTicket.id}`,
              userId: ownTicket.userId,
              sender: 'support' as const,
              text: ownTicket.reply,
              time: nowHHMM(),
            },
          ]
        : []),
    ];
  }, [ownTicket, ownTicketMessages, currentUser.id, currentUser.name]);

  const sendSupportMessage = (text: string) => {
    const clean = text.trim().slice(0, 2000);
    if (!clean || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const msgId = `MSG-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const safeUserId = sanitizeAccountCode(currentUser.id) || 'VTX-NEW';
    const safeName = currentUser.name.slice(0, 80) || 'User';

    const writeMsg = async () => {
      try {
        const ticketRef = doc(db, 'supportTickets', uid);
        if (!ownTicket) {
          await setDoc(ticketRef, {
            id: uid,
            ownerUid: uid,
            userId: safeUserId,
            name: safeName,
            ticketCode: `VTX-${Math.floor(1000 + Math.random() * 9000)}`,
            message: clean,
            reply: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(ticketRef, {
            message: clean,
            reply: '',
            name: safeName,
            userId: safeUserId,
            updatedAt: serverTimestamp(),
          });
        }

        await setDoc(doc(db, 'supportTickets', uid, 'messages', msgId), {
          id: msgId,
          ownerUid: uid,
          userId: safeUserId,
          sender: 'user',
          text: clean,
          timeLabel: nowHHMM(),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `supportTickets/${uid}`);
      }
    };

    void writeMsg();
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resolveUserTarget = useCallback(
    (userIdOrUid: string): ManagedUser | undefined =>
      users.find((u) => u.uid === userIdOrUid || u.id === userIdOrUid),
    [users]
  );

  const adjustUserBalance = async (userId: string, delta: number): Promise<boolean> => {
    if (!isAdminUser || !Number.isFinite(delta) || delta === 0) return false;
    const target = resolveUserTarget(userId);
    if (!target) return false;
    const docId = target.uid || target.id;
    const nextBalance = Math.max(0, Number((target.balance + delta).toFixed(2)));
    const curHoldings = (target.holdings ? [...target.holdings] : createDefaultHoldings(target.balance)).map(
      (h) => ({ ...h })
    );
    const usdt = curHoldings.find((h) => h.symbol === 'USDT');
    if (usdt) {
      usdt.balance = Math.max(0, Number((usdt.balance + delta).toFixed(2)));
    } else {
      curHoldings.unshift({
        symbol: 'USDT',
        name: 'TetherUS',
        balance: nextBalance,
        decimals: 2,
        fixedUsdPrice: 1,
      });
    }

    try {
      await updateDoc(doc(db, 'users', docId), {
        balance: nextBalance,
        holdings: curHoldings.slice(0, 30),
        updatedAt: serverTimestamp(),
      });
      await pushActivityLog(
        `${delta >= 0 ? 'Added' : 'Deducted'} ${formatMoney(Math.abs(delta))} ${delta >= 0 ? 'to' : 'from'} ${target.id} (${target.name})`,
        delta >= 0 ? 'text-success' : 'text-error'
      );
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${docId}`);
    }
  };

  const setUserBalance = async (userId: string, balance: number): Promise<boolean> => {
    if (!isAdminUser || !Number.isFinite(balance) || balance < 0) return false;
    const target = resolveUserTarget(userId);
    if (!target) return false;
    const docId = target.uid || target.id;
    const nextBalance = Math.max(0, Number(balance.toFixed(2)));
    const curHoldings = (target.holdings ? [...target.holdings] : createDefaultHoldings(nextBalance)).map(
      (h) => ({ ...h })
    );
    const nonUsdtUsd = curHoldings
      .filter((h) => h.symbol !== 'USDT')
      .reduce((sum, h) => {
        if (h.fixedUsdPrice !== undefined) return sum + h.balance * h.fixedUsdPrice;
        const m = markets.find((mk) => mk.base === h.symbol);
        return sum + h.balance * (m ? m.price : 0);
      }, 0);
    const nextUsdt = Math.max(0, Number((nextBalance - nonUsdtUsd).toFixed(2)));
    const usdt = curHoldings.find((h) => h.symbol === 'USDT');
    if (usdt) {
      usdt.balance = nextUsdt;
    } else {
      curHoldings.unshift({
        symbol: 'USDT',
        name: 'TetherUS',
        balance: nextUsdt,
        decimals: 2,
        fixedUsdPrice: 1,
      });
    }

    try {
      await updateDoc(doc(db, 'users', docId), {
        balance: nextBalance,
        holdings: curHoldings.slice(0, 30),
        updatedAt: serverTimestamp(),
      });
      await pushActivityLog(
        `Set ${target.id} (${target.name}) balance to ${formatMoney(nextBalance)}`,
        'text-primary-text'
      );
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${docId}`);
    }
  };

  const updateUserProfile = async (
    userId: string,
    patch: { newId: string; newName: string; newEmail?: string }
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isAdminUser) return { ok: false, error: 'Admin permission required.' };
    const target = resolveUserTarget(userId);
    if (!target) return { ok: false, error: 'User not found.' };
    const docId = target.uid || target.id;

    const cleanId = sanitizeAccountCode(patch.newId);
    const cleanName = patch.newName.trim().slice(0, 80);
    const cleanEmail = (patch.newEmail ?? target.email).trim().slice(0, 160);

    if (cleanId.length < 2 || !cleanName) {
      return {
        ok: false,
        error: 'Account ID (letters/numbers/-/_ only, min 2 chars) and Name are required.',
      };
    }

    const duplicate = users.some(
      (u) => (u.uid || u.id) !== docId && u.id.toLowerCase() === cleanId.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'Another user already uses that Account ID.' };
    }

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', docId), {
        accountId: cleanId,
        name: cleanName,
        email: cleanEmail,
        updatedAt: serverTimestamp(),
      });

      requests
        .filter((r) => r.ownerUid === docId || r.userId === target.id)
        .forEach((r) => {
          batch.update(doc(db, 'requests', r.id), {
            userId: cleanId,
            name: cleanName,
            updatedAt: serverTimestamp(),
          });
        });

      rawSupportTickets
        .filter((tk) => tk.ownerUid === docId || tk.id === docId || tk.userId === target.id)
        .forEach((tk) => {
          batch.update(doc(db, 'supportTickets', tk.id), {
            userId: cleanId,
            name: cleanName,
            updatedAt: serverTimestamp(),
          });
        });

      await batch.commit();
      await pushActivityLog(
        `Updated profile ${target.id} → ${cleanId} · ${cleanName}`,
        'text-primary-text'
      );
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${docId}`);
    }
  };

  const toggleUserStatus = (userId: string) => {
    if (!isAdminUser) return;
    const target = resolveUserTarget(userId);
    if (!target) return;
    const docId = target.uid || target.id;
    const nextActive = !target.active;

    updateDoc(doc(db, 'users', docId), {
      active: nextActive,
      updatedAt: serverTimestamp(),
    })
      .then(() =>
        pushActivityLog(
          `${nextActive ? 'Activated' : 'Froze'} ${target.id} (${target.name})`,
          nextActive ? 'text-success' : 'text-error'
        )
      )
      .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `users/${docId}`));
  };

  const deleteUser = (userId: string) => {
    if (!isAdminUser) return;
    const target = resolveUserTarget(userId);
    if (!target) return;
    const docId = target.uid || target.id;

    deleteDoc(doc(db, 'users', docId))
      .then(() =>
        pushActivityLog(`Removed user ${target.id} (${target.name})`, 'text-error')
      )
      .catch((error) => handleFirestoreError(error, OperationType.DELETE, `users/${docId}`));
  };

  const createUser = async (name: string, email: string, balance: number) => {
    if (!isAdminUser) return;
    const cleanName = name.trim().slice(0, 80);
    if (!cleanName) return;
    const safeBalance = Number.isFinite(balance) && balance >= 0 ? Number(balance.toFixed(2)) : 0;
    const manualUid = `manual-${Date.now()}`;
    const accountId = generateAccountId();

    try {
      await setDoc(doc(db, 'users', manualUid), {
        uid: manualUid,
        accountId,
        name: cleanName,
        email: email.trim().slice(0, 160),
        balance: safeBalance,
        fundingBalance: 0,
        active: true,
        holdings: createDefaultHoldings(safeBalance),
        openOrders: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await pushActivityLog(`Created user ${accountId} (${cleanName})`, 'text-success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${manualUid}`);
    }
  };

  const approveRequest = (reqId: string) => {
    if (!isAdminUser) return;
    const req = requests.find((r) => r.id === reqId);
    if (!req) return;
    const target = resolveUserTarget(req.ownerUid || req.userId);
    const delta = req.type === 'Deposit' ? req.amount : -req.amount;

    const run = async () => {
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'requests', reqId), {
          status: 'approved',
          updatedAt: serverTimestamp(),
        });

        if (target) {
          const docId = target.uid || target.id;
          const nextBalance = Math.max(0, Number((target.balance + delta).toFixed(2)));
          const curHoldings = (
            target.holdings ? [...target.holdings] : createDefaultHoldings(target.balance)
          ).map((h) => ({ ...h }));
          const usdt = curHoldings.find((h) => h.symbol === 'USDT');
          if (usdt) {
            usdt.balance = Math.max(0, Number((usdt.balance + delta).toFixed(2)));
          } else {
            curHoldings.unshift({
              symbol: 'USDT',
              name: 'TetherUS',
              balance: nextBalance,
              decimals: 2,
              fixedUsdPrice: 1,
            });
          }
          batch.update(doc(db, 'users', docId), {
            balance: nextBalance,
            holdings: curHoldings.slice(0, 30),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
        await pushActivityLog(
          `Approved ${req.type} of ${formatMoney(req.amount)} for ${req.userId}`,
          'text-success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `requests/${reqId}`);
      }
    };

    void run();
  };

  const rejectRequest = (reqId: string) => {
    if (!isAdminUser) return;
    const req = requests.find((r) => r.id === reqId);
    if (!req) return;

    updateDoc(doc(db, 'requests', reqId), {
      status: 'rejected',
      updatedAt: serverTimestamp(),
    })
      .then(() =>
        pushActivityLog(
          `Rejected ${req.type} of ${formatMoney(req.amount)} for ${req.userId}`,
          'text-error'
        )
      )
      .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `requests/${reqId}`));
  };

  const replySupportTicket = (ticketId: string, replyText: string) => {
    const clean = replyText.trim().slice(0, 2000);
    if (!clean || !isAdminUser) return;
    const ticket = rawSupportTickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    const msgId = `MSG-${Date.now()}-${Math.floor(Math.random() * 999)}`;

    const run = async () => {
      try {
        await updateDoc(doc(db, 'supportTickets', ticketId), {
          reply: clean,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'supportTickets', ticketId, 'messages', msgId), {
          id: msgId,
          ownerUid: ticket.ownerUid || ticketId,
          userId: ticket.userId || 'VTX-NEW',
          sender: 'support',
          text: clean,
          timeLabel: nowHHMM(),
          createdAt: serverTimestamp(),
        });
        await pushActivityLog(
          `Replied to ${ticket.ticketCode || ticketId} (${ticket.userId})`,
          'text-primary-text'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `supportTickets/${ticketId}`);
      }
    };

    void run();
  };

  const value: VoltexContextValue = {
    route,
    navigate,
    authReady,
    isAuthenticated,
    isAdminUser,
    firebaseEmail: firebaseUser?.email || '',
    loginUser,
    loginAdminWithGoogle,
    logoutUser,
    markets,
    marketFeedConnected,
    favorites,
    toggleFavorite,
    fetchCandles,
    selectedPairId,
    setSelectedPairId,
    selectedMarket,
    holdings,
    usdtBalance,
    fundingBalance,
    spotBalance,
    totalEquityUsd,
    transferBetweenAccounts,
    openOrders,
    placeOrder,
    cancelOrder,
    cancelAllOrders,
    submitDepositProof,
    submitWithdrawal,
    supportMessages,
    sendSupportMessage,
    settings,
    updateSettings,
    users,
    totalUsersCount: users.length,
    requests,
    supportTickets,
    selectedAdminTicketId,
    setSelectedAdminTicketId,
    activityLogs,
    adjustUserBalance,
    setUserBalance,
    updateUserProfile,
    toggleUserStatus,
    deleteUser,
    createUser,
    approveRequest,
    rejectRequest,
    replySupportTicket,
    currentUser,
  };

  return <VoltexContext.Provider value={value}>{children}</VoltexContext.Provider>;
};

export function useVoltex(): VoltexContextValue {
  const ctx = useContext(VoltexContext);
  if (!ctx) throw new Error('useVoltex must be used inside VoltexProvider');
  return ctx;
}
