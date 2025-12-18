import React from 'react';
import { CheckCircle, FileText, ArrowRight, Calendar, Clock } from 'lucide-react';
import { Expense, Member } from '../types';
import { CURRENCIES } from '../constants';

interface SettlementsHistoryTabProps {
  expenses: Expense[];
  members: Member[];
  currencyCode: string;
  onViewReceipt: (url: string) => void;
}

export const SettlementsHistoryTab: React.FC<SettlementsHistoryTabProps> = ({ 
  expenses, 
  members, 
  currencyCode, 
  onViewReceipt 
}) => {
  // Filtramos apenas as transações de acerto (SETTLEMENT)
  const history = expenses.filter(e => e.type === 'SETTLEMENT')
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const getName = (id: string) => members.find(m => m.id === id)?.name || 'Usuário';
  
  const formatMoney = (val: number) => {
    const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(val);
  };

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stone-600 opacity-40">
        <CheckCircle size={48} className="mb-4" />
        <p className="text-sm font-medium">Nenhum acerto registrado nesta viagem.</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-28 animate-in fade-in duration-500">
      <h3 className="text-stone-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 mb-2">
        <Clock size={12} /> Histórico de Pagamentos Confirmados
      </h3>

      {history.map((item) => {
        const payerName = getName(item.paidBy);
        const receiverId = item.splits[0]?.memberId;
        const receiverName = getName(receiverId);

        return (
          <div 
            key={item.id} 
            className="bg-[#1E1E1E] rounded-xl border border-stone-800 border-l-4 border-l-[#39FF14] p-4 flex items-center justify-between shadow-lg shadow-black/20"
          >
            <div className="flex items-center gap-4">
              <div className="text-[#39FF14] bg-[#39FF14]/10 p-2.5 rounded-full">
                <CheckCircle size={24} />
              </div>
              
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-bold text-white truncate">
                  <span className="text-stone-400">{payerName.split(' ')[0]}</span>
                  <ArrowRight size={14} className="text-stone-700 shrink-0" />
                  <span className="text-[#39FF14]">{receiverName.split(' ')[0]}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-stone-500 mt-1">
                  <Calendar size={10} />
                  <span>{new Date(item.date).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 ml-4">
              <span className="text-white font-black text-lg">
                {formatMoney(item.amount)}
              </span>
              
              {item.receiptImage && (
                <button 
                  onClick={() => onViewReceipt(item.receiptImage!)}
                  className="p-2 bg-stone-800 hover:bg-stone-700 rounded-lg text-blue-400 border border-stone-700 transition-colors"
                  title="Ver Comprovante"
                >
                  <FileText size={20} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};