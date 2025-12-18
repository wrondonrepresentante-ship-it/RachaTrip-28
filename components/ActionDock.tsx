import React from 'react';
import { Banknote, Plus, Map as MapIcon, CopyPlus } from 'lucide-react';

interface ActionDockProps {
  onAdvance: () => void;
  onExpense: () => void;
  onMap: () => void;
  onBatch: () => void;
}

export const ActionDock: React.FC<ActionDockProps> = ({ onAdvance, onExpense, onMap, onBatch }) => {
  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-md flex justify-center pointer-events-none px-4">
      <div className="pointer-events-auto bg-[#1E1E1E] border border-stone-800 rounded-3xl shadow-2xl flex items-end justify-between px-6 py-3 w-full">
        
        {/* BOTÃO 1: ADIANTAR (Verde) */}
        <button 
          onClick={onAdvance} 
          className="flex flex-col items-center gap-1 group focus:outline-none w-14"
        >
          <div className="p-2 rounded-full bg-green-900/20 text-green-500 group-hover:bg-green-900/40 transition-colors border border-green-900/30">
            <Banknote size={20} />
          </div>
          <span className="text-[10px] font-medium text-stone-400 group-hover:text-green-400 transition-colors">
            Adiantar
          </span>
        </button>

        {/* BOTÃO 2: LOTE (Roxo/Indigo) - NOVO */}
        <button 
          onClick={onBatch} 
          className="flex flex-col items-center gap-1 group focus:outline-none w-14"
        >
          <div className="p-2 rounded-full bg-purple-900/20 text-purple-400 group-hover:bg-purple-900/40 transition-colors border border-purple-900/30">
            <CopyPlus size={20} />
          </div>
          <span className="text-[10px] font-medium text-stone-400 group-hover:text-purple-400 transition-colors">
            Lote
          </span>
        </button>

        {/* BOTÃO 3: DESPESA (CENTRO - DESTAQUE - Laranja) */}
        <button 
          onClick={onExpense} 
          className="flex flex-col items-center gap-1 -mt-8 focus:outline-none group w-16"
        >
          <div className="p-4 rounded-full bg-orange-600 text-white shadow-lg shadow-orange-900/50 border-4 border-[#121212] group-hover:scale-110 transition-transform group-active:scale-95">
            <Plus size={28} strokeWidth={3} />
          </div>
          <span className="text-[10px] font-bold text-orange-500 group-hover:text-orange-400 transition-colors">
            Despesa
          </span>
        </button>

        {/* BOTÃO 4: MAPA (Azul) */}
        <button 
          onClick={onMap} 
          className="flex flex-col items-center gap-1 group focus:outline-none w-14"
        >
          <div className="p-2 rounded-full bg-blue-900/20 text-blue-500 group-hover:bg-blue-900/40 transition-colors border border-blue-900/30">
            <MapIcon size={20} />
          </div>
          <span className="text-[10px] font-medium text-stone-400 group-hover:text-blue-400 transition-colors">
            Mapa
          </span>
        </button>

      </div>
    </div>
  );
};
