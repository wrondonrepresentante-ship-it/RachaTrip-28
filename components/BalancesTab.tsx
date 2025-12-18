import React, { useMemo, useState, useRef } from 'react';
import { Member, Expense, Debt } from '../types';
import { ArrowRight, CheckCircle2, Wallet, AlertCircle, MoreVertical, MessageCircle, Paperclip, CheckSquare, X } from 'lucide-react';
import { CURRENCIES } from '../constants';
import { generatePixPayload } from '../services/pixUtils';
import { SettlementService } from '../services/settlementService';

interface BalancesTabProps {
  members: Member[];
  expenses: Expense[];
  currencyCode: string;
  onSettle: (debt: Debt, receiptImage?: string) => void;
}

export const BalancesTab: React.FC<BalancesTabProps> = ({ members, expenses, currencyCode, onSettle }) => {
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedDebtForUpload, setSelectedDebtForUpload] = useState<Debt | null>(null);

  // Fecha menu ao clicar fora
  React.useEffect(() => {
    const handleClickOutside = () => setOpenMenuIndex(null);
    if (openMenuIndex !== null) window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [openMenuIndex]);

  const formatMoney = (val: number) => {
    const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(Math.abs(val));
  };

  const { balances, debts } = useMemo(() => {
    const bals: Record<string, number> = {};
    members.forEach(m => bals[m.id] = 0);

    // 1. Calculate Net Balances
    expenses.forEach(exp => {
        if (exp.status === 'PENDING') return; 
        
        // Payer gets credit (+)
        if (bals[exp.paidBy] !== undefined) {
            bals[exp.paidBy] += exp.amount;
        }

        // Consumers get debit (-)
        exp.splits.forEach(split => {
            if (bals[split.memberId] !== undefined) {
                bals[split.memberId] -= split.amount;
            }
        });
    });

    // 2. Simplify Debts (Greedy Algorithm)
    let debtors = Object.entries(bals).filter(([, amount]) => amount < -0.01).sort(([, a], [, b]) => a - b);
    let creditors = Object.entries(bals).filter(([, amount]) => amount > 0.01).sort(([, a], [, b]) => b - a);
    
    const calculatedDebts: Debt[] = [];

    let i = 0; 
    let j = 0; 

    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];
        
        const debtAmount = Math.abs(debtor[1]);
        const creditAmount = creditor[1];
        
        const amount = Math.min(debtAmount, creditAmount);
        
        calculatedDebts.push({
            from: debtor[0],
            to: creditor[0],
            amount: amount,
            currencyCode
        });

        debtors[i][1] += amount;
        creditors[j][1] -= amount;

        if (Math.abs(debtors[i][1]) < 0.01) i++;
        if (creditors[j][1] < 0.01) j++;
    }

    return { balances: bals, debts: calculatedDebts };
  }, [members, expenses, currencyCode]);

  const getName = (id: string) => members.find(m => m.id === id)?.name || '???';

  const handleWhatsApp = (debt: Debt) => {
      const debtor = members.find(m => m.id === debt.from);
      const creditor = members.find(m => m.id === debt.to);
      
      if (!debtor || !creditor) return;

      const pixKey = creditor.pixKey;
      let pixCode = '';
      
      if (pixKey) {
          pixCode = generatePixPayload(pixKey, creditor.name, 'RachaTrip', debt.amount);
      }

      const msg = `Olá ${debtor.name.split(' ')[0]}! 👋\n` +
                  `Para quitar nosso acerto no *RachaTrip*, ficou: *${formatMoney(debt.amount)}*.\n` +
                  (pixCode ? `\n👇 Segue o PIX Copia e Cola:\n${pixCode}` : `\n(Me envie o comprovante depois!)`);

      const cleanPhone = debtor.phone?.replace(/\D/g, '');
      const url = cleanPhone 
        ? `https://wa.me/${cleanPhone.length < 13 ? '55'+cleanPhone : cleanPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      
      window.open(url, '_blank');
  };

  const handleManualSettle = (debt: Debt) => {
      if (confirm(`Confirmar que ${getName(debt.from)} pagou ${formatMoney(debt.amount)} para ${getName(debt.to)}?`)) {
          onSettle(debt);
      }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && selectedDebtForUpload) {
          const reader = new FileReader();
          reader.onload = (ev) => {
              const base64 = ev.target?.result as string;
              onSettle(selectedDebtForUpload, base64);
              setSelectedDebtForUpload(null);
          };
          reader.readAsDataURL(file);
      }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />

        {/* Balances List */}
        <div className="space-y-3">
            <h3 className="text-stone-400 text-xs font-bold uppercase tracking-wider">Situação Atual</h3>
            {members.map(member => {
                const bal = balances[member.id] || 0;
                const isPositive = bal > 0.01;
                const isNegative = bal < -0.01;
                
                return (
                    <div key={member.id} className="flex items-center justify-between bg-[#1E1E1E] p-3 rounded-xl border border-stone-800">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-stone-300 font-bold text-sm border border-stone-700">
                                {member.name.substring(0, 2).toUpperCase()}
                            </div>
                            <span className="font-medium text-stone-200">{member.name}</span>
                        </div>
                        
                        <div className={`text-right font-bold ${isPositive ? 'text-green-400' : isNegative ? 'text-red-400' : 'text-stone-500'}`}>
                            {isPositive ? 'recebe' : isNegative ? 'deve' : 'quitado'}
                            <div className="text-lg">
                                {formatMoney(bal)}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>

        {/* Suggested Payments */}
        <div className="space-y-3 pt-4 border-t border-stone-800">
            <h3 className="text-stone-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                <Wallet size={14} /> Sugestão de Pagamentos
            </h3>
            
            {debts.length === 0 ? (
                <div className="text-center py-8 text-stone-500 bg-[#1E1E1E] rounded-xl border border-stone-800 border-dashed">
                    <CheckCircle2 size={32} className="mx-auto mb-2 text-green-500/50" />
                    <p>Tudo quitado! Ninguém deve nada.</p>
                </div>
            ) : (
                debts.map((debt, idx) => (
                    <div key={idx} className="bg-[#1E1E1E] p-4 rounded-xl border border-stone-800 flex items-center justify-between relative group">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-600 rounded-l-xl"></div>
                        
                        <div className="flex items-center gap-2 text-sm">
                            <span className="font-bold text-white">{getName(debt.from).split(' ')[0]}</span>
                            <ArrowRight size={14} className="text-stone-500" />
                            <span className="font-bold text-white">{getName(debt.to).split(' ')[0]}</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="font-bold text-orange-400 text-lg">{formatMoney(debt.amount)}</span>
                            
                            {/* ACTION MENU BUTTON */}
                            <div className="relative">
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setOpenMenuIndex(openMenuIndex === idx ? null : idx); }}
                                    className="p-2 bg-stone-800 hover:bg-stone-700 rounded-full text-stone-400 hover:text-white transition-colors"
                                >
                                    <MoreVertical size={16} />
                                </button>

                                {/* DROPDOWN MENU */}
                                {openMenuIndex === idx && (
                                    <div className="absolute right-0 top-10 z-50 bg-[#2C2C2C] border border-stone-700 rounded-lg shadow-2xl w-56 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                        <button 
                                            onClick={() => { handleWhatsApp(debt); setOpenMenuIndex(null); }}
                                            className="w-full text-left px-4 py-3 text-xs text-green-400 hover:bg-stone-700 flex items-center gap-3 font-medium border-b border-stone-700/50"
                                        >
                                            <MessageCircle size={16} /> Enviar Cobrança (WhatsApp)
                                        </button>
                                        
                                        <button 
                                            onClick={() => { handleManualSettle(debt); setOpenMenuIndex(null); }}
                                            className="w-full text-left px-4 py-3 text-xs text-blue-400 hover:bg-stone-700 flex items-center gap-3 font-medium"
                                        >
                                            <CheckSquare size={16} /> Quitar Manualmente
                                        </button>

                                        <button 
                                            onClick={() => { setSelectedDebtForUpload(debt); fileInputRef.current?.click(); setOpenMenuIndex(null); }}
                                            className="w-full text-left px-4 py-3 text-xs text-stone-300 hover:bg-stone-700 flex items-center gap-3 font-medium"
                                        >
                                            <Paperclip size={16} /> Quitar com Comprovante
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
        
        <div className="text-[10px] text-stone-500 text-center flex items-center justify-center gap-1 mt-4">
            <AlertCircle size={10} />
            <span>Cálculo baseado apenas em despesas confirmadas.</span>
        </div>
    </div>
  );
};