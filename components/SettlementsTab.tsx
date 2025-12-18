
import React from 'react';
import { CheckCircle2, FileText, ArrowRight, Calendar } from 'lucide-react';
import { Expense, Member } from '../types';
import { CURRENCIES } from '../constants';

interface SettlementsTabProps {
  expenses: Expense[];
  members: Member[];
  currencyCode: string;
  onViewReceipt: (url: string) => void;
}

export const SettlementsTab: React.FC<SettlementsTabProps> = ({ expenses, members, currencyCode, onViewReceipt }) => {
  // Filtra apenas transações de acerto ou depósitos já confirmados
  const data = expenses.filter(e => e.type === 'SETTLEMENT' || (e.type === 'DEPOSIT' && e.status === 'CONFIRMED'))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const getName = (id: string) => members.find(m => m.id === id)?.name || '???';
  
  const formatMoney = (val: number) => {
    const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(val);
  };

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stone-600 opacity-40">
        <CheckCircle2 size={48} className="mb-4" />
        <p className="text-sm">Nenhum acerto registrado.</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-28 animate-in fade-in duration-500">
      <h3 className="text-stone-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 mb-2">
        <Calendar size={12} /> Histórico de Auditoria
      </h3>

      {data.map((item) => (
        <div 
          key={item.id} 
          className="bg-[#1E1E1E] rounded-xl border border-stone-800 border-l-4 border-l-[#00FF00] p-4 flex items-center justify-between shadow-xl"
        >
          <div className="flex items-center gap-4">
            <div className="text-[#00FF00] bg-green-500/10 p-2 rounded-full">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                <span>{getName(item.paidBy).split(' ')[0]}</span>
                <ArrowRight size={12} className="text-stone-600" />
                <span>{item.type === 'DEPOSIT' ? 'Caixinha' : getName(item.splits[0]?.memberId).split(' ')[0]}</span>
              </div>
              <p className="text-[10px] text-stone-500 mt-0.5">
                {new Date(item.date).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#00FF00] font-black text-lg">{formatMoney(item.amount)}</span>
            {item.receiptImage && (
              <button 
                onClick={() => onViewReceipt(item.receiptImage!)}
                className="p-2 bg-stone-800 hover:bg-stone-700 rounded-lg text-blue-400 border border-stone-700"
              >
                <FileText size={18} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
