import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Calendar, Trophy, AlertCircle, RefreshCcw } from 'lucide-react';
import { Expense } from '../types';
import { CURRENCIES } from '../constants';

const formatCurrency = (amount: number, currencyCode: string) => {
  const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(amount);
};

interface SmartBudgetCardProps {
  budget: number;
  totalSpent: number;
  totalDays: number;
  daysPassed: number;
  currencyCode: string;
  exchangeRate?: number;
}

export const SmartBudgetCard: React.FC<SmartBudgetCardProps> = ({ 
  budget, 
  totalSpent, 
  totalDays, 
  daysPassed,
  currencyCode,
  exchangeRate = 1
}) => {
  if (!budget || budget <= 0) return null;

  // Cálculos de Tempo e Médias
  const safeDaysPassed = daysPassed <= 0 ? 1 : daysPassed;
  const remainingDays = Math.max(1, totalDays - safeDaysPassed);
  
  const dailyActual = totalSpent / safeDaysPassed;
  const remainingBudget = budget - totalSpent;
  // Meta diária para o restante da viagem
  const dailyGoal = Math.max(0, remainingBudget / remainingDays);
  
  // Lógica de Status
  const isOverBudget = totalSpent > budget;
  // Alerta se estiver gastando mais que a meta necessária para fechar a conta
  const isBurningFast = dailyActual > dailyGoal; 
  const percent = Math.min((totalSpent / budget) * 100, 100);

  // Conversão para BRL (Se aplicável)
  const spentInBRL = totalSpent * exchangeRate;
  const isForeignCurrency = currencyCode !== 'BRL';

  // Cores da Barra
  let progressColor = 'bg-green-500';
  if (percent > 75) progressColor = 'bg-yellow-500';
  if (percent >= 95) progressColor = 'bg-red-500';

  return (
    <div className="bg-[#1E1E1E] p-5 rounded-2xl border border-stone-800 shadow-sm space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. TOPO: Gasto Total + Conversão */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-stone-400 text-xs font-bold uppercase flex items-center gap-1 mb-1">
            <TrendingUp size={14} /> Gasto Total Controlado
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white">
               {formatCurrency(totalSpent, currencyCode)}
            </span>
            {isForeignCurrency && (
               <span className="text-xs font-medium text-stone-500 bg-stone-800 px-1.5 py-0.5 rounded">
                 ≈ {formatCurrency(spentInBRL, 'BRL')}
               </span>
            )}
          </div>
        </div>
        <div className="text-right">
             <span className={`text-xs font-bold px-2 py-1 rounded ${isOverBudget ? 'bg-red-900/30 text-red-400' : 'bg-stone-800 text-stone-400'}`}>
                {percent.toFixed(0)}% do Orçamento
             </span>
        </div>
      </div>

      {/* 2. MEIO: Barra de Progresso */}
      <div className="relative h-3 w-full bg-stone-800 rounded-full overflow-hidden">
        <div 
          className={`h-full ${progressColor} transition-all duration-700 ease-out`} 
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* 3. RODAPÉ: Burn Rate (Média vs Meta) */}
      <div className="grid grid-cols-2 gap-3">
        {/* Card Média Atual */}
        <div className={`p-3 rounded-xl border ${isBurningFast && !isOverBudget ? 'bg-red-900/10 border-red-900/30' : 'bg-[#2C2C2C] border-stone-700'}`}>
           <p className="text-[10px] text-stone-500 uppercase font-bold mb-1">Sua Média Atual</p>
           <p className={`text-sm font-bold ${isBurningFast ? 'text-red-400' : 'text-stone-200'}`}>
              {formatCurrency(dailyActual, currencyCode)}<span className="text-[10px] font-normal opacity-70">/dia</span>
           </p>
        </div>

        {/* Card Meta Ideal */}
        <div className="p-3 rounded-xl bg-[#2C2C2C] border border-stone-700">
           <p className="text-[10px] text-stone-500 uppercase font-bold mb-1">Meta Ideal (Restante)</p>
           <p className="text-sm font-bold text-green-400">
              {formatCurrency(dailyGoal, currencyCode)}<span className="text-[10px] font-normal opacity-70">/dia</span>
           </p>
        </div>
      </div>
      
      {/* Insight Text */}
      <div className="flex items-center gap-2 text-xs pt-1">
          {isOverBudget ? (
             <>
               <AlertCircle size={14} className="text-red-500" />
               <span className="text-red-400">Orçamento estourado! Evite novos gastos.</span>
             </>
          ) : isBurningFast ? (
             <>
               <AlertTriangle size={14} className="text-yellow-500" />
               <span className="text-yellow-400">
                  Reduza <b>{formatCurrency(dailyActual - dailyGoal, currencyCode)}/dia</b> para fechar no azul.
               </span>
             </>
          ) : (
             <>
               <Trophy size={14} className="text-green-500" />
               <span className="text-green-400">Você está economizando! Ritmo seguro.</span>
             </>
          )}
      </div>

    </div>
  );
};

