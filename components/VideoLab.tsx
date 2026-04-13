
import React, { useState, useEffect } from 'react';
import { 
  Film, 
  Play, 
  Loader2, 
  Download, 
  Maximize2, 
  Video, 
  Clapperboard, 
  MonitorPlay, 
  Lock, 
  ExternalLink,
  AlertCircle,
  Key,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { gemini } from '../services/geminiService';

// Reassuring messages for long video generation times
const LOADING_MESSAGES = [
  "Iniciando renderização neural...",
  "Tecendo quadros cinematográficos...",
  "Sincronizando pixels de alta definição...",
  "Quase lá, a arte está ganhando vida...",
  "Finalizando processamento Veo 3.1..."
];

const VideoLab: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);

  useEffect(() => {
    checkKey();
  }, []);

  // Check if API key has been selected by the user OR exists in env
  const checkKey = async () => {
    try {
      // @ts-ignore
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        // @ts-ignore
        const ok = await window.aistudio.hasSelectedApiKey();
        // Se aistudio diz que não tem, ainda verificamos o env como fallback
        setHasKey(ok || !!process.env.API_KEY);
      } else {
        // Fallback para ambiente local/produção sem aistudio wrapper
        setHasKey(!!process.env.API_KEY);
      }
    } catch (e) {
      setHasKey(!!process.env.API_KEY);
    }
  };

  // Open the API key selection dialog
  const handleOpenKeySelector = async () => {
    try {
      // @ts-ignore
      if (window.aistudio && window.aistudio.openSelectKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setHasKey(true);
        setErrorDetails(null);
      } else {
        alert("O seletor de chaves não está disponível neste ambiente. Por favor, configure a variável de ambiente API_KEY.");
        // Re-check para ver se o usuário resolveu de outra forma
        checkKey();
      }
    } catch (e) {
      console.error(e);
      alert("Erro ao tentar abrir seletor de chaves.");
    }
  };

  // Cycle through loading messages during video generation
  useEffect(() => {
    let interval: number;
    if (isGenerating) {
      interval = window.setInterval(() => {
        setLoadingMsgIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
      }, 8000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Handle video generation request
  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setVideoUrl(null);
    setErrorDetails(null);
    setLoadingMsgIndex(0);

    try {
      const url = await gemini.generateVideo(prompt, aspectRatio, resolution);
      setVideoUrl(url);
    } catch (e: any) {
      console.error("Video Generation Error:", e);
      const msg = e.message || String(e);
      
      // Handle specific API errors
      if (msg.includes("Requested entity was not found") || msg.includes("404")) {
        setErrorDetails("A chave selecionada não tem acesso ao modelo Veo. Certifique-se de que é uma chave de um projeto pago no Google Cloud Console.");
        setHasKey(false);
      } else if (msg.includes("billing") || msg.includes("403")) {
        setErrorDetails("Erro de faturamento. Sua chave de API deve pertencer a um projeto com faturamento ativado.");
      } else {
        setErrorDetails(`Erro de Conexão: ${msg.slice(0, 150)}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // UI for when no API key is selected (Mandatory for Veo models)
  if (hasKey === false) {
    return (
      <div className="h-[calc(100vh-180px)] flex items-center justify-center p-6 animate-in fade-in duration-700">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-[3rem] border border-gray-100 dark:border-white/5 p-12 text-center shadow-2xl space-y-8">
          <div className="relative inline-block">
             <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
             <div className="relative w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto shadow-xl">
                <Key size={32} />
             </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Ativar Módulo Veo</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              Para gerar vídeos cinemáticos, é necessário uma chave de API válida (Google Cloud com Billing ativo) configurada no ambiente ou selecionada via AI Studio.
            </p>
          </div>
          <div className="space-y-4 pt-4">
            <button
              onClick={handleOpenKeySelector}
              className="w-full py-4 bg-zinc-900 dark:bg-white dark:text-black text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] transition-all flex items-center justify-center space-x-3 shadow-xl"
            >
              <ExternalLink size={16} />
              <span>Conectar Chave</span>
            </button>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline"
            >
              Documentação de Faturamento ↗
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-blue-600">
             <Video size={16} />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Cinematic Video Core</span>
          </div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">Vídeo Cinematográfico</h2>
          <p className="text-sm text-gray-400 font-medium">Criação de alta fidelidade com processamento Veo 3.1.</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <div className="flex bg-white dark:bg-zinc-900 p-1.5 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
             {(['16:9', '9:16'] as const).map(ratio => (
               <button 
                 key={ratio}
                 onClick={() => setAspectRatio(ratio)}
                 className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                   aspectRatio === ratio ? 'bg-zinc-900 dark:bg-white text-white dark:text-black shadow-lg' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
                 }`}
               >
                 {ratio}
               </button>
             ))}
          </div>
          <div className="flex bg-white dark:bg-zinc-900 p-1.5 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
             {(['720p', '1080p'] as const).map(res => (
               <button 
                 key={res}
                 onClick={() => setResolution(res)}
                 className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                   resolution === res ? 'bg-zinc-900 dark:bg-white text-white dark:text-black shadow-lg' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
                 }`}
               >
                 {res}
               </button>
             ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[500px]">
        {/* Editor Panel */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="flex-1 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-gray-100 dark:border-white/5 shadow-xl shadow-black/[0.02] p-8 space-y-6 flex flex-col">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest px-2">Cena para Renderização</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Uma câmera drone voando sobre uma floresta mística envolta em neblina ao amanhecer..."
                className="w-full h-56 p-6 bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-blue-500/5 dark:focus:ring-blue-500/10 text-base font-semibold resize-none transition-all placeholder-gray-300 dark:placeholder-zinc-700 leading-relaxed dark:text-white"
              />
            </div>

            {errorDetails && (
              <div className="p-5 bg-red-50 dark:bg-red-500/10 rounded-2xl border border-red-100 dark:border-red-500/20 flex items-start space-x-3 text-red-600 dark:text-red-400">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p className="text-xs font-bold leading-relaxed">{errorDetails}</p>
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="mt-auto w-full py-5 bg-zinc-900 dark:bg-white dark:text-black text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center space-x-4 hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-all shadow-2xl active:scale-95 disabled:opacity-20"
            >
              {isGenerating ? (
                <>
                   <Loader2 size={20} className="animate-spin" />
                   <span>Processando Módulos...</span>
                </>
              ) : (
                <>
                   <Clapperboard size={18} />
                   <span>Iniciar Produção</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Viewport Panel */}
        <div className="lg:col-span-7">
          <div className="w-full h-full bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-gray-100 dark:border-white/5 shadow-xl shadow-black/[0.02] p-4 flex items-center justify-center overflow-hidden group relative min-h-[400px]">
            {isGenerating ? (
              <div className="flex flex-col items-center text-center space-y-8 animate-in fade-in duration-500 w-full max-w-sm">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full animate-pulse"></div>
                  <div className="relative w-24 h-24 rounded-full border-4 border-blue-600/20 border-t-blue-600 animate-spin flex items-center justify-center">
                    <MonitorPlay size={32} className="text-blue-600" />
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-lg font-black text-gray-900 dark:text-white tracking-tight animate-pulse">
                    {LOADING_MESSAGES[loadingMsgIndex]}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-zinc-500 font-medium leading-relaxed">
                    Este processo pode levar até 2 minutos devido à alta complexidade da síntese visual do Veo 3.1.
                  </p>
                </div>
                
                {/* Progress simulator */}
                <div className="w-full h-1 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full bg-blue-600 animate-[shimmer_3s_infinite]" style={{ width: '40%' }}></div>
                </div>
              </div>
            ) : videoUrl ? (
              <div className="relative w-full h-full animate-in zoom-in-95 duration-500 flex flex-col items-center justify-center">
                <video 
                  src={videoUrl} 
                  controls 
                  autoPlay 
                  loop
                  className={`max-w-full max-h-full rounded-[2rem] shadow-2xl ${
                    aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16]'
                  }`} 
                />
                
                <div className="absolute top-8 right-8 flex space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                     onClick={() => window.open(videoUrl, '_blank')}
                     className="p-4 bg-white/90 dark:bg-black/90 backdrop-blur-xl rounded-2xl text-black dark:text-white hover:bg-blue-600 hover:text-white transition-all shadow-xl"
                   >
                     <Maximize2 size={20} />
                   </button>
                   <a 
                     href={videoUrl}
                     download={`efron-video-${Date.now()}.mp4`}
                     className="p-4 bg-white/90 dark:bg-black/90 backdrop-blur-xl rounded-2xl text-black dark:text-white hover:bg-emerald-600 hover:text-white transition-all shadow-xl"
                   >
                     <Download size={20} />
                   </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-24 h-24 rounded-[2rem] bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 flex items-center justify-center text-gray-200 dark:text-zinc-800">
                  <Film size={40} strokeWidth={1} />
                </div>
                <div className="space-y-1 px-8">
                  <p className="text-base font-bold text-gray-900 dark:text-white tracking-tight">Vazio Cinemático</p>
                  <p className="text-xs text-gray-400 dark:text-zinc-500 font-medium">
                    Descreva uma cena à esquerda para iniciar a síntese de movimento em alta definição.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
      `}</style>
    </div>
  );
};

export default VideoLab;
