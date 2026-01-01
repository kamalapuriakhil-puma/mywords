
import React from 'react';
import { VoiceName } from '../types';

interface VoiceCardProps {
  name: VoiceName;
  selected: boolean;
  onSelect: (name: VoiceName) => void;
  description: string;
}

const VoiceCard: React.FC<VoiceCardProps> = ({ name, selected, onSelect, description }) => {
  return (
    <button
      onClick={() => onSelect(name)}
      className={`flex flex-col items-start p-4 rounded-xl border-2 transition-all duration-200 text-left ${
        selected 
          ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
          : 'bg-slate-800/50 border-slate-700 hover:border-slate-500 hover:bg-slate-800'
      }`}
    >
      <div className="flex items-center justify-between w-full mb-2">
        <span className="font-bold text-lg text-white">{name}</span>
        {selected && <i className="fas fa-check-circle text-blue-400"></i>}
      </div>
      <p className="text-sm text-slate-400 leading-tight">{description}</p>
    </button>
  );
};

export default VoiceCard;
