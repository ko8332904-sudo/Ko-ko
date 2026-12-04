export type PageRoute =
  | 'home'
  | 'markets'
  | 'trade'
  | 'wallet'
  | 'deposit'
  | 'withdraw'
  | 'support'
  | 'settings'
  | 'login'
  | 'admin-login'
  | 'admin';

export type AssetCategory = 'crypto' | 'stock' | 'forex';

export interface MarketAsset {
  id: string;
  pair: string;
  base: string;
  quote: string;
  name: string;
  category: AssetCategory;
  categoryLabel: string;
  price: number;
  decimals: number;
  prefix: string;
  change: number;
  lastTickDirection: 'up' | 'down' | null;
  volumeLabel: string;
  priceLabel: string;
  amountLabel: string;
  defaultAmount: number;
  amountStep: number;
  unitSingular: string;
  unitPlural: string;
  history: number[];
}

export interface WalletHolding {
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  fixedUsdPrice?: number;
}

export interface OpenOrder {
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

export interface ManagedUser {
  uid?: string;
  id: string;
  name: string;
  email: string;
  balance: number;
  active: boolean;
  holdings?: WalletHolding[];
  fundingBalance?: number;
  openOrders?: OpenOrder[];
}

export interface PendingRequest {
  id: string;
  ownerUid?: string;
  userId: string;
  name: string;
  type: 'Deposit' | 'Withdraw';
  amount: number;
  method: string;
  destination?: string;
  receiptName?: string;
}

export interface SupportMessage {
  id: string;
  userId?: string;
  sender: 'support' | 'user';
  text: string;
  time: string;
}

export interface SupportTicket {
  id: string;
  ownerUid?: string;
  ticketCode?: string;
  userId: string;
  name: string;
  message: string;
  reply: string;
  messages?: SupportMessage[];
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  time: string;
  tone: 'text-primary-text' | 'text-error' | 'text-success' | 'text-on-surface';
}

export interface UserSettings {
  twoFactorEnabled: boolean;
  priceAlertsEnabled: boolean;
  displayCurrency: 'USD ($)' | 'EUR (€)' | 'MMK (K)';
  language: string;
  hideBalance: boolean;
}
