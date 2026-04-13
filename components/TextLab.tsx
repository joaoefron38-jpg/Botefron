
import React, { useState, useRef, useEffect } from 'react';
import { Loader2, RotateCcw, User, Bot, Plus, Paperclip, SendHorizontal, Zap, Wifi, WifiOff, Key } from 'lucide-react';
import { gemini } from '../services/geminiService';
import { ChatMessage } from '../types';
import { useSettings } from '../context/SettingsContext';

const formatMessage = (text: string) => {
  if (!text) return '';
  let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
  formatted = formatted.replace(/```(.*?)```/gs, '<div class="my-4 p-5 bg-slate-950 rounded-[1.2rem] font-mono text-[12px] text-blue-300 overflow-x-auto shadow-inner border border-white/5"><code>$1</code></div>');
  formatted = formatted.replace(/`(.*?)`/g, '<code class="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded-md font-mono text-xs border border-blue-100">$1</code>');
  return formatted.split('\n').join('<br />');
};

const RobotAvatar = ({ isThinking }: { isThinking?: boolean }) => (
  <div className="relative shrink-0">
    {isThinking && (
      <div className="absolute -inset-1">
        <div className="absolute inset-0 bg-blue-400/20 rounded-xl animate-ping opacity-75"></div>
      </div>
    )}
    <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-200 border border-white/20 relative z-10 transition-all duration-300 ${isThinking ? 'scale-105' : ''}`}>
      <Bot size={20} />
    </div>
    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full shadow-sm z-20"></div>
  </div>
);

const UserAvatar = ({ avatar }: { avatar?: string }) => (
  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm overflow-hidden shrink-0">
    {avatar ? <img src={avatar} className="w-full h-full object-cover" /> : <User size={20} />}
  </div>
);

// Novo componente de Onda de Pensamento
const ThinkingWave = () => (
  <div className="flex items-center space-x-1 h-5 px-1">
    {[...Array(4)].map((_, i) => (
      <div 
        key={i} 
        className="w-1 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-full animate-[pulse_0.8s_ease-in-out_infinite]"
        style={{ 
          height: '40%', 
          animationDelay: `${i * 0.15}s`,
          animationDirection: 'alternate'
        }}
      ></div>
    ))}
  </div>
);

const TextLab: React.FC = () => {
  const { profile } = useSettings();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('efron-chat-history');
    return saved ? JSON.parse(saved) : [{
      role: 'model',
      content: `Olá! Sou a **efRon.IÅ**. Conexão restabelecida. O que vamos criar hoje?`,
      timestamp: Date.now()
    }];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [apiKeyStatus, setApiKeyStatus] = useState<'connected' | 'missing'>('connected');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkApiKey();
    localStorage.setItem('efron-chat-history', JSON.stringify(messages));
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading, streamingContent]);

  const checkApiKey = async () => {
    try {
      // @ts-ignore
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setApiKeyStatus((hasKey || process.env.API_KEY) ? 'connected' : 'missing');
      } else {
        // Fallback: se não estiver no ambiente aistudio, assume conectado se process.env existir
        setApiKeyStatus(process.env.API_KEY ? 'connected' : 'missing');
      }
    } catch (e) {
      setApiKeyStatus(process.env.API_KEY ? 'connected' : 'missing');
    }
  };

  const handleConnectKey = async () => {
    try {
      // @ts-ignore
      if (window.aistudio && window.aistudio.openSelectKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setApiKeyStatus('connected');
        setMessages(prev => [...prev, { 
            role: 'model', 
            content: "**API Key Conectada!** Agora estou pronta para responder.", 
            timestamp: Date.now() 
        }]);
      } else {
        alert("O seletor de chaves não está disponível. Por favor, certifique-se de ter configurado a variável de ambiente API_KEY.");
      }
    } catch (e) {
      console.error("Erro ao abrir seletor de chaves", e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // Se a chave estiver faltando ao tentar enviar, tenta conectar primeiro
    if (apiKeyStatus === 'missing') {
      await handleConnectKey();
    }

    // Adiciona a mensagem do usuário
    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: Date.now() };
    const newHistory = [...messages, userMsg]; // Histórico atualizado com a nova msg
    
    setMessages(newHistory);
    setInput('');
    setIsLoading(true);
    setStreamingContent(''); 

    try {
      // Passa o histórico completo (newHistory) para o serviço
      const stream = gemini.generateTextStream(input, messages, profile);
      let fullResponse = '';
      let hasError = false;
      
      for await (const chunk of stream) {
        if (chunk) {
          if (chunk.includes("[Erro de Conexão]") || chunk.includes("Chave de API não detectada")) {
            hasError = true;
            setApiKeyStatus('missing');
          }
          fullResponse += chunk;
          setStreamingContent(fullResponse);
        }
      }

      if (!hasError && apiKeyStatus === 'missing') {
          // Se completou sem erro, assume que reconectou ou a chave existe
          setApiKeyStatus('connected');
      }

      setMessages(prev => [...prev, { role: 'model', content: fullResponse, timestamp: Date.now() }]);
    } catch (error) {
      setApiKeyStatus('missing');
      setMessages(prev => [...prev, { role: 'model', content: "⚠️ Falha crítica. Clique no ícone de chave acima para reconectar.", timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
      setStreamingContent('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FCFDFF] relative overflow-hidden">
      
      {/* Header Ultra Clean */}
      <header className="px-8 py-5 flex items-center justify-between bg-white/60 backdrop-blur-xl sticky top-0 z-40 border-b border-slate-50">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-8 h-8 bg-blue-50 rounded-lg text-blue-600 relative">
             <Zap size={16} fill="currentColor" />
             <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
               <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${apiKeyStatus === 'connected' ? 'bg-emerald-400' : 'bg-red-400'} opacity-75`}></span>
               <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${apiKeyStatus === 'connected' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
             </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-800 tracking-tight">Chat Inteligente</span>
            {apiKeyStatus === 'connected' ? (
              <span className="text-[10px] font-medium text-emerald-600 flex items-center gap-1">
                <Wifi size={10} /> Conectado ao Gemini 3.0
              </span>
            ) : (
              <button onClick={handleConnectKey} className="text-[10px] font-bold text-red-500 flex items-center gap-1 hover:underline cursor-pointer uppercase tracking-wide">
                <Key size={10} /> Conectar API Key
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
            {apiKeyStatus === 'missing' && (
                <button 
                  onClick={handleConnectKey}
                  className="px-3 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold shadow-md hover:bg-blue-700 transition-all animate-pulse"
                >
                  Conectar Chave
                </button>
            )}
            <button 
            onClick={() => { if(confirm("Limpar histórico?")) setMessages([messages[0]]); }}
            className="p-2 text-slate-300 hover:text-red-500 transition-colors rounded-full hover:bg-red-50"
            title="Nova Conversa"
            >
            <RotateCcw size={18} />
            </button>
        </div>
      </header>

      {/* Área de Chat */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        <div className="max-w-4xl mx-auto px-6 pt-8 pb-40 space-y-10">
          
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              <div className={`flex items-start max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-4`}>
                
                {msg.role === 'model' ? <RobotAvatar /> : <UserAvatar avatar={profile.avatar} />}

                <div className={`flex flex-col space-y-1.5 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div 
                    className={`px-6 py-4 text-[15px] leading-relaxed shadow-sm transition-all duration-300 ${
                      msg.role === 'user' 
                        ? 'bg-slate-900 text-white rounded-[2rem] rounded-tr-[0.2rem]' 
                        : 'bg-white text-slate-700 rounded-[2rem] rounded-tl-[0.2rem] border border-slate-100 shadow-slate-100'
                    }`}
                  >
                    <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                  </div>
                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest px-2">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))}
          
          {/* Área de Resposta em Tempo Real (Streaming) e Pensamento */}
          {isLoading && (
            <div className="flex justify-start animate-in fade-in duration-300">
              <div className="flex items-start max-w-[85%] flex-row gap-4">
                <RobotAvatar isThinking={true} />
                <div className="flex flex-col space-y-1.5 items-start w-full">
                  <div className={`px-6 py-4 text-[15px] leading-relaxed bg-white text-slate-700 rounded-[2rem] rounded-tl-[0.2rem] border border-blue-100 shadow-lg shadow-blue-500/5 transition-all duration-200 ${streamingContent ? 'min-w-[200px]' : 'min-w-[100px]'}`}>
                    
                    {streamingContent ? (
                      <div className="relative">
                        <span dangerouslySetInnerHTML={{ __html: formatMessage(streamingContent) }} />
                        {/* Cursor Cibernético */}
                        <span className="inline-block w-2 h-[1.2em] bg-blue-600 ml-1 align-text-bottom animate-[pulse_0.7s_infinite] rounded-sm shadow-[0_0_8px_rgba(37,99,235,0.6)]"></span>
                      </div>
                    ) : (
                      <ThinkingWave />
                    )}

                  </div>
                  <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest px-2 animate-pulse flex items-center gap-1">
                    {streamingContent ? (
                      <>
                        <Zap size={10} fill="currentColor" /> Digitand...
                      </>
                    ) : 'Sintetizando Resposta...'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input Dock Flutuante */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#FCFDFF] via-[#FCFDFF]/95 to-transparent pointer-events-none z-50">
        <div className="max-w-3xl mx-auto pointer-events-auto">
          <form onSubmit={handleSubmit} className="relative group">
            {/* Sombra suave colorida */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-200/40 to-indigo-200/40 rounded-full blur-xl opacity-0 group-focus-within:opacity-100 transition duration-700"></div>

            <div className="relative flex items-center bg-white/80 backdrop-blur-2xl border border-slate-200 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.04)] px-2 py-2 transition-all duration-300 group-focus-within:border-blue-300 group-focus-within:shadow-[0_15px_40px_rgba(37,99,235,0.08)] group-focus-within:bg-white group-focus-within:scale-[1.01]">
              
              <button type="button" className="p-3 text-slate-400 hover:text-blue-500 transition-colors ml-1 rounded-full hover:bg-slate-50">
                <Plus size={20} strokeWidth={2.5} />
              </button>
              
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pergunte qualquer coisa..."
                className="flex-1 bg-transparent py-3 px-3 text-[15px] font-medium text-slate-800 focus:outline-none placeholder-slate-400"
              />
              
              <div className="flex items-center space-x-2 pr-1">
                <button type="button" className="hidden sm:flex p-3 text-slate-300 hover:text-slate-500 transition-colors rounded-full hover:bg-slate-50">
                  <Paperclip size={18} />
                </button>
                <button 
                  type="submit" 
                  disabled={isLoading || !input.trim()}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-500 ${
                    input.trim() 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 hover:scale-110 active:scale-95' 
                      : 'bg-slate-100 text-slate-300'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <SendHorizontal size={20} strokeWidth={2.5} className="ml-0.5" />
                  )}
                </button>
              </div>
            </div>
          </form>
          
          <div className="flex items-center justify-center mt-3 opacity-30 group-focus-within:opacity-50 transition-opacity">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.4em]">efRon Powered by Gemini 3.0</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default TextLab;
