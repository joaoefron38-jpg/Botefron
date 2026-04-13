
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Mic2, 
  Radio, 
  Settings, 
  Menu,
  Zap,
  Bell,
  Search,
  Film,
  Sparkles,
  Archive,
  ChevronRight,
  User,
  ExternalLink
} from 'lucide-react';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import TextLab from './components/TextLab';
import ImageCanvas from './components/ImageCanvas';
import VoiceLive from './components/VoiceLive';
import SpeechStudio from './components/SpeechStudio';
import SettingsView from './components/SettingsView';
import VideoLab from './components/VideoLab';
import Vault from './components/Vault';
import Profile from './components/Profile';

const NavItem = ({ icon: Icon, label, to, active }: { icon: any, label: string, to: string, active: boolean }) => (
  <Link 
    to={to}
    className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
      active 
        ? 'bg-white shadow-sm border border-slate-200 text-blue-600' 
        : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    <Icon size={18} strokeWidth={active ? 2.5 : 2} />
    <span className={`text-[13px] font-semibold ${active ? 'text-slate-900' : 'text-slate-600'}`}>
      {label}
    </span>
  </Link>
);

const AppContent: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { profile } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Verifica se é a tela de chat para remover paddings e centralizações restritivas
  const isChat = location.pathname === '/';
  
  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Sidebar Corporativa */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-50 border-r border-slate-200 transform transition-transform duration-300 md:relative md:translate-x-0 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Zap size={18} fill="currentColor" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">efRon Pro</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-8 overflow-y-auto">
          <div>
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Workspace</p>
            <div className="space-y-1">
              <NavItem icon={MessageSquare} label="Chat Inteligente" to="/" active={location.pathname === '/'} />
              <NavItem icon={ImageIcon} label="efRon.3D Visual" to="/images" active={location.pathname === '/images'} />
              <NavItem icon={Film} label="Produção de Vídeo" to="/video" active={location.pathname === '/video'} />
            </div>
          </div>

          <div>
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Áudio & Voz</p>
            <div className="space-y-1">
              <NavItem icon={Mic2} label="Estúdio Vocal" to="/speech" active={location.pathname === '/speech'} />
              <NavItem icon={Radio} label="Protocolo Live" to="/voice" active={location.pathname === '/voice'} />
            </div>
          </div>

          <div>
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Arquivos</p>
            <div className="space-y-1">
              <NavItem icon={Archive} label="Biblioteca (Vault)" to="/vault" active={location.pathname === '/vault'} />
            </div>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/50 space-y-2">
          <Link 
            to="/profile" 
            className={`flex items-center justify-between w-full p-2.5 rounded-lg transition-colors group ${location.pathname === '/profile' ? 'bg-white shadow-sm border border-slate-200' : 'hover:bg-slate-200'}`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${location.pathname === '/profile' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                <User size={16} />
              </div>
              <span className="text-xs font-semibold text-slate-700">Meu Perfil</span>
            </div>
            <ChevronRight size={14} className="text-slate-400" />
          </Link>

          <Link 
            to="/settings" 
            className={`flex items-center justify-between w-full p-2.5 rounded-lg transition-colors group ${location.pathname === '/settings' ? 'bg-white shadow-sm border border-slate-200' : 'hover:bg-slate-200'}`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${location.pathname === '/settings' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                <Settings size={16} />
              </div>
              <span className="text-xs font-semibold text-slate-700">Ajustes</span>
            </div>
            <ChevronRight size={14} className="text-slate-400" />
          </Link>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-200 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md z-40">
          <div className="flex items-center space-x-4 flex-1">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
              <Menu size={20} />
            </button>
            <div className="hidden lg:flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 w-64 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-300 transition-all">
              <Search size={14} />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar..."
                className="bg-transparent border-none focus:outline-none text-xs font-medium w-full placeholder-slate-400 text-slate-700"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <button className="text-slate-500 hover:text-slate-900 transition-colors">
              <Bell size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200"></div>
            <Link to="/profile" className="flex items-center space-x-3 cursor-pointer group">
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-slate-900 line-clamp-1">{profile.name || 'User efRon'}</span>
                <span className="text-[10px] font-medium text-blue-600 uppercase tracking-tighter">{profile.role || 'Pro Member'}</span>
              </div>
              <div className="w-9 h-9 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 font-bold group-hover:border-blue-300 transition-all overflow-hidden">
                {profile.avatar ? <img src={profile.avatar} className="w-full h-full object-cover" /> : <User size={18} />}
              </div>
            </Link>
          </div>
        </header>

        <main className={`flex-1 overflow-y-auto bg-white ${isChat ? 'p-0' : 'p-8 lg:p-12'}`}>
          <div className={`${isChat ? 'w-full h-full' : 'max-w-6xl mx-auto h-full'}`}>
            <Routes>
              <Route path="/" element={<TextLab />} />
              <Route path="/speech" element={<SpeechStudio />} />
              <Route path="/images" element={<ImageCanvas />} />
              <Route path="/voice" element={<VoiceLive />} />
              <Route path="/video" element={<VideoLab />} />
              <Route path="/vault" element={<Vault />} />
              <Route path="/settings" element={<SettingsView />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </div>
        </main>
      </div>

      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40" onClick={() => setIsMenuOpen(false)} />
      )}
    </div>
  );
};

const App: React.FC = () => (
  <SettingsProvider>
    <Router>
      <AppContent />
    </Router>
  </SettingsProvider>
);

export default App;
