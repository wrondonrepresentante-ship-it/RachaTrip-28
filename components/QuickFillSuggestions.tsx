import React from 'react';
import { THEME_CONFIG } from './EventThemeConfig';

interface QuickFillSuggestionsProps {
  eventType: string;
  color: string;
  onSelect: (text: string) => void;
}

export const QuickFillSuggestions: React.FC<QuickFillSuggestionsProps> = ({ eventType, color, onSelect }) => {
  // Busca a configuração do tema ou usa fallback
  const config = THEME_CONFIG[eventType] || THEME_CONFIG['OTHER'];
  const items = config.items || [];

  if (items.length === 0) return null;

  return (
    <div className="w-full overflow-x-auto no-scrollbar pb-2 mt-3">
      <div className="flex gap-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onSelect(item)}
            style={{
              backgroundColor: `${color}20`, // ~12% de opacidade
              borderColor: `${color}60`,    // ~40% de opacidade
              color: color
            }}
            className="flex-shrink-0 px-3 py-1.5 rounded-full border text-[11px] font-bold transition-transform active:scale-95 whitespace-nowrap hover:brightness-125"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};
