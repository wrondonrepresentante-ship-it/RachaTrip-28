
import { Currency } from './types';

export const CURRENCIES: Record<string, Currency> = {
  USD: { code: 'USD', symbol: '$', rateToUSD: 1 },
  EUR: { code: 'EUR', symbol: '€', rateToUSD: 1.08 },
  GBP: { code: 'GBP', symbol: '£', rateToUSD: 1.26 },
  BRL: { code: 'BRL', symbol: 'R$', rateToUSD: 0.20 },
  JPY: { code: 'JPY', symbol: '¥', rateToUSD: 0.0067 },
  CAD: { code: 'CAD', symbol: 'C$', rateToUSD: 0.74 },
  AUD: { code: 'AUD', symbol: 'A$', rateToUSD: 0.65 },
  CHF: { code: 'CHF', symbol: 'Fr', rateToUSD: 1.13 },
  CNY: { code: 'CNY', symbol: '¥', rateToUSD: 0.14 },
  INR: { code: 'INR', symbol: '₹', rateToUSD: 0.012 },
  MXN: { code: 'MXN', symbol: '$', rateToUSD: 0.059 },
};

export const CATEGORIES = [
  // General & Trip
  { id: 'food', name: 'Alimentação', icon: '🍽️' },
  { id: 'transport', name: 'Transporte', icon: '🚕' },
  { id: 'accommodation', name: 'Hospedagem', icon: '🏨' },
  { id: 'entertainment', name: 'Entretenimento', icon: '🎟️' },
  { id: 'groceries', name: 'Mercado', icon: '🛒' },
  { id: 'shopping', name: 'Compras', icon: '🛍️' },
  { id: 'flights', name: 'Voos', icon: '✈️' },
  
  // Specific Contexts (New)
  { id: 'drinks', name: 'Bebidas', icon: '🍺' },
  { id: 'fuel', name: 'Combustível', icon: '⛽' },
  { id: 'construction', name: 'Construção/Material', icon: '🧱' },
  { id: 'services', name: 'Mão de Obra/Serviços', icon: '👷' },
  { id: 'education', name: 'Educação', icon: '📚' },
  { id: 'health', name: 'Saúde', icon: '💊' },
  { id: 'utilities', name: 'Contas (Luz/Água)', icon: '💡' },
  { id: 'clothing', name: 'Vestuário', icon: '👕' },
  { id: 'maintenance', name: 'Manutenção', icon: '🔧' },
  
  { id: 'other', name: 'Outros', icon: '📝' },
];

export const MOCK_MEMBERS = [
  { id: 'm1', name: 'Alice' },
  { id: 'm2', name: 'Bruno' },
  { id: 'm3', name: 'Carlos' },
];
