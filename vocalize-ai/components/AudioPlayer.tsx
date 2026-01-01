
import React, { useRef, useState } from 'react';

interface AudioPlayerProps {
  url: string;
  text: string;
  onDelete?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ url, text, onDelete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
    }
  };

  return (
    <div className="group relative bg-slate-800/40 border border-slate-700 rounded-2xl p-4 transition-all hover:bg-slate-800/60">
      <div className="flex items-center gap-4">
        <button
          onClick={togglePlay}
          className="w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-colors"
        >
          <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
        </button>
        
        <div className="flex-1 min-w-0">
          <p className="text-slate-200 font-medium truncate mb-1">
            {text || "Voice Generation"}
          </p>
          <audio
            ref={audioRef}
            src={url}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />
          <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
             {isPlaying && (
               <div className="h-full bg-blue-500 animate-[progress_3s_linear_infinite]" style={{ width: '40%' }}></div>
             )}
          </div>
        </div>

        <div className="flex gap-2">
           <a
            href={url}
            download="generation.wav"
            className="p-2 text-slate-400 hover:text-white transition-colors"
            title="Download WAV"
          >
            <i className="fas fa-download"></i>
          </a>
          {onDelete && (
            <button
              onClick={onDelete}
              className="p-2 text-slate-400 hover:text-red-400 transition-colors"
              title="Delete"
            >
              <i className="fas fa-trash"></i>
            </button>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
      `}</style>
    </div>
  );
};

export default AudioPlayer;
