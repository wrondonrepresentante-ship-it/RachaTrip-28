import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, Users, Settings, ArrowLeft, Trash2, Camera, 
  BarChart2, CheckCircle2, Share2,
  Receipt, X, Wallet, ArrowRightLeft, Banknote, Pencil, ClipboardList, Check, Archive, AlertTriangle,
  ArrowRight, Clock, Contact, Smartphone, QrCode, MessageCircle, RefreshCw, User, Paperclip, Image as ImageIcon,
  Coffee, Zap, LogIn, Lock, CheckSquare, Sparkles, LogOut, RefreshCcw, Calendar, Target, TrendingUp, TrendingDown, AlertCircle, ChevronRight,
  MapPin, Navigation, Map as MapIcon, DollarSign, Home, Search, FileBox, Mail, Github, Info, ShieldCheck, PlusSquare, UserPlus,
  ChevronDown, ScanLine, Printer, Download, Filter, FileText, LayoutDashboard, Globe, MoreVertical, Edit2, File, FolderOpen, RotateCcw,
  Copy, Loader2, PiggyBank, Eye, Plane, Flame, Snowflake, PartyPopper, CheckSquare2, LayoutList, PieChart as PieChartIcon, Upload, CheckCircle
} from 'lucide-react';
import { Group, UserProfile, Expense, Member, Debt, SplitType, Friend, ExpenseSplit, ExpenseLocation } from './types';
import { getGroups, saveGroups, seedInitialData, getFriends, addOrUpdateFriend, getUserProfile, saveUserProfile, clearUserProfile } from './services/storageService';
import { CURRENCIES, CATEGORIES } from './constants';
import { Button } from './components/Button';
import { Avatar } from './components/Avatar';
import { scanReceipt, parseVoiceCommand } from './services/geminiService';
import { ParticipantSelector } from './components/ParticipantSelector';
import { TransactionList } from './components/TransactionList'; 
import { BalancesTab } from './components/BalancesTab'; 
import { ReportsTab } from './components/ReportsTab';
import { SettlementsHistoryTab } from './components/SettlementsHistoryTab';
import { BatchEntryPage } from './components/BatchEntryPage'; 
import { AdminDashboard } from './components/AdminDashboard'; 
import { ActionDock } from './components/ActionDock'; 
import { FinancialSettingsSection } from './components/FinancialSettingsSection'; 
import { THEME_CONFIG, EVENT_THEMES } from './components/EventThemeConfig';
import { EventTypeGrid } from './components/EventTypeGrid';
import { generateGroupPDF } from './services/pdfService';
import { AddTransactionModal } from './components/AddTransactionModal';
import { SmartPixInput, ValidatedPhoneInput, ProAvatarUpload, ModernInput, SocialLoginButtons } from './components/ProfileSmartWidgets';
import { SettlementService } from './services/settlementService';

const getEventTheme = (type: string) => EVENT_THEMES[type] || EVENT_THEMES['OTHER'];

