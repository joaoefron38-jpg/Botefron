
import React, { useState } from 'react';
import { Sparkles, Loader2, Download, Image as ImageIcon, Maximize2, RefreshCw, Layers, Camera, Palette, Zap, Box, Archive, Check } from 'lucide-react';
import { gemini } from '../services/geminiService';
import { useSettings } from '../context/SettingsContext';

const VISUAL_STYLES = [
  { id: 'none', label: 'Realismo', prompt: 'hiper-realista, 8k, alta definição', icon: Camera },
  { id: 'artistic', label: 'Artístico', prompt: 'estilo pintura artística, óleo', icon: Palette },
  { id: 'anime', label: 'Ilustração', prompt: 'estilo ilustração digital moderna', icon: Zap },
];

const ImageCanvas: React.FC = () => {
  const { addToVault, autoSaveToVault, setAutoSaveToVault } = useSettings();
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");
  const [selectedStyle, setSelectedStyle] = useState('none');

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setIsSaved(false);
    
    try {
      const styleConfig = VISUAL_STYLES.find(s => s.id === selectedStyle);
      const enhancedPrompt = styleConfig?.prompt ? `${prompt}. ${styleConfig.prompt}` : prompt;
      const url = await gemini.generateImage(enhancedPrompt, aspectRatio);
      setImage(url);
      
      // Auto-save logic
      if (autoSaveToVault) {
        addToVault({
          type: 'image',
          url,
          prompt,
          metadata: { aspectRatio }
        });
        setIsSaved(true);
      }
    } catch (e) {
      alert("Erro ao processar imagem.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToVault = () => {
    if (!image || isSaved) return;
    addToVault({
      type: 'image',
      url: image,
      prompt,
      metadata: { aspectRatio }
    });
    setIsSaved(true);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">efRon.3D Visual</h2>
          <p className="text-slate-500 mt-1">Gerador de imagens ultra-premium para projetos profissionais.</p>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
           {(["1:1", "16:9", "9:16"] as const).map(ratio => (
             <button 
               key={ratio}
               onClick={() => setAspectRatio(ratio)}
               className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                 aspectRatio === ratio ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'
               }`}
             >
               {ratio}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estilo de Renderização</label>
              <div className="grid grid-cols-3 gap-2">
                {VISUAL_STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    className={`flex flex-col items-center p-3 rounded-xl border transition-all ${
                      selectedStyle === style.id 
                        ? 'border-blue-500 bg-blue-50 text-blue-600' 
                        : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    <style.icon size={18} className="mb-1.5" />
                    <span className="text-[10px] font-bold uppercase">{style.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Descrição Detalhada</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Uma sala de conferências moderna com vista para Nova York..."
                className="w-full h-40 p-5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium resize-none transition-all"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center space-x-2">
                <Archive size={14} className="text-slate-400" />
                <span className="text-xs font-semibold text-slate-600">Auto-salvamento no Vault</span>
              </div>
              <button 
                onClick={() => setAutoSaveToVault(!autoSaveToVault)}
                className={`w-10 h-5 rounded-full transition-all flex items-center px-0.5 ${autoSaveToVault ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${autoSaveToVault ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-sm uppercase tracking-wider flex items-center justify-center space-x-3 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
              <span>Gerar Imagem</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="w-full h-full min-h-[500px] bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-center overflow-hidden relative group">
            {image ? (
              <>
                <img src={image} alt="AI Art" className="max-w-full max-h-full object-contain" />
                <div className="absolute bottom-6 right-6 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={handleSaveToVault} className="p-3 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 shadow-sm">
                    {isSaved ? <Check size={18} className="text-green-500" /> : <Archive size={18} />}
                  </button>
                  <a href={image} download className="p-3 bg-blue-600 rounded-xl text-white hover:bg-blue-700 shadow-sm">
                    <Download size={18} />
                  </a>
                </div>
              </>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 mx-auto">
                  <ImageIcon size={32} />
                </div>
                <p className="text-slate-400 text-sm font-medium">Sua imagem aparecerá aqui</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCanvas;
