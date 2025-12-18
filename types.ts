
// Declare Leaflet globally to avoid TS errors since we load it via CDN
declare global {
  const L: any;
}

export const SplitType = {
  EQUAL: 'EQUAL',
  EXACT: 'EXACT',
  PERCENT: 'PERCENT'
} as const;

export type SplitType = typeof SplitType[keyof typeof SplitType];

export interface Currency {
  code: string;
  symbol: string;
  rateToUSD: number; // Simplified exchange rate
}

export interface UserProfile {
  name: string;
  phone?: string;
  pixKey?: string;
  avatar?: string;
  role?: 'USER' | 'ADMIN'; // Novo campo de permissão
}

export interface Member {
  id: string;
  name: string;
  avatar?: string;
  phone?: string; // Contact phone number
  pixKey?: string;
}

export interface Friend {
  id: string;
  name: string;
  phone?: string;
  pixKey?: string;
}

export interface ExpenseSplit {
  memberId: string;
  amount: number; // In the expense's currency
  percent?: number;
}

export interface ExpenseLocation {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  currencyCode: string;
  paidBy: string; // memberId
  heldBy?: string; // New field: memberId who holds the money (for INCOME/Transfer)
  date: string; // ISO string
  category: string;
  splitType: SplitType;
  splits: ExpenseSplit[];
  receiptImage?: string; // Base64 or URL
  location?: ExpenseLocation; // New field for Geolocation
  isPayment?: boolean; // New field: true if this is a direct transfer/payment
  status?: 'CONFIRMED' | 'PENDING'; // New field: tracks if money has actually moved
  type?: 'EXPENSE' | 'INCOME' | 'DEPOSIT' | 'SETTLEMENT'; // Added DEPOSIT and SETTLEMENT types
  createdAt?: number; // Added createdAt for sorting/audit
}

export interface Group {
  id: string;
  name: string;
  // Expanded Types to support Renovations, Assets and Child Support
  type: 'TRIP' | 'BBQ' | 'XMAS' | 'NYE' | 'OTHER' | 'HOME' | 'COUPLE' | 'RENOVATION' | 'BOAT' | 'CHILD_SUPPORT'; 
  status?: 'ACTIVE' | 'ARCHIVED';
  startDate?: string;
  endDate?: string;
  budget?: number; // Novo campo: Orçamento total
  exchangeRate?: number; // Novo campo: Taxa de câmbio manual definida na criação
  suggestedItems?: string[]; // Novo campo: Itens sugeridos pelo tema
  adminPixKey?: string; // The PIX key of the creator/admin
  members: Member[];
  expenses: Expense[];
  defaultCurrencyCode: string;
  createdAt: number;
}

export interface Debt {
  from: string; // memberId
  to: string; // memberId
  amount: number; // In group default currency
  currencyCode: string;
}

export interface UserSettings {
  isPremium: boolean;
}