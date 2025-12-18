import React, { useState } from 'react';
import { CheckCircle2, Smartphone, Mail, Hash, QrCode, Camera, Pencil, User } from 'lucide-react';

// --- HELPER DE MÁSCARAS ---
const masks = {
  cpf: (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  },
  phone: (value: string) => {
    let val = value.replace(/\D/g, '');
    if (val.length > 11) val = val.substring(0, 11);
    if (val.length > 7) {
      return `(${val.substring(0, 2)}) ${val.substring(2, 7)}-${val.substring(7)}`;
    } else if (val.length > 2) {
      return `(${val.substring(0, 2)}) ${val.substring(2)}`;
    }
    return val;
  },
  date: (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\d{4})\d+?$/, '$1');
  }
};

// --- 1. SmartPixInput (Com Auto-Fill Inteligente) ---
interface SmartPixInputProps {
  value: string;
  onChange: (val: string) => void;
  phoneSource?: string; // Novo parâmetro para automação
}

export const SmartPixInput: React.FC<SmartPixInputProps> = ({ value, onChange, phoneSource }) => {
  const [type, setType] = useState<'CPF' | 'CELULAR' | 'EMAIL' | 'ALEATORIA'>('CPF');

  const handleTypeChange = (newType: typeof type) => {
    setType(newType);
    
    // Lógica de Automação: Copiar Celular
    if (newType === 'CELULAR' && phoneSource && phoneSource.length > 10) {
        // Remove formatação ( ) - e espaços
        const cleanPhone = phoneSource.replace(/\D/g, '');
        // Aplica a máscara de telefone novamente para consistência visual ou mantém limpo dependendo do banco (aqui mantendo formatado visualmente)
        onChange(masks.phone(cleanPhone));
        // Feedback visual sutil (opcional, pode ser via toast no pai, mas aqui focamos na ação)
    } else {
        onChange(''); // Limpa o campo se não for automação
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    let formatted = raw;

    if (type === 'CPF') formatted = masks.cpf(raw);
    if (type === 'CELULAR') formatted = masks.phone(raw);

    onChange(formatted);
  };

  const getIcon = () => {
    switch(type) {
      case 'CELULAR': return <Smartphone size={20} />;
      case 'EMAIL': return <Mail size={20} />;
      case 'ALEATORIA': return <Hash size={20} />;
      default: return <QrCode size={20} />;
    }
  };

  return (
    <div className="space-y-3">
      {/* Chips Row */}
      <div className="flex gap-2 p-1 bg-[#2A2A2A] rounded-xl w-fit">
        {(['CPF', 'CELULAR', 'EMAIL', 'ALEATORIA'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleTypeChange(t)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
              type === t
                ? 'bg-orange-600 text-white shadow-md'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Input Field - Reutilizando o novo estilo ModernInput */}
      <div className="relative group">
         {/* Label Externo Fake para manter consistência visual com os outros inputs */}
         <label className="block text-xs font-bold text-stone-500 uppercase mb-1.5 ml-1">
            Chave Pix ({type})
         </label>
         
         <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 group-focus-within:text-orange-500 transition-colors pointer-events-none">
              {getIcon()}
            </div>
            <input
              type={type === 'EMAIL' || type === 'ALEATORIA' ? 'text' : 'tel'}
              value={value}
              onChange={handleChange}
              placeholder={type === 'CELULAR' && phoneSource ? 'Número copiado automaticamente' : `Sua chave ${type.toLowerCase()}`}
              className="w-full bg-[#2C2C2C] border border-transparent focus:border-orange-500/50 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-stone-600 outline-none transition-all font-medium"
            />
         </div>
         {type === 'CELULAR' && phoneSource && !value && (
             <p className="text-[10px] text-orange-400/80 mt-1 ml-1">
                 *Selecione "CELULAR" novamente para copiar seu número acima.
             </p>
         )}
      </div>
    </div>
  );
};

// --- 2. ValidatedPhoneInput (Label Externo) ---
interface ValidatedPhoneInputProps {
  value: string;
  onChange: (val: string) => void;
}

export const ValidatedPhoneInput: React.FC<ValidatedPhoneInputProps> = ({ value, onChange }) => {
  const isValid = value.length >= 14; // (XX) XXXXX-XXXX

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(masks.phone(e.target.value));
  };

  return (
    <div className="group">
      <label className="block text-xs font-bold text-stone-500 uppercase mb-1.5 ml-1">
        Celular / WhatsApp
      </label>
      
      <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 group-focus-within:text-orange-500 transition-colors pointer-events-none">
            <Smartphone size={20} />
          </div>
          
          <input
            type="tel"
            value={value}
            onChange={handleChange}
            placeholder="(00) 00000-0000"
            maxLength={15}
            className="w-full bg-[#2C2C2C] border border-transparent focus:border-orange-500/50 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-stone-600 outline-none transition-all font-medium"
          />

          {/* Feedback Visual */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 transition-all transform duration-300">
            {isValid ? (
              <CheckCircle2 className="text-[#00C853] animate-in zoom-in spin-in-90" size={20} />
            ) : (
              <div className="w-2 h-2 rounded-full bg-stone-700" />
            )}
          </div>
      </div>
    </div>
  );
};

// --- 3. SocialLoginButtons ---
export const SocialLoginButtons: React.FC = () => {
  return (
    <div className="flex gap-4">
      {/* Botão Google (Branco) */}
      <button 
        type="button" 
        className="flex-1 h-[50px] bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-stone-200 transition-colors"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
          <g transform="matrix(1, 0, 0, 1, 0, 0)">
            <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
            <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
            <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"/>
            <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </g>
        </svg>
        Google
      </button>

      {/* Botão Apple (Dark/Preto) */}
      <button 
        type="button" 
        className="flex-1 h-[50px] bg-[#1E1E1E] border border-stone-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-stone-800 transition-colors"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="white" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.05 20.28c-.98.95-2.05.88-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74s2.57-.99 4.31-.74c.58.03 2.2.21 3.24 1.73-2.78 1.67-2.31 5.95.44 7.15-.6 1.74-1.44 3.44-3.07 4.09zm-2.92-16.7c-1.3-.06-2.52 1.34-2.27 2.92 1.16.09 2.65-1.32 2.27-2.92z"/>
        </svg>
        Apple
      </button>
    </div>
  );
};

// --- 4. ProAvatarUpload (Modern Badge Style) ---
interface ProAvatarUploadProps {
  image?: string;
  onTap: () => void;
  name?: string;
}

export const ProAvatarUpload: React.FC<ProAvatarUploadProps> = ({ image, onTap, name }) => {
  return (
    <div className="flex flex-col items-center justify-center mb-8">
      <div 
        onClick={onTap}
        className="relative cursor-pointer group"
      >
        {/* 1. Gradiente Ring */}
        <div className="w-32 h-32 rounded-full p-[3px] bg-gradient-to-tr from-orange-600 via-orange-400 to-yellow-300 shadow-xl shadow-orange-900/20 transition-transform group-hover:scale-105">
            {/* 2. Inner Black Border + Image Area */}
            <div className="w-full h-full rounded-full bg-[#121212] border-4 border-[#121212] overflow-hidden flex items-center justify-center relative">
                {image ? (
                    <img src={image} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-[#2C2C2C] flex items-center justify-center text-stone-600">
                        <User size={48} fill="currentColor" />
                    </div>
                )}
            </div>
        </div>

        {/* 3. Floating Edit Badge */}
        <div className="absolute bottom-1 right-1 bg-white text-orange-600 p-2 rounded-full shadow-lg border-2 border-[#121212] group-hover:bg-orange-50 transition-colors">
            {image ? <Pencil size={16} /> : <Camera size={16} />}
        </div>
      </div>
      
      {/* 4. Helper Text */}
      <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider mt-3">
          Toque para alterar foto
      </span>
    </div>
  );
};

// --- 5. ModernInput (Label Externo - FIX Glitch) ---
interface ModernInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: React.ElementType;
}

export const ModernInput: React.FC<ModernInputProps> = ({ label, icon: Icon, value, onChange, ...props }) => {
  return (
    <div className="group">
      {/* Label Fora e Acima */}
      <label className="block text-xs font-bold text-stone-500 uppercase mb-1.5 ml-1 transition-colors group-focus-within:text-orange-500">
        {label}
      </label>
      
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 group-focus-within:text-orange-500 transition-colors pointer-events-none z-10">
          <Icon size={20} />
        </div>
        
        <input
          {...props}
          value={value}
          onChange={onChange}
          className="block w-full bg-[#2C2C2C] border border-transparent rounded-xl py-3.5 pl-12 pr-4 text-white text-base focus:border-orange-500/50 focus:outline-none transition-all placeholder-stone-600 font-medium"
        />
      </div>
    </div>
  );
};
