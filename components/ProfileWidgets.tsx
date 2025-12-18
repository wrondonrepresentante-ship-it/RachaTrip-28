import React, { useState } from 'react';
import { Camera, User, Smartphone, QrCode, Mail, Hash } from 'lucide-react';

// --- 1. ProfileAvatarHero ---
interface ProfileAvatarHeroProps {
  imageUrl?: string;
  name: string;
  onEdit: () => void;
}

export const ProfileAvatarHero: React.FC<ProfileAvatarHeroProps> = ({ imageUrl, name, onEdit }) => {
  const initials = name
    .trim()
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="flex justify-center mb-8">
      <div className="relative group cursor-pointer" onClick={onEdit}>
        {/* Avatar Circle - Radius 50 equivalent (w-28 h-28) */}
        <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-[#121212] shadow-2xl bg-[#2C2C2C] flex items-center justify-center transition-transform group-hover:scale-105">
          {imageUrl ? (
            <img src={imageUrl} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl font-bold text-orange-500">{initials || <User size={40} />}</span>
          )}
        </div>
        
        {/* Badge Camera */}
        <div className="absolute bottom-1 right-1 bg-orange-600 text-white p-2 rounded-full border-4 border-[#121212] shadow-lg hover:bg-orange-500 transition-colors">
           <Camera size={16} />
        </div>
      </div>
    </div>
  );
};

// --- 2. ModernInput ---
interface ModernInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: React.ElementType;
  isPhone?: boolean;
}

export const ModernInput: React.FC<ModernInputProps> = ({ label, icon: Icon, isPhone, value, onChange, ...props }) => {
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isPhone) {
      // Máscara (##) #####-####
      let val = e.target.value.replace(/\D/g, '');
      if (val.length > 11) val = val.substring(0, 11);
      
      if (val.length > 7) {
        val = `(${val.substring(0, 2)}) ${val.substring(2, 7)}-${val.substring(7)}`;
      } else if (val.length > 2) {
        val = `(${val.substring(0, 2)}) ${val.substring(2)}`;
      }
      
      e.target.value = val;
    }
    
    if (onChange) onChange(e);
  };

  return (
    <div className="relative group">
      {/* Icon Prefix */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 group-focus-within:text-orange-500 transition-colors pointer-events-none z-10">
        <Icon size={20} />
      </div>
      
      {/* Input Field */}
      <input
        {...props}
        value={value}
        onChange={handleChange}
        placeholder=" " // Required for peer-placeholder-shown to work
        className="block w-full bg-white/5 border border-transparent rounded-xl py-4 pl-12 pr-4 text-white text-base focus:border-orange-500/50 focus:bg-white/10 focus:outline-none transition-all peer"
      />
      
      {/* Floating Label */}
      <label className="absolute left-12 top-4 text-stone-500 text-[10px] uppercase font-bold transition-all 
        peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:text-stone-400 peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal
        peer-focus:top-2 peer-focus:-translate-y-1/2 peer-focus:text-[10px] peer-focus:text-orange-500 peer-focus:font-bold peer-focus:uppercase cursor-text"
      >
        {label}
      </label>
    </div>
  );
};

// --- 3. PixSelectorInput ---
interface PixSelectorInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const PixSelectorInput: React.FC<PixSelectorInputProps> = ({ value, onChange }) => {
  const [selectedType, setSelectedType] = useState<'CPF' | 'CELULAR' | 'EMAIL' | 'RANDOM'>('CPF');

  const chips = [
    { label: 'CPF', id: 'CPF' },
    { label: 'Celular', id: 'CELULAR' },
    { label: 'Email', id: 'EMAIL' },
    { label: 'Aleatória', id: 'RANDOM' },
  ];

  const getKeyboardType = () => {
    if (selectedType === 'EMAIL' || selectedType === 'RANDOM') return 'text';
    return 'tel'; // Numeric keyboard for CPF/Cel
  };

  return (
    <div className="space-y-4">
      {/* Chips Row */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {chips.map(chip => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setSelectedType(chip.id as any)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
              selectedType === chip.id
                ? 'bg-orange-600/20 border-orange-600 text-orange-500 shadow-lg shadow-orange-900/20'
                : 'bg-white/5 border-transparent text-stone-500 hover:bg-white/10 hover:text-stone-300'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>
      
      {/* Modern Input Adaptativo */}
      <ModernInput
        label={`Chave Pix (${chips.find(c => c.id === selectedType)?.label})`}
        icon={QrCode}
        value={value}
        onChange={onChange}
        type={getKeyboardType()}
        isPhone={selectedType === 'CELULAR'} // Reutiliza mascara se for celular
        maxLength={selectedType === 'CPF' ? 14 : undefined}
      />
    </div>
  );
};
