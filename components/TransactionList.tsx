
import React, { useState, useEffect } from 'react';
import { 
  MoreVertical, MapPin, CheckCircle, Paperclip, 
  Trash2, Edit2, Eye, Banknote, Receipt 
} from 'lucide-react';
import { Expense, Member } from '../types';
import { CATEGORIES, CURRENCIES } from '../constants';
import { TransactionActions } from '../services/transactionActions';

interface TransactionListProps {
  expenses: Expense[];
  members: Member[];
  defaultCurrency: string;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onSettle: (id: string) => void;
  onAttachReceipt: (id: string) => void;
  onViewReceipt: (url: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  expenses,
  members,
  defaultCurrency,
  onEdit,
  onDelete,
  onSettle,
  onAttachReceipt,
  onViewReceipt
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Fecha o menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    if (openMenuId) window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [openMenuId]);

  const formatCurrency = (amount: number, currencyCode: string) => {
    const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currency.code,
    }).format(amount);
  };

  const formatDateShort = (dateString: string) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return `${date.getDate()}/${date.getMonth() + 1}`;
  };

  const openNativeMap = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const handleMenuAction = (action: 'pay' | 'receipt' | 'edit' | 'delete', expense: Expense) => {
    TransactionActions.handleOption(action, expense, {
      onSettle,
      onDelete,
      onEdit,
      onViewReceipt,
      onAttachReceipt
    });
    setOpenMenuId(null);
  };

  // --- FILTRO DE LIMPEZA DO EXTRATO ---
  // Removemos os acertos (SETTLEMENT) desta lista, pois eles agora possuem aba própria.
  const visibleExpenses = expenses.filter(e => e.type !== 'SETTLEMENT');

  if (visibleExpenses.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center py-20 text-stone-500 opacity-60">
              <Receipt size={48} className="mb-4" />
              <p>Nenhuma despesa ou entrada ainda.</p>
          </div>
      );
  }

  return (
    <div className="space-y-3 pb-24">
      {visibleExpenses.map(expense => {
        const isDeposit = expense.type === 'DEPOSIT';
        const category = CATEGORIES.find(c => c.id === expense.category);
        const payer = members.find(m => m.id === expense.paidBy);
        const hasLocation = expense.location && expense.location.latitude;
        
        return (
          <div key={expense.id} 
               onClick={() => onEdit(expense)}
               className="bg-[#1E1E1E] p-3 rounded-xl border border-stone-800 flex items-center justify-between active:bg-stone-800 transition-colors relative group"
          >
             {/* Visual Icon */}
             <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-lg ${isDeposit ? 'bg-green-900/20 text-green-500' : 'bg-stone-800 text-orange-500'}`}>
                      {isDeposit ? <Banknote size={18} /> : <span>{category?.icon || '📝'}</span>}
                 </div>
                 
                 <div className="min-w-0">
                     <p className="font-bold text-stone-200 text-sm">
                        {isDeposit ? 'Entrada / Depósito' : (category?.name || 'Geral')}
                     </p>
                     <p className="text-[10px] text-stone-500 flex items-center gap-1 truncate">
                         <span className="truncate">{expense.description}</span>
                         <span className="shrink-0">•</span>
                         <span className="shrink-0">{payer?.name?.split(' ')[0] || 'Desconhecido'}</span>
                         {expense.status === 'PENDING' && <span className="text-yellow-500 font-bold ml-1 shrink-0">(Pendente)</span>}
                     </p>
                 </div>
             </div>
             
             {/* Trailing Actions */}
             <div className="flex items-center gap-3 shrink-0">
                 <div className="text-right">
                    <p className={`font-bold text-sm ${isDeposit ? 'text-green-400' : 'text-red-400'}`}>
                        {isDeposit ? '+' : '-'} {formatCurrency(expense.amount, expense.currencyCode)}
                    </p>
                    <p className="text-[9px] text-stone-600">{formatDateShort(expense.date)}</p>
                 </div>

                 <div className="flex items-center bg-stone-900/50 rounded-lg p-0.5 border border-stone-800">
                    {hasLocation && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); openNativeMap(expense.location!.latitude, expense.location!.longitude); }}
                            className="p-1.5 text-blue-400 hover:bg-stone-700 rounded-md transition-colors"
                        >
                            <MapPin size={14} />
                        </button>
                    )}

                    <div className="relative">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === expense.id ? null : expense.id); }}
                            className="p-1.5 hover:bg-stone-700 rounded-md text-stone-500 transition-colors"
                        >
                            <MoreVertical size={14} />
                        </button>
                        
                        {openMenuId === expense.id && (
                            <div className="absolute right-0 top-8 z-50 bg-[#2C2C2C] border border-stone-700 rounded-lg shadow-xl w-48 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                {expense.status === 'PENDING' && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleMenuAction('pay', expense); }}
                                        className="w-full text-left px-4 py-2.5 text-xs text-green-400 hover:bg-stone-700 flex items-center gap-2 font-medium"
                                    >
                                        <CheckCircle size={14} /> Quitar / Baixar
                                    </button>
                                )}
                                
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleMenuAction('receipt', expense); }}
                                    className="w-full text-left px-4 py-2.5 text-xs text-blue-400 hover:bg-stone-700 flex items-center gap-2 font-medium"
                                >
                                    {expense.receiptImage ? <Eye size={14} /> : <Paperclip size={14} />}
                                    {expense.receiptImage ? 'Ver Comprovante' : 'Anexar Comprovante'}
                                </button>

                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleMenuAction('edit', expense); }}
                                    className="w-full text-left px-4 py-2.5 text-xs text-stone-300 hover:bg-stone-700 flex items-center gap-2 font-medium border-t border-stone-700"
                                >
                                    <Edit2 size={14} /> Editar
                                </button>

                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleMenuAction('delete', expense); }}
                                    className="w-full text-left px-4 py-2.5 text-xs text-red-400 hover:bg-stone-700 flex items-center gap-2 font-medium"
                                >
                                    <Trash2 size={14} /> Excluir
                                </button>
                            </div>
                        )}
                    </div>
                 </div>
             </div>
          </div>
        );
      })}
    </div>
  );
};
