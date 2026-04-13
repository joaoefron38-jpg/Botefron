
import React from 'react';
import { 
  Shield, 
  Cpu, 
  Palette, 
  Zap, 
  Database, 
  Globe, 
  Lock, 
  Activity, 
  Save,
  Trash2,
  ChevronRight,
  HardDrive,
  Volume2,
  Languages,
  Archive
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const SettingsView: React.FC = () => {
  const { 
    creativity, setCreativity, language, setLanguage,
    voiceSpeed, setVoiceSpeed, voicePitch, setVoicePitch, isIncognito, setIsIncognito,
    autoSaveToVault, setAutoSaveToVault
  } = useSettings();

  const handleClearData = () => {
    if (confirm("Deseja apagar permanentemente todos os dados da plataforma?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl space-y-12 pb-20">
      <header>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Preferências</h2>
        <p className="text-slate-500 mt-1">Gerencie sua conta e configurações de performance.</p>
      </header>

      <div className="grid grid-cols-1 gap-8">
        
        {/* PARÂMETROS VOCAIS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
              <Volume2 size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Síntese de Áudio</h3>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Ajuste de TTS</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold text-slate-700 uppercase">Velocidade</span>
                <span className="text-sm font-bold text-blue-600">{voiceSpeed.toFixed(1)}x</span>
              </div>
              <input 
                type="range" min="0.5" max="2.0" step="0.1" value={voiceSpeed}
                onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold text-slate-700 uppercase">Tom de Voz</span>
                <span className="text-sm font-bold text-blue-600">{voicePitch.toFixed(1)}x</span>
              </div>
              <input 
                type="range" min="0.5" max="1.5" step="0.1" value={voicePitch}
                onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </div>

        {/* CRIATIVIDADE NEURAL */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Temperatura Neural</h3>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Criatividade</p>
            </div>
          </div>
          <div className="mt-8">
            <input 
              type="range" min="0" max="1" step="0.1" value={creativity}
              onChange={(e) => setCreativity(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               <span>Analítico</span>
               <span>Equilibrado</span>
               <span>Criativo</span>
            </div>
          </div>
        </div>

        {/* SEGURANÇA E DADOS */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dados e Privacidade</h3>
          </div>
          <div className="divide-y divide-slate-100">
            <div className="p-6 flex items-center justify-between group">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-slate-100 rounded-xl text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                  <Shield size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Modo Incógnito</h4>
                  <p className="text-xs text-slate-500">Não salvar histórico localmente nesta sessão.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsIncognito(!isIncognito)}
                className={`w-12 h-6 rounded-full transition-all flex items-center px-1 ${isIncognito ? 'bg-blue-600' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${isIncognito ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
            </div>

            <div className="p-6 flex items-center justify-between group">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-slate-100 rounded-xl text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                  <Archive size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Auto-salvamento no Vault</h4>
                  <p className="text-xs text-slate-500">Salvar automaticamente imagens geradas na biblioteca.</p>
                </div>
              </div>
              <button 
                onClick={() => setAutoSaveToVault(!autoSaveToVault)}
                className={`w-12 h-6 rounded-full transition-all flex items-center px-1 ${autoSaveToVault ? 'bg-blue-600' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${autoSaveToVault ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
            </div>

            <div className="p-6 flex items-center justify-between group">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-red-50 rounded-xl text-red-400">
                  <Trash2 size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Limpar Dados</h4>
                  <p className="text-xs text-slate-500">Purgar permanentemente o Vault e histórico.</p>
                </div>
              </div>
              <button 
                onClick={handleClearData}
                className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors"
              >
                Limpar Tudo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