const CONTEXT_LABELS: Record<string, { title: string, nameLabel: string, namePlaceholder: string, descLabel: string }> = {
  TRIP: { title: 'Nova Viagem', nameLabel: 'Nome da Viagem', namePlaceholder: 'Ex: Férias em Cancún', descLabel: 'Descrição' },
  VEHICLE: { title: 'Novo Veículo', nameLabel: 'Nome do Carro', namePlaceholder: 'Ex: Porsche 911', descLabel: 'Serviço' },
  PLANE: { title: 'Nova Aeronave', nameLabel: 'Prefixo/Nome', namePlaceholder: 'Ex: PT-XYZ', descLabel: 'Item' },
  COLLECTION: { title: 'Nova Coleção', nameLabel: 'Nome da Coleção', namePlaceholder: 'Ex: Relógios Vintage', descLabel: 'Item' },
  BBQ: { title: 'Novo Churrasco', nameLabel: 'Nome do Evento', namePlaceholder: 'Ex: Aniversário do Gui', descLabel: 'Motivo' },
  RENOVATION: { title: 'Nova Reforma', nameLabel: 'Nome da Obra', namePlaceholder: 'Ex: Reforma da Cozinha', descLabel: 'Etapa' },
  BOAT: { title: 'Novo Bem/Barco', nameLabel: 'Nome do Bem', namePlaceholder: 'Ex: Lancha Phantom 300', descLabel: 'Referência' },
  CHILD_SUPPORT: { title: 'Despesas Filhos', nameLabel: 'Referência', namePlaceholder: 'Ex: Setembro/2024', descLabel: 'Filho' },
  XMAS: { title: 'Novo Natal', nameLabel: 'Nome da Ceia', namePlaceholder: 'Ex: Natal da Família', descLabel: 'Descrição' },
  NYE: { title: 'Novo Réveillon', nameLabel: 'Nome da Festa', namePlaceholder: 'Ex: Virada em Floripa', descLabel: 'Descrição' },
  OTHER: { title: 'Novo Evento', nameLabel: 'Nome do Evento', namePlaceholder: 'Ex: Jantar de Sábado', descLabel: 'Descrição' },
};

const getContextLabels = (type: string) => CONTEXT_LABELS[type] || CONTEXT_LABELS['OTHER'];

const formatCurrency = (amount: number, currencyCode: string) => {
  const currency = CURRENCIES[currencyCode] || CURRENCIES['BRL'];
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency.code }).format(amount);
};

const openNativeMap = (lat: number, lng: number) => {
  const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  window.open(url, '_blank');
};

const openRouteInGoogleMaps = (expenses: Expense[]) => {
  const locations = expenses
    .filter(e => e.location)
    .map(e => e.location!)
    .sort((a, b) => 0); 

  if (locations.length === 0) return;
  if (locations.length === 1) {
    openNativeMap(locations[0].latitude, locations[0].longitude);
    return;
  }

  const origin = `${locations[0].latitude},${locations[0].longitude}`;
  const destination = `${locations[locations.length - 1].latitude},${locations[locations.length - 1].longitude}`;
  const waypoints = locations.slice(1, -1).slice(0, 8).map(l => `${l.latitude},${l.longitude}`).join('|');
  const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
  window.open(url, '_blank');
};

