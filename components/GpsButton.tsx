import React, { useState, useEffect } from 'react';
import { MapPin, Loader2, Check, AlertCircle } from 'lucide-react';

interface GpsButtonProps {
  onLocationAcquired: (lat: number, lng: number) => void;
  initialValue?: { latitude: number; longitude: number };
  minimal?: boolean; // New prop for Icon-only mode
}

export const GpsButton: React.FC<GpsButtonProps> = ({ onLocationAcquired, initialValue, minimal = false }) => {
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');

  useEffect(() => {
    if (initialValue) {
      setStatus('SUCCESS');
    } else {
      setStatus('IDLE');
    }
  }, [initialValue]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocalização não suportada neste navegador.");
      return;
    }

    setStatus('LOADING');

    const fetchLocation = (enableHighAccuracy: boolean) => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setStatus('SUCCESS');
                onLocationAcquired(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                if (error.code === 3 && enableHighAccuracy) {
                    console.warn("High accuracy timed out, retrying with low accuracy...");
                    fetchLocation(false);
                    return;
                }

                console.error("Error getting location:", error.code, error.message);
                setStatus('ERROR');
                setTimeout(() => setStatus('IDLE'), 3000);
            },
            { 
                enableHighAccuracy: enableHighAccuracy, 
                timeout: 15000,
                maximumAge: 10000 
            }
        );
    };

    fetchLocation(true);
  };

  // --- MINIMAL MODE (Icon Only) ---
  if (minimal) {
      if (status === 'LOADING') return <Loader2 size={18} className="animate-spin text-orange-500" />;
      if (status === 'SUCCESS') return <button type="button" onClick={handleGetLocation} className="text-green-500 hover:text-green-400 transition-colors"><Check size={20} /></button>;
      if (status === 'ERROR') return <button type="button" onClick={handleGetLocation} className="text-red-500 hover:text-red-400 transition-colors"><AlertCircle size={20} /></button>;
      
      return (
        <button 
            type="button" 
            onClick={handleGetLocation} 
            className="text-stone-500 hover:text-orange-500 transition-colors"
            title="Adicionar Localização Atual"
        >
            <MapPin size={20} />
        </button>
      );
  }

  // --- DEFAULT MODE (Button with Text) ---
  if (status === 'SUCCESS') {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-2 bg-green-900/20 border border-green-800 rounded-lg text-green-400 text-xs font-bold animate-in zoom-in duration-200 cursor-default">
        <Check size={14} />
        <span>Local Salvo</span>
        <button 
            type="button" 
            onClick={(e) => { e.stopPropagation(); setStatus('IDLE'); }} 
            className="ml-1 text-green-600 hover:text-green-300"
            title="Refazer"
        >
            (Refazer)
        </button>
      </div>
    );
  }

  if (status === 'LOADING') {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-2 bg-stone-800 border border-stone-700 rounded-lg text-stone-400 text-xs font-medium cursor-wait">
        <Loader2 size={14} className="animate-spin text-orange-500" />
        <span>Buscando GPS...</span>
      </div>
    );
  }

  if (status === 'ERROR') {
    return (
      <button 
        type="button"
        onClick={handleGetLocation}
        className="inline-flex items-center gap-2 px-3 py-2 bg-red-900/20 border border-red-800 rounded-lg text-red-400 text-xs font-bold hover:bg-red-900/30 transition-colors"
      >
        <AlertCircle size={14} />
        <span>Erro. Tentar Novamente?</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleGetLocation}
      className="inline-flex items-center gap-2 px-3 py-2 bg-transparent border border-dashed border-stone-600 rounded-lg text-stone-400 text-xs font-bold hover:text-white hover:border-stone-400 hover:bg-stone-800 transition-all"
    >
      <MapPin size={14} />
      <span>Adicionar Local</span>
    </button>
  );
};