interface DailyTrendListProps {
  expenses: Expense[];
  currencyCode: string;
}

export const DailyTrendList: React.FC<DailyTrendListProps> = ({ expenses, currencyCode }) => {
  const grouped: Record<string, number> = {};
  
  expenses
    .filter(e => e.type !== 'DEPOSIT' && e.type !== 'SETTLEMENT')
    .forEach(e => {
      const dateKey = new Date(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      grouped[dateKey] = (grouped[dateKey] || 0) + e.amount;
    });

  const list = Object.entries(grouped)
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => {
        const [dA, mA] = a.date.split('/').map(Number);
        const [dB, mB] = b.date.split('/').map(Number);
        return (mB * 100 + dB) - (mA * 100 + dA);
    })
    .slice(0, 7);

  if (list.length === 0) return null;

  const maxAmount = Math.max(...list.map(i => i.amount));

  return (
    <div className="bg-[#1E1E1E] p-4 rounded-2xl border border-stone-800">
      <h3 className="text-stone-400 text-xs font-bold uppercase mb-4 flex items-center gap-1">
        <Calendar size={14} /> Histórico Diário
      </h3>
      <div className="space-y-3">
        {list.map(item => (
          <div key={item.date} className="flex items-center gap-3">
            <span className="text-xs font-bold text-stone-500 w-10">{item.date}</span>
            <div className="flex-1 h-6 bg-[#2C2C2C] rounded-md overflow-hidden relative">
              <div 
                className="h-full bg-orange-600/80 rounded-r-md" 
                style={{ width: `${(item.amount / maxAmount) * 100}%` }}
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-white drop-shadow-md">
                {formatCurrency(item.amount, currencyCode)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface TopSpenderHighlightProps {
  expenses: Expense[];
  currencyCode: string;
}

export const TopSpenderHighlight: React.FC<TopSpenderHighlightProps> = ({ expenses, currencyCode }) => {
  const validExpenses = expenses.filter(e => e.type !== 'DEPOSIT' && e.type !== 'SETTLEMENT');
  if (validExpenses.length === 0) return null;

  const maxExpense = validExpenses.reduce((prev, current) => (prev.amount > current.amount) ? prev : current);

  return (
    <div className="bg-[#1E1E1E] rounded-2xl border border-stone-800 p-1">
      <div className="flex items-center gap-4 p-3">
        <div className="bg-red-900/20 p-3 rounded-full text-red-500 border border-red-900/30">
          <Trophy size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-stone-500 font-bold uppercase mb-0.5">Maior Gasto Único</p>
          <h4 className="text-sm font-bold text-white truncate">{maxExpense.description}</h4>
          <p className="text-xs text-stone-500">{new Date(maxExpense.date).toLocaleDateString('pt-BR')}</p>
        </div>
        <div className="text-right">
          <span className="block text-red-400 font-bold text-lg">
            {formatCurrency(maxExpense.amount, currencyCode)}
          </span>
        </div>
      </div>
    </div>
  );
};
