import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { PlatformExtension } from '../types';
import { 
  Puzzle, 
  Search, 
  Download, 
  CheckCircle, 
  ExternalLink, 
  Star, 
  ShieldCheck,
  Cpu,
  RefreshCcw,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ExtensionHubView() {
  const [extensions, setExtensions] = useState<PlatformExtension[]>([]);
  const [loading, setLoading] = useState(true);
  const [installingId, setInstallingId] = useState<string | null>(null);

  useEffect(() => {
    loadExtensions();
  }, []);

  const loadExtensions = async () => {
    const data = await apiService.getExtensions();
    setExtensions(data);
    setLoading(false);
  };

  const handleInstall = async (id: string) => {
    setInstallingId(id);
    await apiService.toggleExtensionInstall(id);
    await loadExtensions();
    setInstallingId(null);
  };

  if (loading) return <div className="p-10 text-center text-zinc-500 font-mono animate-pulse">Syncing platform extensions...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
            <span className="w-2 h-8 bg-[#276EF1] rounded-full" />
            Extension Hub
          </h2>
          <p className="text-sm text-zinc-500 mt-1">Modular data agents and corridor logic kits for Kalahari Gateway</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input 
              type="text" 
              placeholder="Search extensions..." 
              className="w-full bg-zinc-950 border border-zinc-900 rounded-xl py-2 pl-10 pr-4 text-xs focus:border-[#276EF1]/50 outline-none transition"
            />
          </div>
          <button className="bg-zinc-900 text-white p-2 rounded-xl border border-zinc-800 hover:bg-zinc-800 transition cursor-pointer">
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Featured Extension Banner (The requested kit) */}
      <div className="bg-gradient-to-br from-[#121212] to-black border border-[#276EF1]/20 rounded-[2.5rem] p-8 lg:p-12 relative overflow-hidden group">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#276EF1]/10 rounded-full blur-3xl group-hover:bg-[#276EF1]/20 transition-all duration-700" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">
          <div className="w-32 h-32 rounded-[2rem] bg-[#276EF1]/10 flex items-center justify-center text-[#276EF1] border border-[#276EF1]/20 shadow-2xl">
            <Cpu className="w-16 h-16" />
          </div>
          <div className="flex-1 text-center lg:text-left">
            <div className="flex items-center gap-2 justify-center lg:justify-start mb-2">
              <span className="bg-[#276EF1]/20 text-[#276EF1] text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-[#276EF1]/30">
                Featured Data Agent
              </span>
              <span className="bg-zinc-900 text-zinc-500 text-[9px] font-mono px-2 py-1 rounded-full">v1.0.4</span>
            </div>
            <h3 className="text-3xl font-black text-white tracking-tight mb-4">Data Agent Kit Starter Pack</h3>
            <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed mb-6">
              The official foundation for building autonomous agents within the SADC logistics corridor. Includes pre-configured border telemetry hooks, cargo state prediction models, and ex-ante escrow triggers.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button 
                onClick={() => handleInstall('EXT-001')}
                disabled={installingId === 'EXT-001' || extensions.find(e => e.id === 'EXT-001')?.isInstalled}
                className={`px-8 py-3 rounded-2xl text-sm font-black uppercase tracking-widest transition shadow-xl flex items-center gap-3 ${
                  extensions.find(e => e.id === 'EXT-001')?.isInstalled
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    : 'bg-[#276EF1] text-white shadow-[#276EF1]/20 hover:bg-[#276EF1]/90 active:scale-95 cursor-pointer'
                }`}
              >
                {installingId === 'EXT-001' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Initializing Kit...
                  </>
                ) : extensions.find(e => e.id === 'EXT-001')?.isInstalled ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Kit Active
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Install Extension
                  </>
                )}
              </button>
              {extensions.find(e => e.id === 'EXT-001')?.repoUrl && (
                <a 
                  href={extensions.find(e => e.id === 'EXT-001')?.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-zinc-950 text-zinc-400 text-xs font-black uppercase tracking-widest rounded-2xl border border-zinc-900 hover:text-white transition flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Source Code
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Extension Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {extensions.filter(e => e.id !== 'EXT-001').map(ext => (
          <div 
            key={ext.id}
            className="bg-zinc-950/40 border border-zinc-900 p-6 rounded-[2rem] hover:border-[#276EF1]/30 transition-all duration-300 group shadow-lg flex flex-col"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-600 group-hover:bg-[#276EF1]/10 group-hover:text-[#276EF1] transition-colors">
                <Puzzle className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                <span className="text-[10px] font-black text-zinc-500 font-mono">{ext.rating}</span>
              </div>
            </div>

            <h4 className="text-base font-black text-white group-hover:text-[#276EF1] transition-colors">{ext.name}</h4>
            <span className="text-[9px] text-zinc-700 font-mono uppercase tracking-widest mt-1 mb-4 block">By {ext.developer}</span>
            
            <p className="text-xs text-zinc-500 leading-relaxed mb-8 flex-1">
              {ext.description}
            </p>

            <div className="pt-6 border-t border-zinc-900 flex items-center justify-between mt-auto">
              <div>
                <p className="text-[8px] text-zinc-700 uppercase font-black tracking-widest mb-0.5">Downloads</p>
                <p className="text-[10px] font-mono text-zinc-400">{ext.downloads}</p>
              </div>
              
              <button 
                onClick={() => handleInstall(ext.id)}
                disabled={installingId === ext.id}
                className={`p-2 rounded-lg transition-all ${
                  ext.isInstalled 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-zinc-900 text-zinc-500 hover:text-white border border-zinc-800'
                } cursor-pointer`}
              >
                {installingId === ext.id ? (
                  <div className="w-4 h-4 border-2 border-zinc-600 border-t-[#276EF1] rounded-full animate-spin" />
                ) : ext.isInstalled ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        ))}

        {/* Suggestion / Add Card */}
        <div className="border border-dashed border-zinc-900 rounded-[2.5rem] p-6 flex flex-col items-center justify-center text-center group hover:border-[#276EF1]/30 transition-all cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-zinc-950 flex items-center justify-center border border-zinc-900 group-hover:bg-[#276EF1]/10 group-hover:border-[#276EF1]/20 transition-all mb-4">
            <Plus className="w-6 h-6 text-zinc-800 group-hover:text-[#276EF1]" />
          </div>
          <h4 className="text-sm font-black text-zinc-700 group-hover:text-zinc-500 transition-colors uppercase tracking-widest">Connect New Node</h4>
          <p className="text-[10px] text-zinc-850 mt-1 max-w-[200px]">Link remote git repositories or manifest API end-points.</p>
        </div>
      </div>

      <div className="bg-[#276EF1]/5 border border-[#276EF1]/10 p-6 rounded-[2rem] flex items-start gap-4">
        <ShieldCheck className="w-6 h-6 text-[#276EF1] shrink-0" />
        <div>
          <h4 className="text-xs font-black text-white uppercase tracking-widest mb-1">Developer Integrity Protocol</h4>
          <p className="text-[10px] text-zinc-600 leading-relaxed font-sans">
            All extensions must comply with the Kalahari Secured Protocol. Third-party kits undergo ex-ante analysis for telemetry leaks. The "Data Agent Kit" is the recommended baseline for corridor automation. Use mono tokens to ensure precise vertical alignment in your custom components.
          </p>
        </div>
      </div>
    </div>
  );
}
