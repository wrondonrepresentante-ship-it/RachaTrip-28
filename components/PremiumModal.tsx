import React from 'react';
import { X, Camera, PieChart, ArrowRightLeft, Zap } from 'lucide-react';
import { Button } from './Button';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#1E1E1E] border border-stone-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl scale-100 transform transition-all">
        <div className="bg-gradient-to-r from-orange-700 to-red-800 p-6 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white"
          >
            <X size={24} />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <Zap className="text-yellow-300" fill="currentColor" />
            <h2 className="text-2xl font-bold">RachaTrip Premium</h2>
          </div>
          <p className="text-orange-100">Desbloqueie todo o potencial da sua viagem.</p>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-orange-900/30 border border-orange-800 rounded-lg text-orange-400">
                <Camera size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-stone-100">Leitura de Notas com IA</h3>
                <p className="text-sm text-stone-400">Tire uma foto da notinha e a IA extrai os itens automaticamente.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-orange-900/30 border border-orange-800 rounded-lg text-orange-400">
                <PieChart size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-stone-100">Análises de Consumo</h3>
                <p className="text-sm text-stone-400">Saiba quem gastou mais e para onde foi o dinheiro com gráficos.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-orange-900/30 border border-orange-800 rounded-lg text-orange-400">
                <ArrowRightLeft size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-stone-100">Multi-Moedas</h3>
                <p className="text-sm text-stone-400">Para viagens internacionais com taxas em tempo real.</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-800">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-stone-400">Acesso Vitalício</span>
              <span className="text-xl font-bold text-stone-100">R$ 19,90<span className="text-sm font-normal text-stone-500">/único</span></span>
            </div>
            <Button fullWidth size="lg" onClick={onUpgrade}>
              Virar Viajante Pro
            </Button>
            <p className="text-center text-xs text-stone-500 mt-3">Satisfação garantida ou seu dinheiro de volta.</p>
          </div>
        </div>
      </div>
    </div>
  );
};