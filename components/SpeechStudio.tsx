
import React, { useState, useRef } from 'react';
import { Play, Loader2, Volume2, Mic, Headphones, Waves, AudioWaveform } from 'lucide-react';
import { gemini } from '../services/geminiService';

const VOICES = [
  { id: 'Zephyr', label: '𝕰𝚏𝚛𝚘𝚗.𝚂𝚘𝚏𝚝', desc: 'Voz Fluida e Calma', icon: Headphones },
  { id: 'Kore', label: '𝕰𝚏𝚛𝚘𝚗.𝚁𝚘𝚋𝚘𝚝', desc: 'Síntese Metálica Clássica', icon: Mic },
  { id: 'Charon', label: '𝕰𝚏𝚛𝚘𝚗.𝙳𝚎𝚎𝚙', desc: 'Narrativa Profunda', icon: Volume2 },
  { id: 'Puck', label: '𝕰𝚏𝚛𝚘𝚗.𝚅𝚒𝚟𝚒𝚍', desc: 'Expressão Dinâmica', icon: Play }
];

const SpeechStudio: React.FC = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [isGenerating, setIsGenerating] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const handlePlay = async () => {
    if (!text.trim() || isGenerating) return;
    setIsGenerating(true);

    try {
      const base64 = await gemini.generateSpeech(text, selectedVoice);
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 24000,
        });
      }
      
      const ctx = audioContextRef.current;
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

      const dataInt16 = new Int16Array(bytes.buffer);
      const frameCount = dataInt16.length;
      const buffer = ctx.createBuffer(1, frameCount, 24000);
      const channelData = buffer.getChannelData(0);
      
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i] / 32768.0;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
      
    } catch (e) {
      alert("Erro na modulação neural.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white p-10 md:p-12 rounded-[2.5rem] border border-gray-100 premium-shadow space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-blue-600 mb-2">
            <Waves size={16} className="animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Acoustic Processing Lab</span>
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Estúdio de Voz</h2>
          <p className="text-sm text-gray-500 font-medium">Síntese de voz com amostragem nativa de 24kHz.</p>
        </div>
        <div className="flex items-center space-x-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
           <div className="flex flex-col text-right">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Protocolo</span>
              <span className="text-xs font-bold text-gray-900">PCM Linear / 24bit</span>
           </div>
           <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
              <AudioWaveform size={20} />
           </div>
        </div>
      </header>

      <div className="space-y-4">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-2">Núcleos de Voz Disponíveis</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VOICES.map(v => (
            <button
              key={v.id}
              onClick={() => setSelectedVoice(v.id)}
              className={`flex flex-col items-center p-6 rounded-3xl border text-center transition-all duration-300 ${
                selectedVoice === v.id 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-600/20 scale-[1.02]' 
                  : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className={`p-3 rounded-2xl mb-4 transition-colors ${selectedVoice === v.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-400'}`}>
                <v.icon size={24} />
              </div>
              <span className="text-sm font-black mb-1">{v.label}</span>
              <span className={`text-[10px] font-medium leading-tight ${selectedVoice === v.id ? 'text-blue-100' : 'text-gray-400'}`}>
                {v.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-2">Roteiro para Conversão</label>
        <div className="relative group">
          <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escreva sua mensagem aqui para síntese premium..."
            className="w-full h-44 p-8 bg-gray-50 border border-gray-100 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-blue-500/5 text-lg font-medium resize-none transition-all placeholder-gray-300"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button
          onClick={handlePlay}
          disabled={isGenerating || !text.trim()}
          className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center space-x-3 hover:bg-blue-700 disabled:opacity-20 transition-all shadow-xl shadow-blue-600/20 active:scale-95"
        >
          {isGenerating ? <Loader2 size={20} className="animate-spin" /> : <Play size={20} fill="currentColor" />}
          <span>Sintetizar em Alta Fidelidade</span>
        </button>
      </div>
    </div>
  );
};

export default SpeechStudio;
