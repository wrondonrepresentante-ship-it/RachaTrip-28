import React, { useState, useRef } from 'react';
import { 
  ArrowLeft, Check, Plus, Camera, Trash2, 
  Loader2, AlertCircle, FileText, Banknote, Calendar as CalendarIcon, User, CheckCircle2,
  Image as ImageIcon, X
} from 'lucide-react';
import { Member, Expense, SplitType } from '../types';
import { CATEGORIES, CURRENCIES } from '../constants';
import { scanReceipt } from '../services/geminiService';
import { Button } from './Button';

interface BatchEntryPageProps {
  members: Member[];
  defaultCurrency: string;
  onClose: () => void;
  onSaveBatch: (expenses: Expense[]) => void;
}

interface ExpenseDraft {
  tempId: string;
  amount: string;
  description: string;
  category: string;
  paidBy: string;
  date: string;
  receiptImage?: string; // Base64 (Local) ou URL (Remota)
  isScanning: boolean;
  error?: string;
}

const MAX_BATCH_SIZE = 10;

// TAREFA 1: WIDGET DE IMAGEM ROBUSTO (RobustImagePreview)
const DraftImageWidget: React.FC<{ draft: ExpenseDraft }> = ({ draft }) => {
  const [hasError, setHasError] = useState(false);

  if (draft.isScanning && !draft.receiptImage) {
    return <Loader2 className="animate-spin text-orange-500" size={24} />;
  }

  // Se tiver receiptImage (Base64 ou URL)
  if (draft.receiptImage && !hasError) {
    return (
      <img 
        src={draft.receiptImage} 
        alt="Preview" 
        className="w-full h-full object-cover animate-in fade-in"
        onError={() => setHasError(true)}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-stone-600 gap-1">
      {hasError ? <AlertCircle size={24} className="text-red-500/50" /> : <FileText size={32} />}
      <span className="text-[8px] uppercase font-bold opacity-40">Recibo</span>
    </div>
  );
};

// TAREFA 3: HELPER DE COMPRESSÃO (Canvas Based)
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1024;
        const MAX_HEIGHT = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject('Canvas context error');
        
        ctx.drawImage(img, 0, 0, width, height);
        // Converte para JPEG com qualidade 70% (conforme spec)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

export const BatchEntryPage: React.FC<BatchEntryPageProps> = ({ 
  members, 
  defaultCurrency, 
  onClose, 
  onSaveBatch 
}) => {
  const [drafts, setDrafts] = useState<ExpenseDraft[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showSourceMenu, setShowSourceMenu] = useState(false);
  
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const createEmptyDraft = (): ExpenseDraft => ({
    tempId: crypto.randomUUID(),
    amount: '',
    description: '',
    category: 'food',
    paidBy: members[0]?.id || '',
    date: new Date().toISOString().substring(0, 10),
    isScanning: false
  });

  const updateDraft = (tempId: string, updates: Partial<ExpenseDraft>) => {
    setDrafts(prev => prev.map(d => d.tempId === tempId ? { ...d, ...updates } : d));
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // TAREFA 2: REESCREVER O PROCESSAMENTO (FILA SEQUENCIAL)
  const handleFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = e.target.files; 
    if (!rawFiles || rawFiles.length === 0) return;

    const files: File[] = Array.from(rawFiles);
    const currentCount = drafts.length;
    const remainingSlots = MAX_BATCH_SIZE - currentCount;

    if (remainingSlots <= 0) {
      alert(`Limite de ${MAX_BATCH_SIZE} itens atingido.`);
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    
    // 1. Setup Visual Imediato (Cria placeholders com feedback instantâneo)
    const newDrafts: ExpenseDraft[] = filesToProcess.map(() => ({
      ...createEmptyDraft(),
      isScanning: true,
      description: 'Preparando...'
    }));

    setDrafts(prev => [...prev, ...newDrafts]);
    setShowSourceMenu(false);
    e.target.value = ''; // Limpa input

    // 2. O Loop de Fila (Crucial: Sequencial para evitar engarrafamento da API)
    for (let i = 0; i < filesToProcess.length; i++) {
      const file = filesToProcess[i];
      const draftId = newDrafts[i].tempId;

      try {
        // Passo A: COMPRESSÃO (O Segredo para Galeria/HEIC)
        updateDraft(draftId, { description: 'Otimizando imagem...' });
        const optimizedBase64 = await compressImage(file);
        
        // Exibe a imagem otimizada imediatamente na UI
        updateDraft(draftId, { receiptImage: optimizedBase64, description: 'Lendo com IA...' });

        // Passo B: Chamada da IA com AWAIT (Espera uma terminar para começar outra)
        const scannedData = await scanReceipt(optimizedBase64);
        
        if (scannedData) {
          updateDraft(draftId, {
            amount: scannedData.total?.toString().replace('.', ',') || '',
            date: scannedData.date || new Date().toISOString().substring(0, 10),
            category: (scannedData.category && CATEGORIES.some(c => c.id === scannedData.category)) ? scannedData.category : 'other',
            description: scannedData.items?.[0] || 'Recibo processado',
            isScanning: false,
            error: undefined
          });
        } else {
          updateDraft(draftId, { 
            isScanning: false, 
            error: 'Erro de leitura',
            description: 'IA não conseguiu ler os dados'
          });
        }
      } catch (error) {
        console.error("Batch processing error:", error);
        updateDraft(draftId, { 
          isScanning: false, 
          error: 'Erro técnico',
          description: 'Erro ao processar arquivo'
        });
      }

      // Passo C: DELAY (Para não bloquear/sobrecarregar a API)
      await delay(500);
    }
  };

  const handleSaveAll = () => {
    const validDrafts = drafts.filter(d => d.amount && parseFloat(d.amount.replace(',', '.')) > 0 && d.description && !d.isScanning);
    if (validDrafts.length === 0) {
      alert("Preencha pelo menos um item válido (valor e descrição).");
      return;
    }

    setIsSaving(true);
    const newExpenses: Expense[] = validDrafts.map(d => {
      const numAmount = parseFloat(d.amount.replace(',', '.'));
      return {
        id: crypto.randomUUID(),
        description: d.description,
        amount: numAmount,
        currencyCode: defaultCurrency,
        paidBy: d.paidBy,
        date: new Date(d.date).toISOString(),
        category: d.category,
        splitType: SplitType.EQUAL,
        splits: members.map(m => ({ memberId: m.id, amount: numAmount / members.length })),
        type: 'EXPENSE',
        receiptImage: d.receiptImage,
        createdAt: Date.now()
      };
    });

    setTimeout(() => {
      onSaveBatch(newExpenses);
      setIsSaving(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#121212] flex flex-col animate-in slide-in-from-bottom duration-300">
      <input type="file" multiple accept="image/*" className="hidden" ref={galleryInputRef} onChange={handleFilesSelect} />
      <input type="file" accept="image/*" capture="environment" className="hidden" ref={cameraInputRef} onChange={handleFilesSelect} />

      <div className="bg-[#1E1E1E] border-b border-stone-800 p-4 flex items-center justify-between safe-area-top">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-2 hover:bg-stone-800 rounded-full transition-colors">
            <ArrowLeft className="text-stone-300" />
          </button>
          <h2 className="font-bold text-white text-lg">Lançamento em Lote</h2>
        </div>
        <Button size="sm" onClick={handleSaveAll} disabled={drafts.length === 0 || isSaving}>
          {isSaving ? <Loader2 className="animate-spin" /> : <Check size={18} />}
          <span className="ml-2">Salvar Tudo</span>
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {drafts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-stone-500 opacity-60">
            <FileText size={48} className="mb-4" />
            <p className="text-center mb-6">Selecione fotos dos seus recibos para processar.</p>
            <Button onClick={() => setShowSourceMenu(true)} variant="outline">Adicionar Recibos</Button>
          </div>
        ) : (
          drafts.map((draft, idx) => (
            <div key={draft.tempId} className={`rounded-xl border p-3 bg-[#1E1E1E] transition-colors ${draft.error ? 'border-red-500/30' : 'border-stone-800'}`}>
              <div className="flex gap-4">
                <div className="w-20 h-24 bg-stone-900 rounded-lg flex-shrink-0 overflow-hidden flex items-center justify-center border border-stone-800 relative">
                  <DraftImageWidget draft={draft} />
                  {draft.error && <div className="absolute inset-0 bg-red-900/40 flex items-center justify-center"><AlertCircle className="text-white" size={20} /></div>}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-start">
                    <input 
                      type="text" 
                      placeholder="Descrição"
                      value={draft.description}
                      onChange={(e) => updateDraft(draft.tempId, { description: e.target.value })}
                      className="w-full bg-transparent border-b border-stone-800 focus:border-orange-500 outline-none text-white text-sm pb-1"
                    />
                    <button onClick={() => setDrafts(prev => prev.filter(d => d.tempId !== draft.tempId))} className="ml-2 text-stone-600 hover:text-red-400 p-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[10px] text-stone-500">R$</span>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        value={draft.amount}
                        onChange={(e) => updateDraft(draft.tempId, { amount: e.target.value.replace(/[^0-9.,]/g, '') })}
                        className="w-full bg-transparent pl-5 font-bold outline-none text-white"
                        placeholder="0,00"
                      />
                    </div>
                    <input type="date" value={draft.date} onChange={(e) => updateDraft(draft.tempId, { date: e.target.value })} className="bg-transparent text-[10px] text-stone-500 outline-none" />
                  </div>

                  <div className="flex gap-2">
                     <select value={draft.paidBy} onChange={(e) => updateDraft(draft.tempId, { paidBy: e.target.value })} className="bg-stone-900 text-stone-400 text-[10px] rounded px-2 py-1 flex-1">
                        {members.map(m => <option key={m.id} value={m.id}>{m.name.split(' ')[0]}</option>)}
                     </select>
                     <select value={draft.category} onChange={(e) => updateDraft(draft.tempId, { category: e.target.value })} className="bg-stone-900 text-stone-400 text-[10px] rounded px-2 py-1 flex-1">
                        {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                     </select>
                  </div>
                  {draft.error && <p className="text-[9px] text-red-500 font-bold">{draft.error}</p>}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 bg-[#1E1E1E] border-t border-stone-800 safe-area-bottom">
        <Button fullWidth onClick={() => setShowSourceMenu(true)} variant="outline" className="py-4">
          <Plus className="mr-2" /> Adicionar Mais
        </Button>
      </div>

      {showSourceMenu && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60" onClick={() => setShowSourceMenu(false)}>
              <div className="bg-[#1E1E1E] w-full max-w-md rounded-t-2xl p-6 space-y-3 animate-in slide-in-from-bottom" onClick={e => e.stopPropagation()}>
                  <h3 className="text-white font-bold text-lg mb-4">Selecione a fonte</h3>
                  <button onClick={() => cameraInputRef.current?.click()} className="w-full flex items-center gap-4 p-4 bg-[#2C2C2C] rounded-xl text-white font-bold"><Camera /> Câmera</button>
                  <button onClick={() => galleryInputRef.current?.click()} className="w-full flex items-center gap-4 p-4 bg-[#2C2C2C] rounded-xl text-white font-bold"><ImageIcon /> Galeria</button>
                  <button onClick={() => setShowSourceMenu(false)} className="w-full py-3 text-stone-500">Cancelar</button>
              </div>
          </div>
      )}
    </div>
  );
};