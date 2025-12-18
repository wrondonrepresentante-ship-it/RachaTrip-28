import React, { useState, useEffect } from 'react';
import { UserPlus, X, Clock, Search, Contact } from 'lucide-react';

interface ParticipantSelectorProps {
  onChanged: (names: string[]) => void;
  currentUser?: string;
}

export const ParticipantSelector: React.FC<ParticipantSelectorProps> = ({ onChanged, currentUser }) => {
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [recentFriends, setRecentFriends] = useState<string[]>([]);

  // Carregar histórico do LocalStorage (Equivalente ao SharedPreferences)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('recent_friends');
      if (stored) {
        setRecentFriends(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Erro ao carregar histórico", e);
    }
  }, []);

  const updateParent = (newList: string[]) => {
    setSelectedNames(newList);
    onChanged(newList);
  };

  const addParticipant = (name: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    if (selectedNames.includes(cleanName)) return;
    if (currentUser && cleanName.toLowerCase() === currentUser.toLowerCase()) return;

    const newList = [...selectedNames, cleanName];
    updateParent(newList);
    saveToRecent(cleanName);
    setInputValue('');
  };

  const removeParticipant = (name: string) => {
    const newList = selectedNames.filter(n => n !== name);
    updateParent(newList);
  };

  const saveToRecent = (name: string) => {
    // Lógica de Histórico Inteligente: Adiciona no topo, remove duplicatas, mantém max 10
    const newRecents = [name, ...recentFriends.filter(n => n !== name)].slice(0, 10);
    setRecentFriends(newRecents);
    localStorage.setItem('recent_friends', JSON.stringify(newRecents));
  };

  // Tenta usar a API nativa de contatos (Suportada em Chrome Android / iOS PWA)
  const handleNativeContacts = async () => {
    try {
      // @ts-ignore - Contact Picker API is experimental but supported in modern mobile browsers
      if ('contacts' in navigator && 'ContactsManager' in window) {
        const props = ['name'];
        const options = { multiple: true };
        // @ts-ignore
        const contacts = await navigator.contacts.select(props, options);
        
        if (contacts && contacts.length > 0) {
          contacts.forEach((c: any) => {
            if (c.name && c.name[0]) addParticipant(c.name[0]);
          });
        }
      } else {
        alert('Acesso à agenda não suportado neste navegador. Digite o nome manualmente.');
      }
    } catch (ex) {
      console.error(ex);
      // Fallback gracioso ou silêncio se usuário cancelar
    }
  };

  return (
    <div className="space-y-3 mt-4 pt-4 border-t border-stone-700/50">
      <div className="flex justify-between items-end">
        <label className="block text-xs font-bold text-stone-500 uppercase">Participantes</label>
        
        {/* Botão Buscar na Agenda */}
        <button 
          type="button"
          onClick={handleNativeContacts}
          className="text-[10px] flex items-center gap-1 text-orange-400 hover:text-orange-300 font-bold bg-orange-900/20 px-2 py-1 rounded-md transition-colors"
        >
          <Search size={12} /> Buscar na Agenda
        </button>
      </div>

      {/* Chips de Selecionados */}
      <div className="flex flex-wrap gap-2 min-h-[30px]">
        {selectedNames.length === 0 && (
          <span className="text-xs text-stone-600 italic py-1">Apenas você por enquanto...</span>
        )}
        {selectedNames.map(name => (
          <div key={name} className="flex items-center gap-1 bg-stone-700 text-white text-xs px-2 py-1 rounded-full border border-stone-600 animate-in fade-in zoom-in duration-200">
            <span>{name}</span>
            <button 
              type="button"
              onClick={() => removeParticipant(name)}
              className="p-0.5 hover:bg-stone-600 rounded-full text-stone-400 hover:text-red-400"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Input e Adicionar */}
      <div className="relative">
        <input 
          type="text" 
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addParticipant(inputValue);
            }
          }}
          className="w-full bg-[#2C2C2C] border border-stone-700 rounded-xl pl-10 pr-10 py-3 text-white focus:border-orange-500 outline-none text-sm placeholder-stone-600"
          placeholder="Digite o nome do amigo..."
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500">
          <UserPlus size={18} />
        </div>
        <button 
          type="button"
          onClick={() => addParticipant(inputValue)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-stone-700 hover:bg-orange-600 text-white rounded-lg transition-colors"
          disabled={!inputValue.trim()}
        >
          <PlusIcon size={16} />
        </button>
      </div>

      {/* Sugestões Recentes (Histórico) */}
      {recentFriends.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1 text-[10px] text-stone-500 font-bold uppercase">
            <Clock size={10} /> Sugestões Recentes
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {recentFriends
              .filter(name => !selectedNames.includes(name))
              .map(name => (
              <button
                key={name}
                type="button"
                onClick={() => addParticipant(name)}
                className="flex-shrink-0 bg-[#2C2C2C] border border-stone-700 hover:border-orange-500/50 hover:bg-stone-700 text-stone-300 text-xs px-3 py-1.5 rounded-lg transition-all"
              >
                + {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Icon local
const PlusIcon = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);
