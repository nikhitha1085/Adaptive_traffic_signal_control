import React, { useState } from 'react';
import { X, Siren, ShieldAlert, Flame, Car, Check } from 'lucide-react';
import { Direction, EmergencyVehicleSubtype } from '../types/traffic.js';
import { api } from '../services/api.js';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose }) => {
  const [subtype, setSubtype] = useState<EmergencyVehicleSubtype>('AMBULANCE');
  const [direction, setDirection] = useState<Direction>('NORTH');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dispatchedSuccess, setDispatchedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDispatch = async () => {
    setIsSubmitting(true);
    try {
      await api.dispatchEmergency(subtype, direction);
      setDispatchedSuccess(true);
      setTimeout(() => {
        setDispatchedSuccess(false);
        setIsSubmitting(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-rose-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500" />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <Siren className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Emergency Vehicle Priority Dispatch</h3>
              <p className="text-xs text-rose-300/80 font-mono">Immediate V2I Preemption Request</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Subtype selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Select Vehicle Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'AMBULANCE', label: 'Ambulance', icon: ShieldAlert },
                { id: 'FIRE_TRUCK', label: 'Fire Truck', icon: Flame },
                { id: 'POLICE', label: 'Police', icon: Car },
              ].map(opt => {
                const Icon = opt.icon;
                const isSelected = subtype === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSubtype(opt.id as EmergencyVehicleSubtype)}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-rose-500/20 border-rose-500 text-white shadow-md shadow-rose-500/10'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-rose-400' : 'text-slate-500'}`} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Approaching Direction selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Approaching Direction
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['NORTH', 'SOUTH', 'EAST', 'WEST'] as Direction[]).map(dir => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDirection(dir)}
                  className={`py-2 px-3 rounded-lg border text-xs font-mono font-semibold transition-all ${
                    direction === dir
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>
          </div>

          {/* Preemption Explanation box */}
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1">
            <div className="flex items-center gap-1.5 text-rose-400 font-semibold text-[11px] font-mono">
              <Siren className="w-3.5 h-3.5" />
              <span>Safety Preemption Protocol</span>
            </div>
            <p className="text-[11px] text-slate-400">
              When dispatched, the AI optimizer immediately overrides regular phase splits. It completes a safe 3s yellow clearance and grants green phase to the <strong className="text-white">{direction}</strong> corridor while alerting connected autonomous vehicles to yield.
            </p>
          </div>

          {/* Action button */}
          <button
            onClick={handleDispatch}
            disabled={isSubmitting || dispatchedSuccess}
            className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              dispatchedSuccess
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white shadow-lg shadow-rose-600/20'
            }`}
          >
            {dispatchedSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>Priority Granted!</span>
              </>
            ) : isSubmitting ? (
              <span>Broadcasting Preemption...</span>
            ) : (
              <>
                <Siren className="w-4 h-4 animate-pulse" />
                <span>Dispatch {subtype} from {direction}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
