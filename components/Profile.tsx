
import React, { useState } from 'react';
import { User, Mail, Briefcase, Building, Clipboard, Save, CheckCircle2, BadgeCheck, Sparkles, ShieldCheck } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const Profile: React.FC = () => {
  const { profile, updateProfile } = useSettings();
  const [formData, setFormData] = useState(profile);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-blue-600">
            <BadgeCheck size={18} />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Identidade Verificada</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Perfil Profissional</h1>
          <p className="text-sm text-slate-500 font-medium">Configure como a efRon.IA deve interagir com você e sua carreira.</p>
        </div>
        
        {showSuccess && (
          <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 animate-in zoom-in-95">
            <CheckCircle2 size={16} />
            <span className="text-xs font-bold">Dados Sincronizados</span>
          </div>
        )}
      </header>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Lado Esquerdo - Preview Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-xl shadow-slate-200/50 flex flex-col items-center text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-blue-600 to-indigo-700"></div>
            
            <div className="relative mt-12 mb-6">
              <div className="w-28 h-28 rounded-[2rem] bg-white p-1.5 shadow-2xl">
                <div className="w-full h-full bg-slate-100 rounded-[1.5rem] flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                  <User size={48} strokeWidth={1} />
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 border-4 border-white rounded-full flex items-center justify-center text-white shadow-lg">
                <ShieldCheck size={14} />
              </div>
            </div>

            <div className="space-y-1 z-10">
              <h3 className="text-xl font-bold text-slate-900">{formData.name || 'Usuário efRon'}</h3>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">{formData.role || 'Sócio Criativo'}</p>
            </div>

            <div className="w-full mt-8 pt-8 border-t border-slate-100 grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Projetos</span>
                <span className="text-lg font-black text-slate-900">12</span>
              </div>
              <div className="flex flex-col items-center border-l border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Nível</span>
                <span className="text-lg font-black text-slate-900">Lvl 4</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-600 rounded-[2rem] p-8 text-white space-y-4 shadow-xl shadow-blue-200">
            <Sparkles size={24} className="opacity-50" />
            <h4 className="font-bold text-lg leading-tight">Dica do Assistente</h4>
            <p className="text-sm text-blue-100 leading-relaxed font-medium">
              "Forneça detalhes reais sobre sua bio. Quanto mais eu souber sobre seu campo de atuação, mais precisas serão minhas sugestões criativas."
            </p>
          </div>
        </div>

        {/* Lado Direito - Campos do Formulário */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 border border-slate-200 shadow-sm">
                <Clipboard size={18} />
              </div>
              <span className="text-sm font-bold text-slate-800 uppercase tracking-wider">Dados Cadastrais</span>
            </div>

            <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase px-1">Nome Completo</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="Como devemos te chamar?"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase px-1">E-mail Corporativo</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="voce@empresa.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase px-1">Cargo / Especialidade</label>
                <div className="relative group">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    placeholder="Ex: Diretor de Arte"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase px-1">Organização</label>
                <div className="relative group">
                  <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    value={formData.company}
                    onChange={e => setFormData({...formData, company: e.target.value})}
                    placeholder="Nome da sua agência ou lab"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase px-1">Sua Trajetória Profissional (Bio)</label>
                <textarea 
                  value={formData.bio}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                  placeholder="Conte-nos brevemente sobre seus desafios e como você usa tecnologia..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:bg-white transition-all h-32 resize-none"
                />
              </div>

              <div className="md:col-span-2 space-y-4">
                <label className="text-[11px] font-bold text-slate-500 uppercase px-1">Foco Principal de Uso</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(['personal', 'business', 'creative'] as const).map(use => (
                    <button
                      key={use}
                      type="button"
                      onClick={() => setFormData({...formData, useCase: use})}
                      className={`px-6 py-4 rounded-2xl border text-xs font-bold uppercase tracking-wider transition-all ${
                        formData.useCase === use 
                          ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-sm' 
                          : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                      }`}
                    >
                      {use === 'personal' ? 'Pessoal' : use === 'business' ? 'Corporativo' : 'Criativo'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button 
                type="submit"
                className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center space-x-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95"
              >
                <Save size={18} />
                <span>Salvar Cadastro Real</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Profile;
