import React from 'react';
import { ShieldCheck, TrendingUp } from 'lucide-react';
import { Expense } from '../types';
import { CURRENCIES } from '../constants';

interface SettlementReportCardProps {
  expenses: Expense[];
  currencyCode: string;
}

export const SettlementReportCard: React.FC<SettlementReportCardProps> = ({ expenses, currencyCode }) => {
  // Filtramos apenas as transações de acerto
  const totalSettled = expenses
    .filter(e => e.type === 'SETTLEMENT')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const formatMoney = (val: number) => {
    const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(val);
  };

  if (totalSettled === 0) return null;

  return (
    <div className="bg-gradient-to-r from-green-900/20 to-stone-900/40 p-5 rounded-2xl border border-green-900/30 flex items-center justify-between mt-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="bg-[#39FF14]/20 p-2.5 rounded-xl text-[#39FF14]">
          <ShieldCheck size={28} />
        </div>
        <div>
          <h4 className="text-[10px] font-bold text-stone-500 uppercase tracking-widest flex items-center gap-1">
            <TrendingUp size={10} /> Total Movimentado (Acertos)
          </h4>
          <p className="text-2xl font-black text-white">{formatMoney(totalSettled)}</p>
        </div>
      </div>
      <div className="text-right opacity-30">
        <ShieldCheck size={40} className="text-[#39FF14]" />
      </div>
    </div>
  );
};