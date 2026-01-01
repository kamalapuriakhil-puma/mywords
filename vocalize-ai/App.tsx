
import React, { useState, useEffect, useCallback } from 'react';
import { VoiceName, SpeakerConfig, AudioSnippet } from './types';
import { generateSpeech, generateConversation } from './geminiService';
import { decodeBase64, decodeAudioData, audioBufferToWav } from './utils/audio';
import VoiceCard from './components/VoiceCard';
import AudioPlayer from './components/AudioPlayer';

const VOICE_OPTIONS: { name: VoiceName; desc: string }[] = [
  { name: 'Kore', desc: 'Warm, engaging male voice. Great for narrations.' },
  { name: 'Puck', desc: 'Higher pitch, energetic female voice. Friendly tone.' },
  { name: 'Charon', desc: 'Deep, resonant male voice with authoritative presence.' },
  { name: 'Fenrir', desc: 'Mature male voice, calm and informative.' },
  { name: 'Zephyr', desc: 'Light, ethereal male voice with a modern feel.' },
];

const App: React.FC = () => {
  const [text, setText] = useState('arey haule em chestunav ra . salli pedutundi ani lestaleva shathana aitaledu ani lestaleva');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Kore');
  const [isMultiSpeaker, setIsMultiSpeaker] = useState(false);
  const [speakers, setSpeakers] = useState<SpeakerConfig[]>([
    { id: '1', name: 'Joe', voice: 'Kore' },
    { id: '2', name: 'Jane', voice: 'Puck' }
  ]);
  const [history, setHistory] = useState<AudioSnippet[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = React.useRef<AudioContext | null>(null);

  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  const handleGenerate = async () => {
    if (!text.trim() || !audioContextRef.current) return;
    setIsGenerating(true);
    setError(null);

    try {
      let base64: string | undefined;
      
      if (isMultiSpeaker) {
        // Multi-speaker requires a conversation format
        const prompt = `TTS the following conversation:\n${text}`;
        base64 = await generateConversation(prompt, speakers);
      } else {
        base64 = await generateSpeech(text, selectedVoice);
      }

      if (base64) {
        const bytes = decodeBase64(base64);
        const buffer = await decodeAudioData(bytes, audioContextRef.current);
        const wavBlob = audioBufferToWav(buffer);
        const url = URL.createObjectURL(wavBlob);

        const newSnippet: AudioSnippet = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          text: text.length > 50 ? text.substring(0, 50) + '...' : text,
          audioUrl: url,
          isMultiSpeaker
        };

        setHistory(prev => [newSnippet, ...prev]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate speech. Please check your API configuration.");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteSnippet = (id: string) => {
    setHistory(prev => {
      const target = prev.find(s => s.id === id);
      if (target) URL.revokeObjectURL(target.audioUrl);
      return prev.filter(s => s.id !== id);
    });
  };

  const addSpeaker = () => {
    if (speakers.length < 2) {
      const newSpeaker: SpeakerConfig = {
        id: Date.now().toString(),
        name: `Speaker ${speakers.length + 1}`,
        voice: 'Zephyr'
      };
      setSpeakers([...speakers, newSpeaker]);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <i className="fas fa-wave-square text-white text-xl"></i>
            </div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              Vocalize AI
            </h1>
          </div>
          <div className="hidden md:flex gap-4">
             <span className="text-slate-400 text-sm flex items-center gap-2">
               <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
               Gemini 2.5 TTS Active
             </span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input and Config */}
        <div className="lg:col-span-8 space-y-8">
          {/* Main Input Area */}
          <section className="bg-slate-800/30 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Generate Speech</h2>
              <div className="flex items-center gap-3 bg-slate-900/50 p-1 rounded-full border border-slate-700">
                <button 
                  onClick={() => setIsMultiSpeaker(false)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${!isMultiSpeaker ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Single Voice
                </button>
                <button 
                  onClick={() => setIsMultiSpeaker(true)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${isMultiSpeaker ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Conversation
                </button>
              </div>
            </div>

            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={isMultiSpeaker ? "Joe: Hello!\nJane: Hi Joe, how are you?" : "Type something to convert to speech..."}
                className="w-full h-48 bg-slate-900/50 border-slate-700 border-2 rounded-2xl p-6 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all resize-none text-lg"
              />
              <div className="absolute bottom-4 right-4 text-xs text-slate-500">
                {text.length} characters
              </div>
            </div>

            {isMultiSpeaker && (
              <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="flex items-center justify-between">
                   <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Speakers (Max 2)</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {speakers.map((s, idx) => (
                    <div key={s.id} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                      <div className="flex gap-4 items-center">
                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-blue-400">
                           <i className="fas fa-user"></i>
                        </div>
                        <div className="flex-1">
                          <input 
                            value={s.name}
                            onChange={(e) => {
                              const news = [...speakers];
                              news[idx].name = e.target.value;
                              setSpeakers(news);
                            }}
                            className="bg-transparent border-none p-0 text-white font-medium focus:ring-0 w-full"
                          />
                          <select
                            value={s.voice}
                            onChange={(e) => {
                              const news = [...speakers];
                              news[idx].voice = e.target.value as VoiceName;
                              setSpeakers(news);
                            }}
                            className="bg-transparent border-none p-0 text-slate-400 text-xs focus:ring-0 outline-none mt-1"
                          >
                            {VOICE_OPTIONS.map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!isMultiSpeaker && (
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Select Voice</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {VOICE_OPTIONS.map((voice) => (
                    <VoiceCard
                      key={voice.name}
                      name={voice.name}
                      description={voice.desc}
                      selected={selectedVoice === voice.name}
                      onSelect={setSelectedVoice}
                    />
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 animate-bounce">
                <i className="fas fa-exclamation-circle"></i>
                <p className="text-sm">{error}</p>
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !text.trim()}
              className={`mt-10 w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
                isGenerating 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:shadow-[0_0_25px_rgba(59,130,246,0.4)] hover:-translate-y-1'
              }`}
            >
              {isGenerating ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Generating Audio...
                </>
              ) : (
                <>
                  <i className="fas fa-magic"></i>
                  Vocalize Now
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Column: History */}
        <div className="lg:col-span-4">
          <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Generation History</h2>
              <span className="text-slate-500 text-xs font-medium bg-slate-800 px-2 py-1 rounded">
                {history.length} Saved
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl">
                  <i className="fas fa-history text-4xl mb-3 opacity-20"></i>
                  <p className="text-sm">No generations yet</p>
                </div>
              ) : (
                history.map((snippet) => (
                  <AudioPlayer
                    key={snippet.id}
                    url={snippet.audioUrl}
                    text={snippet.text}
                    onDelete={() => deleteSnippet(snippet.id)}
                  />
                ))
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800">
               <div className="bg-blue-600/10 p-4 rounded-2xl border border-blue-500/20">
                 <h4 className="text-blue-400 text-xs font-bold uppercase mb-2">Pro Tip</h4>
                 <p className="text-slate-400 text-xs leading-relaxed">
                   Conversations work best when you label lines like <b>"Joe: Hello"</b>. Gemini automatically detects and switches voices!
                 </p>
               </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 w-full py-4 text-center text-slate-600 text-[10px] uppercase tracking-widest bg-slate-950/80 backdrop-blur-sm">
        Powered by Google Gemini 2.5 &bull; Real-time Neural Synthesis
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
};

export default App;
