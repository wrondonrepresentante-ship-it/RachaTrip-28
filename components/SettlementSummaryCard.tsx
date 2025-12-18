
import React from 'react';
import { CheckSquare } from 'lucide-react';
import { Expense } from '../types';
import { CURRENCIES } from '../constants';

interface SettlementSummaryCardProps {
  expenses: Expense[];
  currencyCode: string;
}

export const SettlementSummaryCard: React.FC<SettlementSummaryCardProps> = ({ expenses, currencyCode }) => {
  const totalSettled = expenses
    .filter(e => e.type === 'SETTLEMENT' || (e.type === 'DEPOSIT' && e.status === 'CONFIRMED'))
    .reduce((acc, curr) => acc + curr.amount, 0);

  const formatMoney = (val: number) => {
    const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(val);
  };

  if (totalSettled === 0) return null;

  return (
    <div className="mt-6 bg-stone-900/50 border border-stone-800 rounded-2xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="bg-green-500/20 p-2 rounded-lg text-green-500">
          <CheckSquare size={20} />
        </div>
        <div>
          <p className="text-[10px] font-bold text-stone-500 uppercase">Total Movimentado (Acertos)</p>
          <p className="text-xl font-black text-white">{formatMoney(totalSettled)}</p>
        </div>
      </div>
    </div>
  );
};
