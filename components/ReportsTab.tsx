
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Share2 } from 'lucide-react';
import { Expense, Member } from '../types';
import { CATEGORIES, CURRENCIES } from '../constants';
import { SmartBudgetCard, DailyTrendList, TopSpenderHighlight } from './AdvancedReportWidgets';
import { SettlementReportCard } from './SettlementReportCard'; // Novo Import

interface ReportsTabProps {
  expenses: Expense[];
  members: Member[];
  currencyCode: string;
  budget?: number;
  exchangeRate?: number;
  startDate?: string;
  endDate?: string;
  onExport: () => void;
}

const COLORS = ['#F97316', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6366F1', '#64748B'];

export const ReportsTab: React.FC<ReportsTabProps> = ({ 
  expenses, 
  members, 
  currencyCode,
  budget = 0,
  exchangeRate = 1.0,
  startDate,
  endDate,
  onExport
}) => {
  const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];

  const { categoryData, memberData, total } = useMemo(() => {
    const validExpenses = expenses.filter(e => e.type !== 'DEPOSIT' && e.type !== 'SETTLEMENT');
    const catMap: Record<string, number> = {};
    let totalSpent = 0;
    validExpenses.forEach(e => {
        catMap[e.category] = (catMap[e.category] || 0) + e.amount;
        totalSpent += e.amount;
    });
    const cData = Object.entries(catMap).map(([id, value]) => ({
            name: CATEGORIES.find(c => c.id === id)?.name || 'Outros',
            value,
            icon: CATEGORIES.find(c => c.id === id)?.icon || '📦'
        })).sort((a, b) => b.value - a.value);
    const memMap: Record<string, number> = {};
    validExpenses.forEach(e => { e.splits.forEach(s => { memMap[s.memberId] = (memMap[s.memberId] || 0) + s.amount; }); });
    const mData = Object.entries(memMap).map(([id, value]) => ({
            name: members.find(m => m.id === id)?.name.split(' ')[0] || 'Unknown',
            value
        })).sort((a, b) => b.value - a.value);
    return { categoryData: cData, memberData: mData, total: totalSpent };
  }, [expenses, members]);

  const formatMoney = (val: number) => {
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(val);
  };

  const { daysPassed, totalDays } = useMemo(() => {
    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date(start.getTime() + (5 * 24 * 60 * 60 * 1000));
    const now = new Date();
    const diffTotal = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const diffPassed = Math.ceil(Math.abs(now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return { totalDays: diffTotal || 1, daysPassed: diffPassed || 1 };
  }, [startDate, endDate]);

  if (total === 0) {
      return (
          <div className="flex flex-col items-center justify-center h-64 text-stone-500">
              <p>Sem dados suficientes para gráficos.</p>
          </div>
      );
  }

  return (
    <div className="p-4 space-y-6 pb-24">
        <div className="flex justify-end">
            <button onClick={onExport} className="flex items-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-200 px-4 py-2 rounded-xl text-xs font-bold border border-stone-700 transition-colors">
                <Share2 size={14} /> Compartilhar PDF (WhatsApp)
            </button>
        </div>

        <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-500">
            {budget > 0 && (
                <SmartBudgetCard budget={budget} totalSpent={total} totalDays={totalDays} daysPassed={daysPassed} currencyCode={currencyCode} exchangeRate={exchangeRate} />
            )}
            <div className="grid grid-cols-1 gap-4">
                <TopSpenderHighlight expenses={expenses} currencyCode={currencyCode} />
                <DailyTrendList expenses={expenses} currencyCode={currencyCode} />
            </div>
        </div>

        <div className="bg-[#1E1E1E] p-4 rounded-2xl border border-stone-800">
            <h3 className="text-stone-400 text-xs font-bold uppercase mb-4 text-center">Gastos por Categoria</h3>
            <div className="h-64 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                            {categoryData.map((entry, index) => ( <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} /> ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatMoney(value)} contentStyle={{ backgroundColor: '#2C2C2C', borderColor: '#444', borderRadius: '8px', color: '#FFF' }} itemStyle={{ color: '#FFF' }} />
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xs text-stone-500 font-medium">Total</span>
                    <span className="text-lg font-bold text-white">{formatMoney(total)}</span>
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
                {categoryData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs text-stone-300">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="truncate flex-1">{entry.name}</span>
                        <span className="font-bold text-stone-500">{(entry.value / total * 100).toFixed(0)}%</span>
                    </div>
                ))}
            </div>
        </div>

        <div className="bg-[#1E1E1E] p-4 rounded-2xl border border-stone-800">
            <h3 className="text-stone-400 text-xs font-bold uppercase mb-4 text-center">Quem gastou mais?</h3>
            <div className="h-64 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={memberData} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#333" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={60} tick={{fill: '#9CA3AF', fontSize: 10}} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{fill: 'transparent'}} formatter={(value: number) => formatMoney(value)} contentStyle={{ backgroundColor: '#2C2C2C', borderColor: '#444', borderRadius: '8px', color: '#FFF' }} />
                        <Bar dataKey="value" fill="#F97316" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* 4. TAREFA 4: INTEGRAR WIDGET DE RESUMO NO RELATÓRIO */}
        <SettlementReportCard 
            expenses={expenses} 
            currencyCode={currencyCode} 
        />
    </div>
  );
};
