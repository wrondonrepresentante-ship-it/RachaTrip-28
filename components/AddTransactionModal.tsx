import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Camera, Mic, MicOff, Check, ChevronDown, 
  ArrowUpRight, ArrowDownLeft, MessageCircle, 
  CheckSquare, Image as ImageIcon, Loader2, Wallet, Landmark, AlertTriangle,
  ArrowLeft, Calendar as CalendarIcon, MapPin
} from 'lucide-react';
import { Expense, Member, SplitType, ExpenseLocation, UserProfile, ExpenseSplit } from '../types';
import { CATEGORIES, CURRENCIES } from '../constants';
import { Button } from './Button';
import { Avatar } from './Avatar';
import { scanReceipt, parseVoiceCommand } from '../services/geminiService';
import { QuickFillSuggestions } from './QuickFillSuggestions';
import { predictCategory } from '../services/categoryPrediction';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expenseOrBatch: Expense | Expense[]) => void;
  members: Member[];
  defaultCurrency: string;
  expenseToEdit?: Expense | null;
  currentUser: UserProfile | null;
  groupName: string;
  groupType: string;
  themeColor: string;
  initialTab?: 'EXPENSE' | 'INCOME';
}

const INCOME_CHIPS = ['Pedir PIX', 'Dinheiro p/ Caixinha', 'Aporte Inicial'];

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen, onClose, onSave, members, defaultCurrency, expenseToEdit, currentUser, groupName, 
  groupType, themeColor, initialTab = 'EXPENSE'
}) => {
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>(initialTab);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(defaultCurrency);
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [category, setCategory] = useState('food');
  
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState<SplitType>(SplitType.EQUAL);
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});
  
  const [isMultiIncome, setIsMultiIncome] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const [location, setLocation] = useState<ExpenseLocation | undefined>(undefined);
  
  const [isScanning, setIsScanning] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [isLocating, setIsLocating] = useState(false); // Estado local para GPS visual
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const potentialPayers = members.filter(m => m.id !== 'me');

  // --- EFEITOS E INICIALIZAÇÃO ---
  useEffect(() => {
    if (isOpen) {
      if (expenseToEdit) {
        const newType = expenseToEdit.type === 'DEPOSIT' ? 'INCOME' : 'EXPENSE';
        setType(newType);
        setDescription(expenseToEdit.description || '');
        setAmount(expenseToEdit.amount !== undefined ? expenseToEdit.amount.toString().replace('.', ',') : '');
        setCurrency(expenseToEdit.currencyCode || defaultCurrency);
        setDate(expenseToEdit.date ? expenseToEdit.date.substring(0, 10) : new Date().toISOString().substring(0, 10));
        setCategory(expenseToEdit.category || 'food');
        setPaidBy(expenseToEdit.paidBy || members[0]?.id || '');
        setSplitType(expenseToEdit.splitType || SplitType.EQUAL);
        
        const memberIds = expenseToEdit.splits ? expenseToEdit.splits.map(s => s.memberId) : [];
        setSelectedMembers(memberIds.length > 0 ? memberIds : members.map(m => m.id));
        
        setReceiptImage(expenseToEdit.receiptImage);
        setLocation(expenseToEdit.location);
        setIsMultiIncome(false);
        
        if (expenseToEdit.splitType !== SplitType.EQUAL && expenseToEdit.splits) {
             const splitMap: Record<string, string> = {};
             expenseToEdit.splits.forEach(s => {
                 splitMap[s.memberId] = expenseToEdit.splitType === SplitType.PERCENT 
                    ? (s.percent?.toString() || '') 
                    : s.amount.toString();
             });
             setCustomSplits(splitMap);
        }
      } else {
        setDescription('');
        setAmount('');
        setCurrency(defaultCurrency);
        setDate(new Date().toISOString().substring(0, 10));
        setCategory('food');
        setSplitType(SplitType.EQUAL);
        setIsMultiIncome(false);
        setReceiptImage(undefined);
        setLocation(undefined);
        setCustomSplits({});
        setType(initialTab);

        if (initialTab === 'EXPENSE') {
             setPaidBy('me');
             setSelectedMembers(members.map(m => m.id));
        } else {
             const defaultTarget = potentialPayers[0]?.id || '';
             setPaidBy(defaultTarget);
             setSelectedMembers(defaultTarget ? [defaultTarget] : []);
        }
      }
    }
  }, [isOpen, expenseToEdit, initialTab, members, defaultCurrency]);

  useEffect(() => {
    if (type === 'INCOME' && !isMultiIncome && paidBy) {
         if (!selectedMembers.includes(paidBy)) {
             setSelectedMembers([paidBy]);
         }
    }
  }, [paidBy, type, isMultiIncome]);

  useEffect(() => {
    if (expenseToEdit || type !== 'EXPENSE' || description.length < 3) return;
    const timerId = setTimeout(() => {
      const predicted = predictCategory(description, groupType);
      if (predicted && predicted !== category) {
        setCategory(predicted);
      }
    }, 500);
    return () => clearTimeout(timerId);
  }, [description, groupType, expenseToEdit, type, category]);

  // --- HANDLERS ---

  const handleGetLocation = () => {
    if (!navigator.geolocation) return alert("GPS não suportado");
    
    // Se já tem local, remove (toggle)
    if (location) {
        setLocation(undefined);
        return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
            setIsLocating(false);
        },
        (err) => {
            console.error(err);
            setIsLocating(false);
            alert("Erro ao obter local");
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const switchToExpense = () => {
      setType('EXPENSE');
      setSelectedMembers(members.map(m => m.id));
      setSplitType(SplitType.EQUAL);
      setPaidBy('me');
  };

  const switchToIncome = () => {
      setType('INCOME');
      setIsMultiIncome(false);
      if (potentialPayers.length > 0) {
          setPaidBy(potentialPayers[0].id);
          setSelectedMembers([potentialPayers[0].id]);
      } else {
          setPaidBy('');
          setSelectedMembers([]);
      }
  };

  const handleBatchRequest = (sendWhatsApp: boolean) => {
      const cleanAmount = amount.replace(/\./g, '').replace(',', '.');
      const numAmount = parseFloat(cleanAmount);
      
      if (isNaN(numAmount) || numAmount <= 0) {
          alert("Por favor, insira um valor válido.");
          return;
      }

      let targets: string[] = [];
      if (isMultiIncome) {
          targets = selectedMembers;
      } else {
          targets = paidBy ? [paidBy] : [];
      }

      if (targets.length === 0) {
          alert("Selecione pelo menos um participante para cobrar.");
          return;
      }

      const batchExpenses: Expense[] = targets.map(targetMemberId => ({
          id: crypto.randomUUID(),
          description: description || `Adiantamento: ${groupName}`,
          amount: numAmount,
          currencyCode: currency,
          paidBy: targetMemberId,
          heldBy: 'me',
          splitType: SplitType.EQUAL, 
          splits: [{ memberId: 'me', amount: numAmount }], 
          date: new Date(date).toISOString(),
          category: 'other',
          type: 'DEPOSIT', 
          status: 'PENDING',
          receiptImage: undefined,
          isPayment: true,
          createdAt: Date.now()
      }));

      if (sendWhatsApp) {
          const admin = currentUser || members.find(m => m.id === 'me');
          const adminName = admin?.name || 'Admin';
          const adminPixKey = admin?.pixKey || ''; 
          
          const valueStr = numAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
          const pixPart = adminPixKey ? `💠 *Chave PIX:* ${adminPixKey}` : "💠 *Chave PIX:* (Me pede no privado!)";

          const msg = `Olá grupo! 👋\n` +
                      `Estou recolhendo o adiantamento de *R$ ${valueStr}* referente a: *${description || 'Caixinha'}*.\n\n` +
                      `Ao pagar, você ficará com **Crédito Positivo** e eu ficarei responsável por este valor.\n\n` +
                      `Favor fazer o PIX para mim (*${adminName}*) na chave abaixo e enviar o comprovante.\n\n` +
                      `${pixPart}\n\n` +
                      `Obrigado!`;

          if (navigator.share) {
             navigator.share({ title: `Cobrança ${groupName}`, text: msg }).catch(() => {});
          } else {
             const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
             window.open(url, '_blank');
          }
      }
      onSave(batchExpenses);
      onClose();
  };

  const handleSaveExpense = () => {
    if (!amount) return;
    const cleanAmount = amount.replace(',', '.');
    const numAmount = parseFloat(cleanAmount);

    if (isNaN(numAmount) || numAmount <= 0) {
        alert("Por favor, insira um valor válido.");
        return;
    }

    const createExpenseObj = (payerId: string, currentSplits: ExpenseSplit[] = []): Expense => ({
        id: (expenseToEdit && expenseToEdit.id) ? expenseToEdit.id : crypto.randomUUID(),
        description: description || 'Despesa sem nome',
        amount: numAmount,
        currencyCode: currency,
        paidBy: payerId,
        date: new Date(date).toISOString(),
        category,
        splitType: splitType,
        splits: currentSplits,
        type: 'EXPENSE',
        status: undefined,
        receiptImage: receiptImage || undefined,
        location: location || undefined,
        createdAt: Date.now()
    });

    let calculatedSplits: ExpenseSplit[] = [];
    if (splitType === SplitType.EQUAL) {
        const splitAmt = numAmount / selectedMembers.length;
        calculatedSplits = selectedMembers.map(id => ({ memberId: id, amount: splitAmt }));
    } else {
            calculatedSplits = selectedMembers.map(id => {
            const valStr = customSplits[id] || '0';
            const val = parseFloat(valStr.replace(',', '.'));
            
            if (splitType === SplitType.PERCENT) {
                return { memberId: id, amount: (numAmount * val) / 100, percent: val };
            }
            return { memberId: id, amount: val };
        });
    }
    onSave(createExpenseObj(paidBy, calculatedSplits));
    onClose();
  };

  const toggleMember = (id: string) => {
    if (selectedMembers.includes(id)) {
      if (selectedMembers.length > 1) setSelectedMembers(selectedMembers.filter(m => m !== id));
    } else {
      setSelectedMembers([...selectedMembers, id]);
    }
  };

  const toggleAllMembers = () => {
    const targetList = type === 'INCOME' ? potentialPayers : members;
    if (selectedMembers.length === targetList.length) {
        setSelectedMembers(targetList.length > 0 ? [targetList[0].id] : []);
    } else {
        setSelectedMembers(targetList.map(m => m.id));
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target?.result as string;
      setReceiptImage(base64);
      if (type === 'EXPENSE') {
          setIsScanning(true);
          try {
            const data = await scanReceipt(base64);
            if (data) {
              if (data.total) setAmount(data.total.toString().replace('.', ','));
              if (data.date) setDate(data.date);
              if (data.category && CATEGORIES.some(c => c.id === data.category)) setCategory(data.category);
              if (data.items?.length) setDescription(data.items.slice(0, 2).join(', '));
            }
          } finally { setIsScanning(false); }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert('Navegador não suporta voz.');
        return;
    }
    if (isListening) return;
    setIsListening(true);
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    
    recognition.onresult = async (event: any) => {
        setIsListening(false);
        const transcript = event.results[0][0].transcript;
        setIsProcessingVoice(true);
        const data = await parseVoiceCommand(transcript, members.map(m => m.name), CATEGORIES.map(c => ({id: c.id, name: c.name})));
        if (data) {
            if (data.amount) setAmount(data.amount.toString().replace('.', ','));
            if (data.description) setDescription(data.description);
            if (data.category) setCategory(data.category);
            if (data.paidBy) {
                const m = members.find(mem => mem.name.toLowerCase().includes(data.paidBy!.toLowerCase()));
                if (m) setPaidBy(m.id);
            }
        }
        setIsProcessingVoice(false);
    };
    recognition.onerror = () => { setIsListening(false); setIsProcessingVoice(false); };
    recognition.start();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-[#1E1E1E] w-full max-w-lg rounded-t-3xl sm:rounded-2xl border-t sm:border border-stone-800 max-h-[95vh] overflow-y-auto flex flex-col relative animate-in slide-in-from-bottom duration-300 shadow-2xl">
        
        {/* TAREFA 1: HEADER DE NAVEGAÇÃO */}
        <div className="flex items-center border-b border-stone-800 bg-[#1E1E1E] sticky top-0 z-20">
          <button onClick={onClose} className="p-4 text-stone-500 hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </button>
          
          <div className="flex-1 flex mr-2 bg-[#2C2C2C] p-1 rounded-xl my-2">
            <button 
                onClick={switchToExpense}
                className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${type === 'EXPENSE' ? 'bg-stone-600 text-white shadow' : 'text-stone-400'}`}
            >
                Nova Despesa
            </button>
            <button 
                onClick={switchToIncome}
                className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${type === 'INCOME' ? 'bg-blue-600 text-white shadow' : 'text-stone-400'}`}
            >
                Adiantamento
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
            
            {/* ALERT DE CUSTÓDIA PESSOAL */}
            {type === 'INCOME' && (
                <div className="bg-yellow-900/10 border border-yellow-800/30 p-4 rounded-xl flex gap-3 animate-in fade-in slide-in-from-top-1">
                   <div className="text-yellow-500 shrink-0 mt-0.5">
                      <AlertTriangle size={20} />
                   </div>
                   <div className="text-xs space-y-1">
                      <span className="text-yellow-400 font-bold block">⚠️ Atenção: Custódia Pessoal</span>
                      <p className="text-stone-400 leading-relaxed">
                          Ao receber este valor, você (<strong className="text-white">{currentUser?.name || 'Admin'}</strong>) assume uma dívida pessoal.
                      </p>
                   </div>
                </div>
            )}

            {/* AMOUNT INPUT */}
            <div>
                <label className="block text-xs font-bold text-stone-500 uppercase mb-2">Valor</label>
                <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-lg">
                        {CURRENCIES[currency]?.symbol}
                    </span>
                    <input 
                        type="text" 
                        inputMode="decimal"
                        value={amount}
                        onChange={e => {
                            const val = e.target.value.replace(/[^0-9.,]/g, '');
                            setAmount(val);
                        }}
                        placeholder="0,00"
                        style={{ borderColor: type === 'EXPENSE' ? themeColor : undefined }}
                        className={`w-full bg-[#121212] border ${type === 'EXPENSE' ? '' : 'focus:border-blue-500 border-stone-700'} rounded-2xl pl-12 pr-4 py-4 text-3xl font-bold text-white outline-none transition-colors placeholder-stone-700`}
                        autoFocus={!expenseToEdit}
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                         <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isScanning}>
                            {isScanning ? <Loader2 className="animate-spin" size={20}/> : <Camera size={20} className="text-stone-400" />}
                         </Button>
                         <Button variant="ghost" size="sm" onClick={handleVoiceInput} disabled={isListening || isProcessingVoice}>
                             {isListening ? <MicOff className="text-red-500 animate-pulse" size={20} /> : isProcessingVoice ? <Loader2 className="animate-spin" size={20}/> : <Mic size={20} className="text-stone-400" />}
                         </Button>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                </div>
                
                {/* SUGGESTIONS */}
                {type === 'INCOME' ? (
                     <div className="flex gap-2 overflow-x-auto pb-1 mt-3 scrollbar-hide">
                        {INCOME_CHIPS.map(chip => (
                            <button 
                                key={chip} type="button" onClick={() => setDescription(chip)}
                                className="flex-shrink-0 px-3 py-1.5 rounded-full border text-[10px] transition-colors bg-blue-900/20 text-blue-300 border-blue-800/50 hover:bg-blue-900/40"
                            >
                                {chip}
                            </button>
                        ))}
                    </div>
                ) : (
                    <QuickFillSuggestions 
                        eventType={groupType} 
                        color={themeColor} 
                        onSelect={setDescription} 
                    />
                )}
            </div>

            {/* DESCRIPTION (FULL WIDTH) */}
            <div>
                <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Descrição</label>
                <input 
                    type="text" 
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder={type === 'EXPENSE' ? "Ex: Jantar, Uber..." : "Ex: Depósito inicial..."}
                    className="w-full bg-[#121212] border border-stone-700 rounded-xl px-4 py-3 text-white focus:border-stone-500 outline-none"
                />
            </div>

            {/* TAREFA 2: LINHA DE CONTEXTO (DATA + LOCAL) */}
            <div className="flex gap-3">
                {/* 1. DATA (Flex 1) */}
                <div className="flex-1 h-[50px] bg-[#2C2C2C] rounded-xl flex items-center justify-center border border-stone-700 hover:border-stone-500 transition-colors relative cursor-pointer group">
                    <CalendarIcon size={16} className="text-stone-400 mr-2 group-hover:text-white" />
                    <input 
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)} 
                        className="bg-transparent text-white text-sm font-medium outline-none appearance-none [&::-webkit-calendar-picker-indicator]:hidden w-24 text-center cursor-pointer"
                    />
                </div>

                {/* 2. LOCALIZAÇÃO (Flex 1 - Reposicionada) */}
                <button
                    type="button"
                    onClick={handleGetLocation}
                    disabled={isLocating}
                    className={`flex-1 h-[50px] rounded-xl flex items-center justify-center transition-all border ${
                        location
                        ? 'bg-[#004D40] border-teal-500/50 text-white'
                        : 'bg-[#2C2C2C] border-stone-700 text-stone-400 hover:border-stone-500 hover:text-stone-200'
                    }`}
                >
                    {isLocating ? (
                        <Loader2 size={16} className="animate-spin text-orange-500 mr-2" />
                    ) : (
                        <MapPin size={16} className={location ? "text-teal-400 mr-2" : "text-stone-500 mr-2"} />
                    )}
                    <span className="text-sm font-medium">{location ? "Local Salvo" : "Adicionar Local"}</span>
                </button>
            </div>

            {/* EXPENSE SPECIFIC: PAID BY & CATEGORY */}
            {type === 'EXPENSE' && (
                <div className="flex gap-3">
                     <div className="flex-1">
                        <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Quem Pagou?</label>
                        <div className="relative">
                            <select 
                                value={paidBy}
                                onChange={e => setPaidBy(e.target.value)}
                                className="w-full bg-[#121212] border border-stone-700 rounded-xl px-3 py-3 text-white appearance-none outline-none text-sm z-10 relative bg-transparent"
                            >
                                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                             <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500 z-0"><ChevronDown size={14} /></div>
                        </div>
                     </div>
                     <div className="flex-1">
                        <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Categoria</label>
                        <div className="relative">
                            <select 
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                                className="w-full bg-[#121212] border border-stone-700 rounded-xl px-3 py-3 text-white appearance-none outline-none text-sm z-10 relative bg-transparent"
                            >
                                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                             <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500 z-0"><ChevronDown size={14} /></div>
                        </div>
                    </div>
                </div>
            )}

            {/* EXPENSE SPLITS OR INCOME PARTICIPANT */}
            {type === 'INCOME' ? (
                <div className="bg-stone-800/30 p-4 rounded-xl border border-stone-700">
                    <div className="flex items-center justify-between mb-3">
                        <label className="text-xs font-bold text-stone-400 uppercase">
                            {isMultiIncome ? 'Solicitar A (Quem paga?)' : 'Solicitar A (Quem paga?)'}
                        </label>
                        <button 
                            type="button"
                            onClick={() => setIsMultiIncome(!isMultiIncome)}
                            className={`text-[10px] font-bold flex items-center gap-1 ${isMultiIncome ? 'text-blue-400' : 'text-stone-500'}`}
                        >
                            <CheckSquare size={12} /> {isMultiIncome ? 'Modo Lista' : 'Selecionar Todos'}
                        </button>
                    </div>

                    {isMultiIncome ? (
                         <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                            {potentialPayers.map(m => {
                                const isSelected = selectedMembers.includes(m.id);
                                return (
                                    <button
                                        key={m.id}
                                        onClick={() => toggleMember(m.id)}
                                        className={`flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg border transition-colors group ${isSelected ? 'bg-blue-900/30 text-blue-100 border-blue-800' : 'bg-[#121212] border-stone-700 text-stone-500'}`}
                                    >
                                        <span>{m.name.split(' ')[0]}</span>
                                        {isSelected && <X size={12} className="text-blue-400 group-hover:text-red-400" />}
                                    </button>
                                );
                            })}
                            
                            {potentialPayers.length === 0 && (
                                <p className="text-xs text-stone-500 italic w-full text-center py-2">Nenhum outro participante no grupo.</p>
                            )}
                         </div>
                    ) : (
                        <div className="relative">
                            <select 
                                value={paidBy}
                                onChange={e => setPaidBy(e.target.value)}
                                className="w-full bg-[#121212] border border-stone-700 rounded-xl px-3 py-3 text-white appearance-none outline-none text-sm z-10 relative bg-transparent"
                            >
                                {potentialPayers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                {potentialPayers.length === 0 && <option value="" disabled>Sem participantes para cobrar</option>}
                            </select>
                             <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500"><ChevronDown size={14} /></div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="bg-stone-800/30 p-4 rounded-xl border border-stone-700 animate-in fade-in duration-300">
                    <div className="flex justify-between items-center mb-2">
                         <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-400 uppercase">Divisão</span>
                            <button type="button" onClick={toggleAllMembers} className="text-[10px] text-orange-500 font-bold hover:underline">
                                {selectedMembers.length === members.length ? 'Limpar' : 'Selecionar Todos'}
                            </button>
                         </div>
                         <div className="flex bg-[#121212] rounded p-0.5">
                             <button type="button" onClick={() => setSplitType(SplitType.EQUAL)} className={`px-2 py-0.5 text-[10px] rounded ${splitType === SplitType.EQUAL ? 'bg-stone-600 text-white' : 'text-stone-400'}`}>Igual</button>
                             <button type="button" onClick={() => setSplitType(SplitType.PERCENT)} className={`px-2 py-0.5 text-[10px] rounded ${splitType === SplitType.PERCENT ? 'bg-stone-600 text-white' : 'text-stone-400'}`}>%</button>
                         </div>
                    </div>
                     <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                        {members.map(m => {
                             const isSelected = selectedMembers.includes(m.id);
                             return (
                                <div key={m.id} onClick={() => toggleMember(m.id)} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${isSelected ? 'bg-orange-900/20 border-orange-800' : 'bg-[#121212] border-stone-800 opacity-60'}`}>
                                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-orange-500 border-orange-500' : 'border-stone-500'}`}
                                         style={isSelected ? { backgroundColor: themeColor, borderColor: themeColor } : {}}
                                    >
                                        {isSelected && <Check size={10} className="text-white" />}
                                    </div>
                                    <span className="text-xs text-white">{m.name.split(' ')[0]}</span>
                                    {isSelected && splitType !== SplitType.EQUAL && (
                                        <input 
                                            type="text" 
                                            inputMode="decimal"
                                            value={customSplits[m.id] || ''}
                                            onChange={(e) => setCustomSplits({...customSplits, [m.id]: e.target.value.replace('.', ',')})}
                                            onClick={(e) => e.stopPropagation()}
                                            className="w-12 bg-black/50 border border-stone-600 rounded px-1 py-0.5 text-right text-[10px] text-white"
                                            placeholder="0"
                                        />
                                    )}
                                </div>
                             )
                        })}
                     </div>
                </div>
            )}
            
            {/* RECEIPT PREVIEW (Without GPS Button) */}
            {receiptImage && (
                 <div className="flex items-center gap-2 bg-[#2C2C2C] pl-2 pr-1 py-2 rounded-lg border border-stone-700 animate-in fade-in zoom-in w-fit">
                    <ImageIcon size={14} className="text-green-400" />
                    <span className="text-[10px] text-green-400 font-bold">Comprovante Anexado</span>
                    <div className="h-4 w-[1px] bg-stone-700 mx-1"></div>
                    <div className="w-8 h-8 rounded overflow-hidden relative group cursor-pointer border border-stone-600" onClick={() => setShowReceiptModal(true)}>
                        <img src={receiptImage} alt="Receipt" className="w-full h-full object-cover" />
                    </div>
                    <button onClick={() => setReceiptImage(undefined)} className="p-1 text-stone-400 hover:text-red-400 hover:bg-stone-800 rounded-full transition-colors"><X size={14} /></button>
                 </div>
            )}

            {/* ACTIONS */}
            {type === 'INCOME' ? (
                <div className="space-y-3 pt-2">
                    <Button 
                        fullWidth 
                        size="lg" 
                        onClick={() => handleBatchRequest(true)}
                        className="bg-[#25D366] hover:bg-[#128C7E] text-white shadow-lg shadow-green-900/20 flex items-center justify-center gap-2"
                    >
                        <MessageCircle size={20} />
                        {(isMultiIncome || selectedMembers.length > 1) ? "Enviar no Grupo" : `Cobrar no WhatsApp`}
                    </Button>
                    
                    <button 
                        onClick={() => handleBatchRequest(false)} 
                        className="w-full py-3 rounded-xl border border-orange-600/50 text-orange-500 hover:bg-orange-900/10 font-medium transition-colors text-sm flex items-center justify-center gap-2"
                    >
                        Salvar (Pendente)
                    </button>
                </div>
            ) : (
                <Button 
                    fullWidth 
                    size="lg" 
                    onClick={handleSaveExpense}
                    className="hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: themeColor }}
                >
                    {expenseToEdit ? 'Atualizar' : 'Salvar'}
                </Button>
            )}

        </div>
      </div>
      
       {showReceiptModal && receiptImage && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90" onClick={() => setShowReceiptModal(false)}>
                <img src={receiptImage} className="max-w-full max-h-full rounded-lg" />
            </div>
        )}
    </div>
  );
};