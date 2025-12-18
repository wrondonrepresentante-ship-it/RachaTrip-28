import React, { useMemo } from 'react';
import { 
  ShieldCheck, Users, Calendar, TrendingUp, Download, Lock, ArrowLeft
} from 'lucide-react';
import { Group, UserProfile } from '../types';
import { Button } from './Button';

interface AdminDashboardProps {
  user: UserProfile | null;
  groups: Group[];
  onBack: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, groups, onBack }) => {
  // 1. Verificação de Segurança (Cliente)
  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#121212] text-stone-500 p-6 text-center">
        <div className="bg-red-900/20 p-6 rounded-full mb-4">
          <Lock size={48} className="text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Acesso Negado</h1>
        <p className="mb-6">Você não tem permissão de Super Admin para visualizar esta área.</p>
        <Button onClick={onBack} variant="outline">Voltar para Home</Button>
      </div>
    );
  }

  // 2. Cálculo de KPIs
  const kpis = useMemo(() => {
    // Total Users (Unique members across all groups + current user profile isn't counted in array usually, so logic is approximated for LocalStorage)
    const uniqueMembers = new Set<string>();
    groups.forEach(g => g.members.forEach(m => uniqueMembers.add(m.name))); // Using name as proxy for ID in mock
    
    // Total Transactions
    const totalTransactions = groups.reduce((acc, g) => acc + g.expenses.length, 0);
    
    // Total Volume (Converted loosely to base currency just for sum)
    const totalVolume = groups.reduce((acc, g) => {
        return acc + g.expenses.reduce((eAcc, e) => eAcc + e.amount, 0);
    }, 0);

    return {
      users: uniqueMembers.size,
      groups: groups.length,
      transactions: totalTransactions,
      volume: totalVolume
    };
  }, [groups]);

  // 3. Exportar CSV
  const handleExportCsv = () => {
    const headers = ["Group ID", "Group Name", "Date", "Description", "Category", "Amount", "Currency", "Payer", "Type"];
    const rows: string[] = [];

    groups.forEach(group => {
      group.expenses.forEach(expense => {
        const payerName = group.members.find(m => m.id === expense.paidBy)?.name || 'Unknown';
        const row = [
          group.id,
          `"${group.name}"`, // Quote strings to handle commas
          expense.date.substring(0, 10),
          `"${expense.description}"`,
          expense.category,
          expense.amount.toFixed(2),
          expense.currencyCode,
          `"${payerName}"`,
          expense.type || 'EXPENSE'
        ];
        rows.push(row.join(','));
      });
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `backup_full_${new Date().toISOString().substring(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-[#1A1A1A] border-b border-stone-800 p-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-stone-800 rounded-full transition-colors">
              <ArrowLeft className="text-stone-400" />
            </button>
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-red-500" />
              <h1 className="font-bold text-lg tracking-tight">Painel Super Admin</h1>
            </div>
          </div>
          <div className="bg-red-900/30 border border-red-800/50 px-3 py-1 rounded-full text-xs font-bold text-red-400 uppercase">
            God Mode
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#1E1E1E] p-6 rounded-2xl border border-stone-800 hover:border-stone-700 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-900/20 text-blue-400 rounded-xl">
                <Users size={24} />
              </div>
              <span className="text-xs font-bold text-stone-500 uppercase">Usuários Ativos</span>
            </div>
            <p className="text-4xl font-extrabold text-white">{kpis.users}</p>
            <p className="text-xs text-stone-500 mt-2">Membros únicos em grupos</p>
          </div>

          <div className="bg-[#1E1E1E] p-6 rounded-2xl border border-stone-800 hover:border-stone-700 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-orange-900/20 text-orange-400 rounded-xl">
                <Calendar size={24} />
              </div>
              <span className="text-xs font-bold text-stone-500 uppercase">Eventos Criados</span>
            </div>
            <p className="text-4xl font-extrabold text-white">{kpis.groups}</p>
            <p className="text-xs text-stone-500 mt-2">Total de grupos no sistema</p>
          </div>

          <div className="bg-[#1E1E1E] p-6 rounded-2xl border border-stone-800 hover:border-stone-700 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-green-900/20 text-green-400 rounded-xl">
                <TrendingUp size={24} />
              </div>
              <span className="text-xs font-bold text-stone-500 uppercase">Transações</span>
            </div>
            <p className="text-4xl font-extrabold text-white">{kpis.transactions}</p>
            <p className="text-xs text-stone-500 mt-2">Volume aprox: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(kpis.volume)}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-[#1E1E1E] rounded-2xl border border-stone-800 overflow-hidden">
          <div className="p-6 border-b border-stone-800">
            <h2 className="text-xl font-bold text-white">Gerenciamento de Dados</h2>
            <p className="text-stone-400 text-sm">Ferramentas de manutenção e backup.</p>
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between p-4 bg-[#121212] rounded-xl border border-stone-800">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-stone-800 text-white rounded-lg">
                  <Download size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-white">Backup Completo (CSV)</h3>
                  <p className="text-xs text-stone-500">Exportar todas as transações de todos os grupos.</p>
                </div>
              </div>
              <Button onClick={handleExportCsv} variant="outline" className="border-stone-600 hover:border-white">
                Baixar Dados
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};