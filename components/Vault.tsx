
import React, { useState } from 'react';
import { 
  Archive, 
  Trash2, 
  Download, 
  ExternalLink, 
  Search, 
  Filter, 
  Image as ImageIcon, 
  Film, 
  Calendar,
  Maximize2,
  X,
  Play
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { VaultItem } from '../types';

const Vault: React.FC = () => {
  const { vault, removeFromVault } = useSettings();
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [selectedItem, setSelectedItem] = useState<VaultItem | null>(null);

  const filteredItems = vault.filter(item => filter === 'all' || item.type === filter);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-blue-600">
             <Archive size={16} />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Asset Storage</span>
          </div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">Neural Vault</h2>
          <p className="text-sm text-gray-400 font-medium">Seu arquivo pessoal de ativos gerados por IA.</p>
        </div>
        
        <div className="flex bg-white dark:bg-zinc-900 p-1.5 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
           {[
             { id: 'all', label: 'Tudo', icon: Archive },
             { id: 'image', label: 'Imagens', icon: ImageIcon },
             { id: 'video', label: 'Vídeos', icon: Film },
           ].map(f => (
             <button 
               key={f.id}
               onClick={() => setFilter(f.id as any)}
               className={`flex items-center space-x-2 px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                 filter === f.id ? 'bg-zinc-900 dark:bg-white text-white dark:text-black shadow-lg' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
               }`}
             >
               <f.icon size={14} />
               <span>{f.label}</span>
             </button>
           ))}
        </div>
      </header>

      {filteredItems.length === 0 ? (
        <div className="h-96 flex flex-col items-center justify-center space-y-4 bg-white dark:bg-zinc-900/50 rounded-[3rem] border-2 border-dashed border-gray-100 dark:border-white/5">
           <div className="p-6 bg-gray-50 dark:bg-white/5 rounded-full text-gray-300">
              <Archive size={40} strokeWidth={1} />
           </div>
           <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">O Vault está vazio</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              className="group relative bg-white dark:bg-zinc-900 rounded-[2rem] overflow-hidden border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500"
            >
              <div className="aspect-square bg-gray-50 dark:bg-black/40 overflow-hidden relative">
                {item.type === 'image' ? (
                  <img src={item.url} alt={item.prompt} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-zinc-800">
                    <Film size={40} className="text-white/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20">
                          <Play size={20} fill="currentColor" />
                       </div>
                    </div>
                  </div>
                )}
                
                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3">
                   <button 
                     onClick={() => setSelectedItem(item)}
                     className="p-3 bg-white text-black rounded-xl hover:bg-blue-600 hover:text-white transition-all transform translate-y-2 group-hover:translate-y-0"
                   >
                     <Maximize2 size={18} />
                   </button>
                   <button 
                     onClick={() => removeFromVault(item.id)}
                     className="p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all transform translate-y-2 group-hover:translate-y-0 delay-75"
                   >
                     <Trash2 size={18} />
                   </button>
                </div>

                <div className="absolute top-4 left-4">
                  <div className="px-3 py-1 bg-black/50 backdrop-blur-md border border-white/10 rounded-full text-[8px] font-black text-white uppercase tracking-widest">
                    {item.type === 'image' ? 'IMG' : 'VID'}
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <p className="text-[11px] text-gray-500 dark:text-zinc-400 font-medium line-clamp-2 leading-relaxed">
                  {item.prompt}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-gray-50 dark:border-white/5">
                   <div className="flex items-center space-x-2 text-[9px] font-bold text-gray-400">
                      <Calendar size={10} />
                      <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                   </div>
                   <button className="text-blue-600 hover:text-blue-500 transition-colors">
                      <Download size={14} />
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-8 animate-in fade-in duration-300">
           <button onClick={() => setSelectedItem(null)} className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors p-4">
              <X size={32} />
           </button>
           
           <div className="max-w-5xl w-full flex flex-col items-center space-y-8">
              <div className="w-full bg-zinc-900 rounded-[3rem] overflow-hidden shadow-2xl border border-white/5">
                {selectedItem.type === 'image' ? (
                  <img src={selectedItem.url} className="w-full h-auto max-h-[70vh] object-contain" />
                ) : (
                  <video src={selectedItem.url} controls autoPlay className="w-full max-h-[70vh]" />
                )}
              </div>
              <div className="w-full text-center space-y-4">
                 <p className="text-white text-lg font-medium leading-relaxed max-w-2xl mx-auto">{selectedItem.prompt}</p>
                 <div className="flex items-center justify-center space-x-6">
                    <a href={selectedItem.url} download className="flex items-center space-x-2 px-8 py-3 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest">
                       <Download size={16} />
                       <span>Download Original</span>
                    </a>
                    {selectedItem.type === 'image' && (
                       <button className="flex items-center space-x-2 px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest">
                          <Film size={16} />
                          <span>Gerar Vídeo desta Imagem</span>
                       </button>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Vault;
