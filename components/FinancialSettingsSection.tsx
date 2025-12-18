
import React from 'react';
import { DollarSign, RefreshCcw, TrendingUp, Info } from 'lucide-react';
import { CURRENCIES } from '../constants';

interface FinancialSettingsSectionProps {
  currency: string;
  onCurrencyChange: (val: string) => void;
  budget: string;
  onBudgetChange: (val: string) => void;
  exchangeRate: string;
  onExchangeRateChange: (val: string) => void;
}

export const FinancialSettingsSection: React.FC<FinancialSettingsSectionProps> = ({
  currency,
  onCurrencyChange,
  budget,
  onBudgetChange,
  exchangeRate,
  onExchangeRateChange
}) => {
  const selectedSymbol = CURRENCIES[currency]?.symbol || '$';
  const showExchangeRate = currency !== 'BRL';

  return (
    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex gap-3">
        {/* Coluna 1: Moeda (Dropdown) */}
        <div className="flex-1">
          <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Moeda Principal</label>
          <div className="relative">
            <select 
              value={currency} 
              onChange={(e) => onCurrencyChange(e.target.value)} 
              className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none appearance-none font-bold"
            >
              {Object.values(CURRENCIES).map(c => (
                <option key={c.code} value={c.code}>{c.code} - {c.symbol}</option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400">
              <DollarSign size={14} />
            </div>
          </div>
        </div>

        {/* Coluna 2: Orçamento (Input) */}
        <div className="flex-1">
          <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Orçamento (Opcional)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 font-bold text-sm">
              {selectedSymbol}
            </span>
            <input 
              type="number" 
              value={budget} 
              onChange={(e) => onBudgetChange(e.target.value)} 
              placeholder="0.00"
              className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl pl-8 pr-4 py-3 text-white focus:border-orange-500 outline-none font-medium placeholder-stone-600" 
            />
          </div>
          
          {/* Texto Didático UX */}
          <div className="mt-2 flex items-start gap-1.5 opacity-60">
            <Info size={12} className="text-blue-400 mt-0.5 shrink-0" />
            <p className="text-[10px] text-stone-400 leading-tight">
                <span className="font-bold text-stone-300">Para que serve?</span> Defina um teto. O sistema criará uma barra de progresso para avisar se o evento estourar o orçamento.
            </p>
          </div>
        </div>
      </div>

      {/* Linha 2: Câmbio Manual (Condicional) */}
      {showExchangeRate && (
        <div className="bg-stone-800/50 p-3 rounded-xl border border-stone-700/50 animate-in zoom-in-95 duration-200">
          <label className="block text-xs font-bold text-orange-400 uppercase mb-1 flex items-center gap-1">
            <RefreshCcw size={10} /> Cotação Manual
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-stone-400">1 {currency} =</span>
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 text-xs font-bold">R$</span>
              <input 
                type="number" 
                value={exchangeRate} 
                onChange={(e) => onExchangeRateChange(e.target.value)} 
                placeholder="5.50"
                className="w-full bg-[#1E1E1E] border border-stone-600 rounded-lg pl-8 pr-3 py-2 text-white focus:border-orange-500 outline-none text-sm font-bold"
              />
            </div>
            <span className="text-sm text-stone-400">BRL</span>
          </div>
          <p className="text-[10px] text-stone-500 mt-1 italic">
            Usado para converter gastos em {currency} para Reais nos relatórios.
          </p>
        </div>
      )}
    </div>
  );
};
