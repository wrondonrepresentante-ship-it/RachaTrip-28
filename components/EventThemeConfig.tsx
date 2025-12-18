
import React from 'react';
import { Sparkles, Globe, CarFront, Plane, Gem, Hammer, Anchor, Flame, Snowflake, PartyPopper, Calendar } from 'lucide-react';

// --- 1. DEFINIÇÕES VISUAIS (Ícones e Cores) ---
export const EVENT_THEMES: Record<string, { label: string, icon: React.ElementType, color: string, bg: string, border: string, gradient: string, hex: string }> = {
  TRIP: { 
    label: 'Viagem', 
    icon: Globe, // Updated to Globe
    color: 'text-sky-400', 
    bg: 'bg-sky-900/10', 
    border: 'border-sky-800/50', 
    gradient: 'from-sky-500 to-cyan-500',
    hex: '#29B6F6' // Azul Claro
  },
  VEHICLE: { 
    label: 'Veículo', 
    icon: CarFront, 
    color: 'text-red-600', 
    bg: 'bg-red-900/10', 
    border: 'border-red-800/50', 
    gradient: 'from-red-600 to-red-800',
    hex: '#D50000' // Vermelho Sport
  },
  PLANE: { 
    label: 'Avião', 
    icon: Plane, 
    color: 'text-slate-400', 
    bg: 'bg-slate-900/10', 
    border: 'border-slate-800/50', 
    gradient: 'from-slate-500 to-slate-700',
    hex: '#90A4AE' // Cinza Azulado Metal
  },
  COLLECTION: { 
    label: 'Coleção', 
    icon: Gem, 
    color: 'text-purple-500', 
    bg: 'bg-purple-900/10', 
    border: 'border-purple-800/50', 
    gradient: 'from-purple-600 to-fuchsia-600',
    hex: '#9C27B0' // Roxo Ametista
  },
  RENOVATION: { 
    label: 'Reforma', 
    icon: Hammer, 
    color: 'text-orange-500', // Laranja
    bg: 'bg-orange-900/10', 
    border: 'border-orange-800/50', 
    gradient: 'from-orange-600 to-amber-600',
    hex: '#FF6D00'
  },
  BOAT: { 
    label: 'Barco/Bem', 
    icon: Anchor, 
    color: 'text-cyan-400', // Ciano
    bg: 'bg-cyan-900/10', 
    border: 'border-cyan-800/50', 
    gradient: 'from-cyan-600 to-teal-500',
    hex: '#00BCD4'
  },
  BBQ: { 
    label: 'Churrasco', 
    icon: Flame, 
    color: 'text-orange-400', 
    bg: 'bg-orange-900/10', 
    border: 'border-orange-800/50', 
    gradient: 'from-orange-600 to-red-500',
    hex: '#D84315'
  },
  XMAS: { 
    label: 'Natal', 
    icon: Snowflake, 
    color: 'text-red-400', 
    bg: 'bg-red-900/10', 
    border: 'border-red-800/50', 
    gradient: 'from-red-600 to-rose-500',
    hex: '#2E7D32'
  },
  NYE: { 
    label: 'Réveillon', 
    icon: PartyPopper, 
    color: 'text-yellow-400', 
    bg: 'bg-yellow-900/10', 
    border: 'border-yellow-800/50', 
    gradient: 'from-yellow-500 to-amber-500',
    hex: '#FFD700'
  },
  OTHER: { 
    label: 'Outro', 
    icon: Calendar, 
    color: 'text-teal-400', 
    bg: 'bg-teal-900/10', 
    border: 'border-teal-800/50', 
    gradient: 'from-teal-600 to-emerald-500',
    hex: '#455A64'
  }
};

// --- 2. CONFIGURAÇÃO DE SUGESTÕES (ITENS) ---
export const THEME_CONFIG: Record<string, { hex: string, items: string[] }> = {
  'TRIP': {
    hex: EVENT_THEMES.TRIP.hex,
    items: ['Hospedagem', 'Passagem', 'Uber', 'Passeios']
  },
  'VEHICLE': {
    hex: EVENT_THEMES.VEHICLE.hex,
    items: ['Combustível', 'IPVA', 'Seguro', 'Blindagem', 'Pneus', 'Revisão']
  },
  'PLANE': {
    hex: EVENT_THEMES.PLANE.hex,
    items: ['Hangaragem', 'Combustível', 'Piloto', 'Taxas ANAC', 'Manutenção']
  },
  'COLLECTION': {
    hex: EVENT_THEMES.COLLECTION.hex,
    items: ['Nova Aquisição', 'Frete', 'Restauro', 'Leilão', 'Seguro']
  },
  'RENOVATION': {
    hex: EVENT_THEMES.RENOVATION.hex,
    items: ['Material', 'Mão de Obra', 'Piso', 'Tinta']
  },
  'BOAT': {
    hex: EVENT_THEMES.BOAT.hex,
    items: ['Combustível', 'Marina', 'Marinheiro', 'Manutenção', 'Lanche/Bebida']
  },
  'BBQ': {
    hex: EVENT_THEMES.BBQ.hex,
    items: ['Carnes', 'Bebidas', 'Carvão/Gelo', 'Descartáveis', 'Acompanhamentos']
  },
  'XMAS': {
    hex: EVENT_THEMES.XMAS.hex,
    items: ['Peru/Chester', 'Bebidas', 'Decoração', 'Presentes', 'Sobremesas']
  },
  'NYE': {
    hex: EVENT_THEMES.NYE.hex,
    items: ['Champanhe', 'Lentilha', 'Uvas', 'Fogos', 'Ceia']
  },
  'OTHER': {
    hex: EVENT_THEMES.OTHER.hex,
    items: ['Aluguel', 'Comida', 'Transporte', 'Lazer', 'Contas']
  }
};

interface ThemeSuggestionsPreviewProps {
  type: string;
}

export const ThemeSuggestionsPreview: React.FC<ThemeSuggestionsPreviewProps> = ({ type }) => {
  const config = THEME_CONFIG[type] || THEME_CONFIG['OTHER'];
  let label = 'Categorias Sugeridas';
  
  return (
    <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-1 mb-2">
        <Sparkles size={12} style={{ color: config.hex }} />
        <p className="text-[10px] uppercase font-bold text-stone-500">
          {label}
        </p>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {config.items.map(item => (
          <span 
            key={item}
            style={{ 
              backgroundColor: `${config.hex}15`, 
              borderColor: `${config.hex}40`, 
              color: config.hex
            }}
            className="px-2 py-1 rounded-md text-[10px] font-bold border"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};
