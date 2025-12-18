
import React from 'react';
import { EVENT_THEMES } from './EventThemeConfig';

interface EventTypeGridProps {
  selectedType: string;
  onSelect: (type: any) => void;
}

// Ordem de exibição dos cards
const DISPLAY_ORDER = [
  'TRIP', 'VEHICLE', 'PLANE', 
  'COLLECTION', 'RENOVATION', 'BOAT', 
  'BBQ', 'XMAS', 'OTHER'
];

export const EventTypeGrid: React.FC<EventTypeGridProps> = ({ selectedType, onSelect }) => {
  return (
    <div className="grid grid-cols-3 gap-3">
      {DISPLAY_ORDER.map((key) => {
        // @ts-ignore
        const theme = EVENT_THEMES[key] || EVENT_THEMES['OTHER'];
        const isSelected = selectedType === key;

        return (
          <button
            key={key}
            onClick={() => onSelect(key)}
            className={`
              relative flex flex-col items-center justify-center aspect-square rounded-2xl transition-all duration-200
              ${isSelected ? 'border-2 scale-100' : 'border border-transparent bg-[#1E1E1E] hover:bg-[#252525] scale-95 opacity-80 hover:opacity-100'}
            `}
            style={{
              borderColor: isSelected ? theme.hex : 'transparent',
              backgroundColor: isSelected ? `${theme.hex}26` : undefined, // 15% opacity hex (26)
              boxShadow: isSelected ? `0 0 15px ${theme.hex}20` : 'none'
            }}
          >
            {/* Ícone com escala animada */}
            <div className={`transition-transform duration-200 ${isSelected ? 'scale-110' : 'scale-100'}`}>
              <theme.icon 
                size={28} 
                style={{ color: isSelected ? theme.hex : '#78716C' }} // stone-500 se inativo
                strokeWidth={isSelected ? 2.5 : 2}
              />
            </div>
            
            {/* Label */}
            <span 
              className={`text-[10px] font-bold mt-2 uppercase transition-colors duration-200`}
              style={{ color: isSelected ? 'white' : '#57534E' }}
            >
              {theme.label}
            </span>

            {/* Checkmark circular sutil se selecionado */}
            {isSelected && (
              <div 
                className="absolute top-2 right-2 w-2 h-2 rounded-full"
                style={{ backgroundColor: theme.hex }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