const ExportModal = ({ isOpen, onClose, onExport }: { isOpen: boolean, onClose: () => void, onExport: (detailed: boolean) => void }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#1E1E1E] w-full max-w-md rounded-t-2xl border-t border-stone-800 p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Share2 className="text-orange-500" /> Exportar & Compartilhar
                    </h2>
                    <button onClick={onClose}><X size={24} className="text-stone-500 hover:text-white" /></button>
                </div>
                <div className="space-y-3">
                    <button onClick={() => onExport(false)} className="w-full bg-[#2C2C2C] hover:bg-stone-700 p-4 rounded-xl flex items-center gap-4 border border-stone-700 hover:border-orange-500 transition-all text-left group">
                        <div className="p-3 bg-blue-900/20 text-blue-400 rounded-full group-hover:bg-blue-900/40"><FileText size={24} /></div>
                        <div>
                            <h3 className="font-bold text-white">Relatório Resumido (PDF)</h3>
                            <p className="text-xs text-stone-400">Totais, gráficos e categorias. Ideal para WhatsApp.</p>
                        </div>
                    </button>
                    <button onClick={() => onExport(true)} className="w-full bg-[#2C2C2C] hover:bg-stone-700 p-4 rounded-xl flex items-center gap-4 border border-stone-700 hover:border-orange-500 transition-all text-left group">
                        <div className="p-3 bg-green-900/20 text-green-400 rounded-full group-hover:bg-green-900/40"><LayoutList size={24} /></div>
                        <div>
                            <h3 className="font-bold text-white">Relatório Completo (PDF)</h3>
                            <p className="text-xs text-stone-400">Inclui tabela detalhada de todas as despesas.</p>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

const LandingPage = ({ onEnter }: { onEnter: () => void }) => {
    return (
        <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1530521954077-a6c813833032?q=80&w=2665&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/80 to-transparent"></div>
            <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
                <div className="bg-orange-600 p-4 rounded-2xl shadow-2xl mb-6 transform rotate-3"><Zap size={48} className="text-white" fill="currentColor" /></div>
                <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">RachaTrip</h1>
                <p className="text-stone-400 text-lg mb-8">Gestor de Eventos e Viagens</p>
                <div className="space-y-4 w-full mb-12">
                    <div className="flex items-center gap-3 bg-[#1E1E1E] p-4 rounded-xl backdrop-blur-sm border border-stone-800"><Camera className="text-orange-400" /><span className="text-stone-300 font-medium">Leitura de recibos com IA</span></div>
                    <div className="flex items-center gap-3 bg-[#1E1E1E] p-4 rounded-xl backdrop-blur-sm border border-stone-800"><QrCode className="text-orange-400" /><span className="text-stone-300 font-medium">Pix automático para cobrança</span></div>
                    <div className="flex items-center gap-3 bg-[#1E1E1E] p-4 rounded-xl backdrop-blur-sm border border-stone-800"><Users className="text-orange-400" /><span className="text-stone-300 font-medium">Divisão justa e transparente</span></div>
                </div>
                <Button fullWidth size="lg" onClick={onEnter} className="text-lg py-4 shadow-orange-900/50 shadow-lg animate-pulse">Começar Agora <ArrowRight className="ml-2" /></Button>
            </div>
        </div>
    );
};

const ProfileForm = ({ initialData, onSave, onCancel, onLogout }: { initialData: UserProfile | null, onSave: (p: UserProfile) => void, onCancel?: () => void, onLogout?: () => void }) => {
    const [name, setName] = useState(initialData?.name || '');
    const [phone, setPhone] = useState(initialData?.phone || '');
    const [pixKey, setPixKey] = useState(initialData?.pixKey || '');
    const [avatar, setAvatar] = useState(initialData?.avatar || '');
    const [termsAccepted, setTermsAccepted] = useState(!!initialData); 
    const fileInputRef = useRef<HTMLInputElement>(null);
    const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => setAvatar(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        if (!termsAccepted) { alert("Você precisa aceitar os Termos de Uso."); return; }
        const role = (initialData?.role === 'ADMIN' || name.toLowerCase().includes('admin')) ? 'ADMIN' : 'USER';
        onSave({ name, phone, pixKey, avatar, role });
    };
    return (
        <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
            <div className="bg-[#1E1E1E] w-full max-w-md rounded-2xl border border-stone-800 p-8 animate-in fade-in zoom-in-95 duration-300">
                <div className="text-center mb-4">
                    <ProAvatarUpload image={avatar} name={name} onTap={() => fileInputRef.current?.click()} />
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
                    <h2 className="text-2xl font-bold text-white">Seu Perfil</h2>
                    <p className="text-stone-400 text-sm mt-1">Preencha para agilizar seus eventos</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <ModernInput label="Nome Completo" icon={User} value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" />
                    <ValidatedPhoneInput value={phone} onChange={setPhone} />
                    <SmartPixInput value={pixKey} onChange={setPixKey} phoneSource={phone} />
                    {!initialData && (
                        <div className="flex items-start gap-2 pt-2">
                             <input type="checkbox" id="terms" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} className="h-4 w-4 rounded border-stone-600 bg-[#2C2C2C] text-orange-600 focus:ring-orange-500" />
                             <label htmlFor="terms" className="text-xs text-stone-500 leading-tight">Li e concordo com os <a href="#" className="text-orange-500 underline">Termos de Uso</a>.</label>
                        </div>
                    )}
                    <Button fullWidth type="submit" size="lg" className="mt-2 py-3 shadow-lg shadow-orange-900/40">{initialData ? 'Salvar Alterações' : 'Criar Perfil'}</Button>
                    {!initialData && <div className="pt-4"><SocialLoginButtons /></div>}
                    {onCancel && <Button type="button" fullWidth variant="ghost" onClick={onCancel}>Cancelar</Button>}
                </form>
                {onLogout && <div className="mt-6 pt-6 border-t border-stone-800 text-center"><button onClick={onLogout} className="text-red-400 text-sm font-medium hover:text-red-500 flex items-center justify-center gap-2 w-full"><LogOut size={16} /> Sair da conta</button></div>}
            </div>
        </div>
    );
};

