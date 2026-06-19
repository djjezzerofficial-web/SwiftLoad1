import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import MarketplaceView from './components/MarketplaceView';
import DocumentVault from './components/DocumentVault';
import MessagingView from './components/MessagingView';
import EscrowLedger from './components/EscrowLedger';
import ExtensionHubView from './components/ExtensionHubView';
import ControlTowerView from './components/ControlTowerView';
import DatabaseStorageDoc from './components/DatabaseStorageDoc';
import DesignStyleGuide from './components/DesignStyleGuide';
import SafetyShield from './components/SafetyShield';
import SADCFleetLogo from './components/SADCFleetLogo';
import PremiumHome from './components/PremiumHome';
import { apiService } from './services/apiService';
import { LogIn, UserPlus, Globe, Shield, Smartphone, Terminal, Database as DbIcon, Paintbrush, Bell, AlertTriangle, AlertOctagon, CheckCircle2, Info, X } from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'marketplace' | 'documents' | 'messaging' | 'escrow' | 'extensions' | 'control'>('dashboard');
  const [authEmail, setAuthEmail] = useState('carrier@kalahari.co.bw');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [showIDE, setShowIDE] = useState(false);
  const [ideTab, setIdeTab] = useState<'schema' | 'style'>('schema');

  // Unified global notification system state
  const [toasts, setToasts] = useState<any[]>([]);

  // Setup Global Toast Event Listener
  useEffect(() => {
    const handleToast = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { message, type, description } = customEvent.detail;
      const id = Math.random().toString(36).substring(2, 9);
      setToasts(prev => [...prev, { id, message, type, description }]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 7000);
    };

    window.addEventListener('app-toast', handleToast);
    return () => window.removeEventListener('app-toast', handleToast);
  }, []);

  // Periodic trust score simulation & notifications
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(async () => {
      const result = await apiService.fluctuateTrustScore();
      if (result) {
        const { company, oldScore, newScore, thresholdAlert } = result;
        const trend = newScore > oldScore ? 'improved' : 'decreased';
        const type = thresholdAlert ? 'error' : (newScore > oldScore ? 'success' : 'warning');
        
        const message = `Carrier Trust Alert`;
        const description = thresholdAlert 
          ? `CRITICAL drop: ${company}'s trust score fell to ${newScore}% (was ${oldScore}%). Bidding risk elevated.`
          : `${company}'s trust rating ${trend} to ${newScore}% (previously ${oldScore}%).`;
        
        const event = new CustomEvent('app-toast', {
          detail: { message, type, description }
        });
        window.dispatchEvent(event);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    const result = await apiService.authenticate(authEmail);
    if (result.success) {
      setIsAuthenticated(true);
    }
    setIsAuthLoading(false);
  };

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 'dashboard': return <DashboardView />;
      case 'marketplace': return <MarketplaceView />;
      case 'documents': return <DocumentVault />;
      case 'messaging': return <MessagingView />;
      case 'escrow': return <EscrowLedger />;
      case 'extensions': return <ExtensionHubView />;
      case 'control': return <ControlTowerView />;
      default: return <DashboardView />;
    }
  };

  if (!isAuthenticated) {
    return (
      <PremiumHome 
        onAuthSuccess={(profile) => {
          setIsAuthenticated(true);
        }}
        onOpenDirectLogin={() => {
          setIsAuthenticated(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex selection:bg-[#276EF1] selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeScreen={activeScreen} 
        setActiveScreen={setActiveScreen} 
        onLogout={() => setIsAuthenticated(false)} 
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        
        {/* Global Toolbar */}
        <header className="h-20 border-b border-[#222] bg-[#070707]/80 backdrop-blur-xl flex items-center justify-between px-10 sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <h1 className="text-sm font-black uppercase tracking-[0.2em] text-white">
              {activeScreen === 'dashboard' && 'Consignment Board'}
              {activeScreen === 'marketplace' && 'Logistics Marketplace'}
              {activeScreen === 'documents' && 'Operational Vault'}
              {activeScreen === 'messaging' && 'Secured Messaging'}
              {activeScreen === 'escrow' && 'Escrow Protection'}
              {activeScreen === 'extensions' && 'Extension Hub'}
              {activeScreen === 'control' && 'Control Tower'}
            </h1>
            <div className="hidden md:flex items-center gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Node: Francistown-F3</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowIDE(!showIDE)}
              className="px-4 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition cursor-pointer"
            >
              {showIDE ? 'Exit IDE Mode' : 'Enter IDE Mode'}
            </button>
            <div className="w-px h-6 bg-zinc-900" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-bold text-white uppercase tracking-tight">Kalahari Master</p>
                <p className="text-[9px] text-zinc-600 font-mono">BW-GABS-992</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-center text-zinc-400">
                <Shield className="w-5 h-5" />
              </div>
            </div>
          </div>
        </header>

        {/* Dual Panel Workspace (supports split-screen in IDE mode) */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main App Feed */}
          <div className="flex-1 overflow-y-auto p-10 scroll-smooth">
            <div className="max-w-6xl mx-auto">
              {renderActiveScreen()}
            </div>
          </div>

          {/* IDE Inspector Spec Drawer (Side Split) */}
          <AnimatePresence>
            {showIDE && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: '45%', opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', damping: 28, stiffness: 140 }}
                className="hidden lg:flex border-l border-zinc-900 bg-[#070708] flex-col h-full overflow-hidden shrink-0"
              >
                {/* IDE Header */}
                <div className="p-6 border-b border-zinc-900 bg-black flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                       <Terminal size={12} className="text-[#276EF1]" />
                       Terminal Spec Inspector
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-[0.05em] mt-0.5">Integrations & UI presets previewer</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-mono text-zinc-650 uppercase">Sec-Enclwd</span>
                  </div>
                </div>

                {/* Tab Switcher */}
                <div className="px-6 py-2 border-b border-zinc-900 bg-zinc-950/20 flex gap-2">
                  <button
                    onClick={() => setIdeTab('schema')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
                      ideTab === 'schema' 
                        ? 'bg-[#276EF1]/15 text-[#276EF1] border border-[#276EF1]/30' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <DbIcon size={11} />
                    Database schemas
                  </button>
                  <button
                    onClick={() => setIdeTab('style')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
                      ideTab === 'style' 
                        ? 'bg-[#276EF1]/15 text-[#276EF1] border border-[#276EF1]/30' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Paintbrush size={11} />
                    SADC Styleguide
                  </button>
                </div>

                {/* Code viewport wrapper */}
                <div className="flex-1 overflow-y-auto p-6 bg-black">
                  {ideTab === 'schema' ? (
                    <DatabaseStorageDoc />
                  ) : (
                    <DesignStyleGuide />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating Safety Toolkit Shield (High-Stakes) */}
        {(activeScreen === 'dashboard' || activeScreen === 'escrow') && (
          <SafetyShield />
        )}

        {/* Footer Info (Pruned on mobile) */}
        <footer className="hidden lg:flex h-12 border-t border-[#111] bg-black items-center justify-between px-10">
          <div className="flex items-center gap-6">
            <span className="text-[9px] font-mono text-zinc-850 uppercase tracking-[0.3em] font-bold">Synchronicity State: Global</span>
            <span className="text-[9px] font-mono text-zinc-850 uppercase tracking-[0.3em] font-bold">Protocol: HTTPS/WSS</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-[9px] font-mono text-zinc-850 uppercase tracking-[0.3em] font-bold">M3 Web Framework v2.1</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <div className="w-1 h-1 rounded-full bg-emerald-500 anim-pulse" />
              </div>
              <span className="text-[9px] font-mono text-emerald-900 uppercase tracking-widest font-bold">Secure Connection</span>
            </div>
          </div>
        </footer>

        {/* Global Toast Inspector Panel Overlay */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 min-w-[340px] max-w-[420px] pointer-events-none select-none">
          <AnimatePresence>
            {toasts.map(toast => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 50, scale: 0.95 }}
                className="pointer-events-auto bg-[#070707]/95 border border-zinc-900 rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md flex items-start gap-3.5 hover:border-zinc-850 transition-all cursor-pointer relative overflow-hidden"
                style={{
                  boxShadow: toast.type === 'success' ? '0 10px 30px -10px rgba(71, 178, 117, 0.15)' :
                             toast.type === 'error' ? '0 10px 30px -10px rgba(239, 68, 68, 0.15)' :
                             toast.type === 'warning' ? '0 10px 30px -10px rgba(255, 192, 67, 0.15)' :
                             '0 10px 30px -10px rgba(39, 110, 241, 0.15)'
                }}
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              >
                {/* Accent marker */}
                <div 
                  className={`absolute left-0 top-0 bottom-0 w-1 ${
                    toast.type === 'success' ? 'bg-[#47B275]' :
                    toast.type === 'error' ? 'bg-red-500' :
                    toast.type === 'warning' ? 'bg-[#FFC043]' :
                    'bg-[#276EF1]'
                  }`}
                />
                
                {/* Visual Icon */}
                <div className={`mt-0.5 shrink-0 p-1.5 rounded-lg border ${
                  toast.type === 'success' ? 'text-[#47B275] bg-[#47B275]/10 border-[#47B275]/20' :
                  toast.type === 'error' ? 'text-red-400 bg-red-500/10 border-red-500/25' :
                  toast.type === 'warning' ? 'text-[#FFC043] bg-[#FFC043]/10 border-[#FFC043]/20' :
                  'text-[#276EF1] bg-[#276EF1]/10 border-[#276EF1]/20'
                }`}>
                  {toast.type === 'success' && <CheckCircle2 size={14} />}
                  {toast.type === 'error' && <AlertOctagon size={14} />}
                  {toast.type === 'warning' && <AlertTriangle size={14} />}
                  {toast.type === 'info' && <Bell size={14} />}
                </div>

                <div className="flex-1 space-y-1 text-left">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-white leading-tight flex items-center gap-1.5">
                    {toast.message}
                  </h4>
                  {toast.description && (
                    <p className="text-[10px] text-zinc-400 leading-relaxed font-sans font-medium">
                      {toast.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#276EF1] animate-pulse" />
                    <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-wider">Live SADC Protocol feed</span>
                  </div>
                </div>

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setToasts(prev => prev.filter(t => t.id !== toast.id));
                  }}
                  className="p-1 rounded-lg hover:bg-zinc-900 transition text-zinc-600 hover:text-white"
                >
                  <X size={12} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
