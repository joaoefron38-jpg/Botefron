
import React, { createContext, useContext, useState, useEffect } from 'react';
import { VaultItem, UserProfile } from '../types';

type Theme = 'light' | 'dark' | 'system';

interface SettingsContextType {
  theme: Theme;
  setTheme: (t: Theme) => void;
  creativity: number;
  setCreativity: (c: number) => void;
  language: string;
  setLanguage: (l: string) => void;
  voiceSpeed: number;
  setVoiceSpeed: (s: number) => void;
  voicePitch: number;
  setVoicePitch: (p: number) => void;
  isIncognito: boolean;
  setIsIncognito: (i: boolean) => void;
  autoSaveToVault: boolean;
  setAutoSaveToVault: (a: boolean) => void;
  vault: VaultItem[];
  addToVault: (item: Omit<VaultItem, 'id' | 'timestamp'>) => void;
  removeFromVault: (id: string) => void;
  profile: UserProfile;
  updateProfile: (p: UserProfile) => void;
}

const defaultProfile: UserProfile = {
  name: '',
  email: '',
  role: '',
  company: '',
  bio: '',
  useCase: 'personal'
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('efron-theme') as Theme) || 'system');
  const [creativity, setCreativity] = useState(() => Number(localStorage.getItem('efron-creativity')) || 0.7);
  const [language, setLanguage] = useState(() => localStorage.getItem('efron-lang') || 'pt-BR');
  const [voiceSpeed, setVoiceSpeed] = useState(() => Number(localStorage.getItem('efron-voice-speed')) || 1.0);
  const [voicePitch, setVoicePitch] = useState(() => Number(localStorage.getItem('efron-voice-pitch')) || 1.0);
  const [isIncognito, setIsIncognito] = useState(() => localStorage.getItem('efron-incognito') === 'true');
  const [autoSaveToVault, setAutoSaveToVault] = useState(() => localStorage.getItem('efron-autosave') !== 'false');
  const [vault, setVault] = useState<VaultItem[]>(() => {
    const saved = localStorage.getItem('efron-vault');
    return saved ? JSON.parse(saved) : [];
  });
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('efron-profile');
    return saved ? JSON.parse(saved) : defaultProfile;
  });

  const applyTheme = (targetTheme: Theme) => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const isDark = targetTheme === 'dark' || (targetTheme === 'system' && mediaQuery.matches);
    
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  useEffect(() => {
    localStorage.setItem('efron-theme', theme);
    applyTheme(theme);
  }, [theme]);

  useEffect(() => localStorage.setItem('efron-vault', JSON.stringify(vault)), [vault]);
  useEffect(() => localStorage.setItem('efron-profile', JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem('efron-creativity', creativity.toString()), [creativity]);
  useEffect(() => localStorage.setItem('efron-lang', language), [language]);
  useEffect(() => localStorage.setItem('efron-voice-speed', voiceSpeed.toString()), [voiceSpeed]);
  useEffect(() => localStorage.setItem('efron-voice-pitch', voicePitch.toString()), [voicePitch]);
  useEffect(() => localStorage.setItem('efron-incognito', isIncognito.toString()), [isIncognito]);
  useEffect(() => localStorage.setItem('efron-autosave', autoSaveToVault.toString()), [autoSaveToVault]);

  const addToVault = (item: Omit<VaultItem, 'id' | 'timestamp'>) => {
    const newItem: VaultItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setVault(prev => [newItem, ...prev]);
  };

  const removeFromVault = (id: string) => {
    setVault(prev => prev.filter(i => i.id !== id));
  };

  const updateProfile = (p: UserProfile) => setProfile(p);

  return (
    <SettingsContext.Provider value={{
      theme, setTheme, creativity, setCreativity, language, setLanguage,
      voiceSpeed, setVoiceSpeed, voicePitch, setVoicePitch, isIncognito, setIsIncognito,
      autoSaveToVault, setAutoSaveToVault,
      vault, addToVault, removeFromVault,
      profile, updateProfile
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};