const CreateGroupModal = ({ onCreate, currentUser }: { onCreate: (g: Group) => void, currentUser: UserProfile | null }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState<1 | 2>(1);
    const [name, setName] = useState('');
    const [type, setType] = useState<Group['type']>('TRIP');
    const [startDate, setStartDate] = useState(new Date().toISOString().substring(0, 10));
    const [endDate, setEndDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 5); return d.toISOString().substring(0, 10); });
    const [currency, setCurrency] = useState('BRL');
    const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
    const [budget, setBudget] = useState('');
    const [exchangeRate, setExchangeRate] = useState('');
    const resetForm = () => { setName(''); setBudget(''); setExchangeRate(''); setSelectedParticipants([]); setStep(1); setStartDate(new Date().toISOString().substring(0, 10)); };
    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        const currentTheme = THEME_CONFIG[type] || THEME_CONFIG['OTHER'];
        const additionalMembers: Member[] = selectedParticipants.map(name => ({ id: crypto.randomUUID(), name }));
        const cleanBudget = budget ? parseFloat(budget.replace(',', '.')) : 0;
        const newGroup: Group = {
            id: crypto.randomUUID(), name, type, status: 'ACTIVE', defaultCurrencyCode: currency,
            budget: cleanBudget > 0 ? cleanBudget : undefined,
            exchangeRate: currency === 'BRL' ? 1.0 : (parseFloat(exchangeRate) || 1.0),
            suggestedItems: currentTheme.items, createdAt: Date.now(), startDate, endDate,
            members: currentUser ? [{ id: 'me', name: currentUser.name, avatar: currentUser.avatar, phone: currentUser.phone, pixKey: currentUser.pixKey }, ...additionalMembers] : [...additionalMembers],
            expenses: []
        };
        onCreate(newGroup); setIsOpen(false); resetForm();
    };
    const handleSetCurrentMonth = () => {
        const now = new Date(); const y = now.getFullYear(); const m = now.getMonth();
        const firstDay = new Date(y, m, 1); const lastDay = new Date(y, m + 1, 0);
        setStartDate(firstDay.toISOString().substring(0, 10)); setEndDate(lastDay.toISOString().substring(0, 10));
        if (!name) { const monthName = firstDay.toLocaleString('pt-BR', { month: 'long' }); setName(`${monthName.charAt(0).toUpperCase() + monthName.slice(1)}/${y}`); }
    };
    const labels = getContextLabels(type);
    const activeThemeColor = (THEME_CONFIG[type] || THEME_CONFIG['OTHER']).hex;
    return (
        <>
            <Button fullWidth size="lg" onClick={() => setIsOpen(true)} className="py-4 text-lg font-bold"><PlusSquare className="mr-2" /> Novo Evento</Button>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-[#1E1E1E] w-full max-w-md rounded-2xl border border-stone-800 p-6 shadow-2xl overflow-y-auto no-scrollbar max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">{step === 2 && <button onClick={() => setStep(1)} className="text-stone-400 hover:text-white mr-2"><ArrowLeft size={20}/></button>}<h2 className="text-xl font-bold text-white flex-1">{step === 1 ? 'O que vamos dividir?' : labels.title}</h2><button onClick={() => { setIsOpen(false); resetForm(); }} className="text-stone-500 hover:text-white"><X size={24}/></button></div>
                        {step === 1 && <EventTypeGrid selectedType={type} onSelect={(t) => { setType(t); setStep(2); }} />}
                        {step === 2 && (
                            <form onSubmit={handleCreate} className="space-y-4 animate-in slide-in-from-right duration-300">
                                <div><label className="block text-xs font-bold text-stone-500 uppercase mb-1">{labels.nameLabel}</label><input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none" placeholder={labels.namePlaceholder} /></div>
                                <div><div className="flex justify-between items-center mb-1"><label className="block text-xs font-bold text-stone-500 uppercase">Período</label><button type="button" onClick={handleSetCurrentMonth} className="text-[10px] bg-stone-800 text-orange-400 px-2 py-0.5 rounded font-bold hover:bg-stone-700 border border-stone-700">📅 Mês Atual</button></div><div className="flex gap-2"><div className="relative flex-1"><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl px-2 py-3 text-white outline-none text-xs text-center font-medium" /><span className="absolute -top-1.5 left-2 bg-[#2C2C2C] px-1 text-[9px] text-stone-500">Início</span></div><div className="relative flex-1"><input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl px-2 py-3 text-white outline-none text-xs text-center font-medium" /><span className="absolute -top-1.5 left-2 bg-[#2C2C2C] px-1 text-[9px] text-stone-500">Fim</span></div></div></div>
                                <FinancialSettingsSection currency={currency} onCurrencyChange={setCurrency} budget={budget} onBudgetChange={setBudget} exchangeRate={exchangeRate} onExchangeRateChange={setExchangeRate} />
                                <ParticipantSelector onChanged={setSelectedParticipants} currentUser={currentUser?.name} />
                                <Button fullWidth type="submit" size="lg" className="mt-6" style={{ backgroundColor: activeThemeColor }}>Criar {labels.title.replace('Nova ', '').replace('Novo ', '')}</Button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

const EditGroupModal = ({ isOpen, onClose, group, onUpdate }: { isOpen: boolean, onClose: () => void, group: Group, onUpdate: (g: Group) => void }) => {
    const [name, setName] = useState(group.name);
    const [budget, setBudget] = useState(group.budget?.toString() || '');
    const [activeTab, setActiveTab] = useState<'DETAILS' | 'MEMBERS'>('DETAILS');
    const [newMemberName, setNewMemberName] = useState('');
    const handleSave = () => { onUpdate({ ...group, name, budget: budget ? parseFloat(budget) : undefined }); onClose(); };
    const addMember = () => { if (!newMemberName.trim()) return; onUpdate({ ...group, members: [...group.members, { id: crypto.randomUUID(), name: newMemberName.trim() }] }); setNewMemberName(''); };
    if (!isOpen) return null;
    return (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in"><div className="bg-[#1E1E1E] w-full max-w-md rounded-2xl border border-stone-800 flex flex-col max-h-[90vh] shadow-2xl"><div className="p-4 border-b border-stone-800 flex justify-between items-center"><h2 className="text-xl font-bold text-white">Configurações</h2><button onClick={onClose}><X className="text-stone-500 hover:text-white" /></button></div><div className="flex p-2 bg-[#2C2C2C]"><button onClick={() => setActiveTab('DETAILS')} className={`flex-1 py-2 text-sm font-bold rounded-lg ${activeTab === 'DETAILS' ? 'bg-[#1E1E1E] text-white shadow' : 'text-stone-500'}`}>Detalhes</button><button onClick={() => setActiveTab('MEMBERS')} className={`flex-1 py-2 text-sm font-bold rounded-lg ${activeTab === 'MEMBERS' ? 'bg-[#1E1E1E] text-white shadow' : 'text-stone-500'}`}>Participantes ({group.members.length})</button></div><div className="p-4 overflow-y-auto flex-1 space-y-4">{activeTab === 'DETAILS' ? ( <> <div><label className="block text-xs font-bold text-stone-500 uppercase mb-1">Nome</label><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl px-4 py-3 text-white" /></div><div><label className="block text-xs font-bold text-stone-500 uppercase mb-1">Orçamento Total</label><input type="number" value={budget} onChange={e => setBudget(e.target.value)} className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl px-4 py-3 text-white" /></div> </> ) : ( <div className="space-y-4"><div className="flex gap-2"><input type="text" value={newMemberName} onChange={e => setNewMemberName(e.target.value)} placeholder="Nome do amigo" className="flex-1 bg-[#2C2C2C] border border-stone-700 rounded-xl px-4 py-2 text-white text-sm" /><button onClick={addMember} className="bg-orange-600 text-white p-2 rounded-xl"><Plus /></button></div><div className="space-y-2">{group.members.map(m => ( <div key={m.id} className="flex items-center justify-between p-3 bg-[#2C2C2C] rounded-xl border border-stone-700"><div className="flex items-center gap-3"><Avatar name={m.name} size="sm" /><div><p className="text-white text-sm font-bold">{m.name}</p></div></div>{m.id !== 'me' && ( <button onClick={() => onUpdate({ ...group, members: group.members.filter(mem => mem.id !== m.id) })} className="text-stone-500 hover:text-red-500"><Trash2 size={16} /></button> )}</div> ))}</div></div> )}</div><div className="p-4 border-t border-stone-800"><Button fullWidth onClick={handleSave}>Salvar Alterações</Button></div></div></div>
    );
};

const GroupDetailView = ({ group, onBack, onUpdate, onSaveExpense, onSettle, user, onOpenBatch }: any) => {
    const [tab, setTab] = useState<'TRANSACTIONS' | 'BALANCES' | 'REPORTS' | 'SETTLEMENTS'>('TRANSACTIONS');
    const [showEditGroup, setShowEditGroup] = useState(false);
    const [expenseModalOpen, setExpenseModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [expenseTab, setExpenseTab] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
    const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
    const [showExport, setShowExport] = useState(false);
    const themeColor = (THEME_CONFIG[group.type] || THEME_CONFIG['OTHER']).hex;
    const Theme = getEventTheme(group.type);

    return (
        <div className="min-h-screen bg-[#121212] flex flex-col">
            <div className="bg-[#1E1E1E] border-b border-stone-800 p-4 safe-area-top sticky top-0 z-20">
                <div className="flex justify-between items-center mb-4"><button onClick={onBack} className="p-2 -ml-2 text-stone-400 hover:text-white"><ArrowLeft /></button><div className="flex gap-2"><button onClick={() => setShowExport(true)} className="p-2 text-stone-400 hover:text-white"><Share2 size={20}/></button><button onClick={() => setShowEditGroup(true)} className="p-2 text-stone-400 hover:text-white"><Settings size={20}/></button></div></div>
                <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white flex items-center gap-2">{group.name}</h1><p className="text-xs text-stone-500 flex items-center gap-1">{Theme.label} • {group.members.length} pessoas</p></div><div className={`p-3 rounded-xl bg-gradient-to-br ${Theme.gradient} text-white shadow-lg`}><Theme.icon size={24} /></div></div>
                
                <div className="flex mt-6 bg-[#2C2C2C] p-1 rounded-xl">
                    <button onClick={() => setTab('TRANSACTIONS')} className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${tab === 'TRANSACTIONS' ? 'bg-[#1E1E1E] text-white shadow' : 'text-stone-500'}`}>Extrato</button>
                    <button onClick={() => setTab('BALANCES')} className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${tab === 'BALANCES' ? 'bg-[#1E1E1E] text-white shadow' : 'text-stone-500'}`}>Saldos</button>
                    <button onClick={() => setTab('REPORTS')} className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${tab === 'REPORTS' ? 'bg-[#1E1E1E] text-white shadow' : 'text-stone-500'}`}>Relatórios</button>
                    <button onClick={() => setTab('SETTLEMENTS')} className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${tab === 'SETTLEMENTS' ? 'bg-[#1E1E1E] text-white shadow' : 'text-stone-500'}`}>Quitados</button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pt-4">
                {tab === 'TRANSACTIONS' && <div className="px-4"><TransactionList expenses={group.expenses} members={group.members} defaultCurrency={group.defaultCurrencyCode} onEdit={setEditingExpense} onDelete={(id: string) => onUpdate({ ...group, expenses: group.expenses.filter((e: Expense) => e.id !== id) })} onSettle={(id: string) => onUpdate({ ...group, expenses: group.expenses.map((e: Expense) => e.id === id ? { ...e, status: 'CONFIRMED' } : e) })} onAttachReceipt={(id: string) => { const exp = group.expenses.find((e: Expense) => e.id === id); if (exp) { setEditingExpense(exp); setExpenseModalOpen(true); } }} onViewReceipt={setReceiptUrl} /></div>}
                {tab === 'BALANCES' && <BalancesTab members={group.members} expenses={group.expenses} currencyCode={group.defaultCurrencyCode} onSettle={onSettle} />}
                {tab === 'REPORTS' && <ReportsTab expenses={group.expenses} members={group.members} currencyCode={group.defaultCurrencyCode} budget={group.budget} startDate={group.startDate} exchangeRate={group.exchangeRate} onExport={() => setShowExport(true)} />}
                
                {tab === 'SETTLEMENTS' && (
                    <SettlementsHistoryTab 
                        expenses={group.expenses} 
                        members={group.members} 
                        currencyCode={group.defaultCurrencyCode}
                        onViewReceipt={setReceiptUrl}
                    />
                )}
            </div>

             <ActionDock onAdvance={() => { setEditingExpense(null); setExpenseTab('INCOME'); setExpenseModalOpen(true); }} onExpense={() => { setEditingExpense(null); setExpenseTab('EXPENSE'); setExpenseModalOpen(true); }} onMap={() => openRouteInGoogleMaps(group.expenses)} onBatch={onOpenBatch} />
            <AddTransactionModal isOpen={expenseModalOpen} onClose={() => setExpenseModalOpen(false)} members={group.members} defaultCurrency={group.defaultCurrencyCode} expenseToEdit={editingExpense} initialTab={expenseTab} onSave={onSaveExpense} currentUser={user} groupName={group.name} groupType={group.type} themeColor={themeColor} />
            <EditGroupModal isOpen={showEditGroup} onClose={() => setShowEditGroup(false)} group={group} onUpdate={onUpdate} />
            <ExportModal isOpen={showExport} onClose={() => setShowExport(false)} onExport={(detailed) => { generateGroupPDF(group, detailed); setShowExport(false); }} />
            {receiptUrl && <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90" onClick={() => setReceiptUrl(null)}><img src={receiptUrl} className="max-w-full max-h-[85vh] rounded-lg shadow-2xl" /></div>}
        </div>
    );
};

const App = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [view, setView] = useState<'LANDING' | 'HOME' | 'GROUP' | 'PROFILE' | 'ADMIN' | 'BATCH'>('LANDING');
  useEffect(() => { const loadedUser = getUserProfile(); const loadedGroups = getGroups(); if (loadedGroups.length === 0) { seedInitialData(); setGroups(getGroups()); } else { setGroups(loadedGroups); } if (loadedUser) { setUser(loadedUser); setView('HOME'); } }, []);
  const handleSaveProfile = (profile: UserProfile) => { saveUserProfile(profile); setUser(profile); setView('HOME'); };
  const handleUpdateGroup = (updatedGroup: Group) => { const updatedGroups = groups.map(g => g.id === updatedGroup.id ? updatedGroup : g); saveGroups(updatedGroups); setGroups(updatedGroups); };
  const activeGroup = groups.find(g => g.id === activeGroupId);
  const handleSaveExpense = (newExpenseOrBatch: Expense | Expense[]) => {
      if (!activeGroup) return;
      let newExpensesList = [...activeGroup.expenses];
      if (Array.isArray(newExpenseOrBatch)) { newExpensesList = [...newExpenseOrBatch, ...newExpensesList]; } else { const existingIndex = newExpensesList.findIndex(e => e.id === newExpenseOrBatch.id); if (existingIndex >= 0) { newExpensesList[existingIndex] = newExpenseOrBatch; } else { newExpensesList = [newExpenseOrBatch, ...newExpensesList]; } }
      handleUpdateGroup({ ...activeGroup, expenses: newExpensesList });
  };
  
  const handleSettleDebt = (debt: Debt, receiptImage?: string) => {
      // Uso do serviço para gerar a transação de auditoria
      const settlement = SettlementService.payDebt(debt, receiptImage);
      if (activeGroup) handleSaveExpense(settlement);
  };

  if (view === 'LANDING') return <LandingPage onEnter={() => user ? setView('HOME') : setView('PROFILE')} />;
  if (view === 'PROFILE') return <ProfileForm initialData={user} onSave={handleSaveProfile} onCancel={user ? () => setView('HOME') : undefined} onLogout={user ? () => { clearUserProfile(); setUser(null); setView('LANDING'); } : undefined} />;
  if (view === 'ADMIN') return <AdminDashboard user={user} groups={groups} onBack={() => setView('HOME')} />;
  if (view === 'HOME') return ( <div className="min-h-screen bg-[#121212] p-4 safe-area-top"><div className="flex justify-between items-center mb-6"><h1 className="text-2xl font-bold text-white">Meus Eventos</h1><div className="flex items-center gap-2">{user?.role === 'ADMIN' && <button onClick={() => setView('ADMIN')} className="p-2 bg-red-900/20 text-red-500 rounded-full border border-red-900/50"><ShieldCheck size={20} /></button>}<button onClick={() => setView('PROFILE')}><Avatar name={user?.name || '?'} /></button></div></div><div className="space-y-4">{groups.map(group => { const Theme = getEventTheme(group.type); return ( <div key={group.id} onClick={() => { setActiveGroupId(group.id); setView('GROUP'); }} className="bg-[#1E1E1E] p-4 rounded-2xl border border-stone-800 active:scale-95 transition-transform cursor-pointer"><div className="flex justify-between items-start"><div className="flex items-center gap-3"><div className={`p-3 rounded-xl ${Theme.bg} ${Theme.color} border ${Theme.border}`}><Theme.icon size={24} /></div><div><h3 className="text-lg font-bold text-white">{group.name}</h3><p className="text-xs text-stone-500">{group.members.length} participantes</p></div></div><span className={`text-[10px] px-2 py-1 rounded border ${group.status === 'ACTIVE' ? 'bg-green-900/20 text-green-400 border-green-900' : 'bg-stone-800 text-stone-500 border-stone-700'}`}>{group.status === 'ACTIVE' ? 'ATIVO' : 'ARQUIVADO'}</span></div></div> ) })}<CreateGroupModal onCreate={(g) => { const updated = [...groups, g]; saveGroups(updated); setGroups(updated); }} currentUser={user} /></div></div> );
  if (view === 'GROUP' && activeGroup) return <GroupDetailView group={activeGroup} onBack={() => setView('HOME')} onUpdate={handleUpdateGroup} onSaveExpense={handleSaveExpense} onSettle={handleSettleDebt} user={user} onOpenBatch={() => setView('BATCH')} />;
  if (view === 'BATCH' && activeGroup) return <BatchEntryPage members={activeGroup.members} defaultCurrency={activeGroup.defaultCurrencyCode} onClose={() => setView('GROUP')} onSaveBatch={handleSaveExpense} />;
  return null;
};
export default App;