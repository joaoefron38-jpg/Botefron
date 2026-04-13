
import React, { useState, useRef, useCallback } from 'react';
import { Mic, MicOff, Waves, Volume2, Info, Loader2, Zap, Activity, ShieldCheck, Download, Save } from 'lucide-react';
import { gemini } from '../services/geminiService';

const VoiceLive: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const mixedDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    setRecordedBlob(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      // Setup mixed destination for recording
      const mixedDest = outputCtx.createMediaStreamDestination();
      mixedDestinationRef.current = mixedDest;

      // Connect user input to the mixed destination (via a proxy to the output context)
      const userSource = outputCtx.createMediaStreamSource(stream);
      userSource.connect(mixedDest);

      // Setup MediaRecorder
      const recorder = new MediaRecorder(mixedDest.stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const fullBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(fullBlob);
      };

      const sessionPromise = gemini.getLiveConnection({
        onopen: () => {
          setIsActive(true);
          setIsConnecting(false);
          recorder.start();

          const source = inputCtx.createMediaStreamSource(stream);
          const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBlob = createBlob(inputData);
            sessionPromise.then((session: any) => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputCtx.destination);
        },
        onmessage: async (message: any) => {
          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
            const source = outputCtx.createBufferSource();
            source.buffer = audioBuffer;
            
            // Connect to real speakers
            source.connect(outputCtx.destination);
            // Also connect to recording destination
            if (mixedDestinationRef.current) {
              source.connect(mixedDestinationRef.current);
            }

            source.addEventListener('ended', () => sourcesRef.current.delete(source));
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
          }
          
          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onerror: (e: any) => console.error("Session Error", e),
        onclose: () => stopSession(),
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
      alert("Acesso ao microfone é necessário para o Voice Live.");
    }
  };

  const stopSession = useCallback(() => {
    setIsActive(false);
    setIsConnecting(false);
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    if (sessionRef.current) {
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) audioContextRef.current.close();
    if (outputAudioContextRef.current) outputAudioContextRef.current.close();
  }, []);

  const exportRecording = () => {
    if (!recordedBlob) return;
    const url = URL.createObjectURL(recordedBlob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `efRon-IA-session-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full space-y-8 items-center justify-center p-4">
      {/* Header de Marca */}
      <div className="text-center space-y-2 mb-4">
        <div className="flex items-center justify-center space-x-2 text-blue-600 mb-2">
          <Zap size={14} fill="currentColor" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em]">Neural Stream v2.5</span>
        </div>
        <h1 className="text-5xl font-black tracking-tighter text-gray-900">
          efRon<span className="text-blue-600">.IA</span>
        </h1>
        <p className="text-sm font-medium text-gray-400 max-w-sm mx-auto">
          Conexão bilateral de baixa latência com o núcleo de inteligência nativo.
        </p>
      </div>

      <div className="relative group">
        {/* Glow de Fundo Dinâmico */}
        <div className={`absolute inset-0 rounded-full blur-[80px] transition-all duration-1000 ${
          isActive 
            ? 'bg-blue-600/40 scale-125' 
            : isConnecting 
              ? 'bg-amber-500/20 scale-110' 
              : 'bg-gray-200/20 scale-100'
        }`}></div>
        
        {/* Core Container */}
        <div className="relative bg-white/40 backdrop-blur-2xl rounded-[4rem] p-12 md:p-20 flex flex-col items-center space-y-12 border border-white/60 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)]">
          
          {/* Neural Orb Visualization */}
          <div className="relative">
            {/* Recording Indicator */}
            {isActive && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center space-x-2 bg-red-50 text-red-600 px-3 py-1 rounded-full border border-red-100 animate-pulse">
                <div className="w-2 h-2 rounded-full bg-red-600"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">REC</span>
              </div>
            )}

            {/* Outer Ring */}
            <div className={`absolute -inset-8 rounded-full border-2 border-dashed transition-all duration-1000 ${
              isActive ? 'border-blue-400/30 animate-[spin_10s_linear_infinite]' : 'border-gray-200 opacity-50'
            }`}></div>

            <div className={`w-48 h-48 md:w-64 md:h-64 rounded-full flex items-center justify-center transition-all duration-700 relative overflow-hidden ${
              isActive 
                ? 'bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-700 shadow-[0_0_80px_rgba(37,99,235,0.4),inset_0_0_40px_rgba(255,255,255,0.2)]' 
                : isConnecting 
                  ? 'bg-gray-900 shadow-xl'
                  : 'bg-white border-2 border-gray-100 shadow-inner'
            }`}>
              
              {isConnecting ? (
                <div className="flex flex-col items-center space-y-4">
                  <Loader2 className="w-12 h-12 text-blue-400 animate-spin" />
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest animate-pulse">Estabelecendo Link</span>
                </div>
              ) : isActive ? (
                <div className="flex items-end space-x-1.5 h-16">
                  {[...Array(8)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1.5 bg-white rounded-full transition-all duration-150"
                      style={{ 
                        height: `${30 + Math.random() * 70}%`, 
                        opacity: 0.5 + Math.random() * 0.5,
                        animation: `bounce ${0.4 + i * 0.1}s ease-in-out infinite alternate`
                      }}
                    ></div>
                  ))}
                </div>
              ) : (
                <Mic size={56} strokeWidth={1.5} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
              )}

              {/* Shine Effect */}
              <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>
            </div>
          </div>

          {/* Controls & Status */}
          <div className="flex flex-col items-center space-y-8 w-full">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={isActive ? stopSession : startSession}
                disabled={isConnecting}
                className={`group relative px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all duration-500 active:scale-95 flex items-center space-x-4 shadow-2xl ${
                  isActive 
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20' 
                    : 'bg-gray-900 hover:bg-black text-white'
                }`}
              >
                {isActive ? (
                  <>
                    <MicOff size={18} />
                    <span>Encerrar Sincronia</span>
                  </>
                ) : (
                  <>
                    <div className="relative">
                      <Mic size={18} />
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                    </div>
                    <span>Iniciar Sincronia</span>
                  </>
                )}
              </button>

              {recordedBlob && !isActive && (
                <button
                  onClick={exportRecording}
                  className="px-10 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center space-x-4 shadow-2xl animate-in slide-in-from-bottom-2"
                >
                  <Save size={18} />
                  <span>Exportar Sessão</span>
                </button>
              )}
            </div>

            {/* Tech Stats Bar */}
            <div className="flex items-center space-x-8 px-6 py-3 bg-gray-50/50 rounded-full border border-gray-100 shadow-sm">
              <div className="flex items-center space-x-2">
                <Activity size={12} className={isActive ? 'text-emerald-500' : 'text-gray-300'} />
                <span className="text-[9px] font-bold text-gray-500 uppercase">Live {isActive ? 'Active' : 'Idle'}</span>
              </div>
              <div className="w-px h-3 bg-gray-200"></div>
              <div className="flex items-center space-x-2">
                <Volume2 size={12} className={isActive ? 'text-blue-500' : 'text-gray-300'} />
                <span className="text-[9px] font-bold text-gray-500 uppercase">24kHz Out</span>
              </div>
              <div className="w-px h-3 bg-gray-200"></div>
              <div className="flex items-center space-x-2">
                <ShieldCheck size={12} className={isActive ? 'text-blue-500' : 'text-gray-300'} />
                <span className="text-[9px] font-bold text-gray-500 uppercase">Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-white p-5 rounded-3xl max-w-sm flex items-start space-x-4 border border-gray-100 shadow-sm">
        <div className="p-2 bg-blue-50 rounded-lg text-blue-500">
          <Info size={16} />
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-gray-900 uppercase tracking-tight">Dica de Utilização</p>
          <p className="text-[11px] text-gray-400 leading-relaxed font-medium">
            Toda sessão live é capturada em alta definição. Após encerrar, você pode exportar a conversa completa para revisão posterior.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          from { transform: scaleY(0.4); }
          to { transform: scaleY(1.2); }
        }
      `}</style>
    </div>
  );
};

export default VoiceLive;
