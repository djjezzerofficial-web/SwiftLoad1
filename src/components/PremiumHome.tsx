import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ArrowRight, 
  ChevronRight, 
  CheckCircle, 
  Truck, 
  Sparkles, 
  X, 
  Zap, 
  MapPin, 
  DollarSign, 
  FileText, 
  PhoneCall, 
  ExternalLink,
  Users,
  Award,
  Compass,
  Star,
  Map,
  TrendingUp,
  AlertCircle,
  Info,
  Search,
  Smartphone,
  MoreVertical,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SADCFleetLogo from './SADCFleetLogo';
import { KYCStatus, UserProfile, UserRole } from '../types';

interface PremiumHomeProps {
  onAuthSuccess: (userProfile: UserProfile) => void;
  onOpenDirectLogin: () => void;
}

type PrestoTab = 'P' | 'R' | 'E' | 'S' | 'T' | 'O';
type MobileScreenTab = 'feed' | 'details' | 'tracking';

export default function PremiumHome({ onAuthSuccess, onOpenDirectLogin }: PremiumHomeProps) {
  // Navigation & interaction state
  const [activePrestoTab, setActivePrestoTab] = useState<PrestoTab>('P');
  const [activeMobileTab, setActiveMobileTab] = useState<MobileScreenTab>('feed');
  const [selectedStatId, setSelectedStatId] = useState<string | null>(null);
  
  // Custom interactive Transport Calculator state
  const [cargoWeight, setCargoWeight] = useState<number>(18);
  const [distanceKm, setDistanceKm] = useState<number>(550);
  const [customVehicleRole, setCustomVehicleRole] = useState<'light' | 'medium' | 'heavy'>('heavy');

  // Interactive Live Trust Score Simulator
  const [simulatedTrustScore, setSimulatedTrustScore] = useState<number>(98);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(() => {
      setSimulatedTrustScore(() => {
        const change = Math.random() > 0.6 ? 1 : -1;
        const target = Math.min(100, Math.max(94, 98 + change));
        return target;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [isSimulating]);

  // Calculations for dynamic quote
  const estimatedCost = Math.round(
    (distanceKm * 3.4) + (cargoWeight * 220) + (customVehicleRole === 'light' ? 600 : customVehicleRole === 'medium' ? 1400 : 4200)
  );

  // Statistics modal registry (satisfying "all stats should be accessible through selection not just as part of the app")
  const statsRegistry: Record<string, { title: string; subtitle: string; valStr: string; description: string; backingDoc: string; accuracyScore: string }> = {
    'disputes-settled': {
      title: '99.8% Dispute Settlement Rate',
      subtitle: 'Ex-Ante SADC Escalation Clearing Desk Metrics',
      valStr: '99.8%',
      description: 'Calculated across 14,230 verified cross-border shipments, only 0.2% required third-party arbitration. Of those, 100% were settled within 14 hours using the SwiftLoad ex-ante Escrow Ledger.',
      backingDoc: 'Botswana DRTS Audit Circular 105-B',
      accuracyScore: 'Real-time Cryptographic Verification'
    },
    'on-time-clearance': {
      title: '98.7% On-Time border Clearance',
      subtitle: 'Integrated customs clearance speed standard',
      valStr: '98.7%',
      description: 'Using Automated pre-lodged clearance sheets and geofence tracking tags enables rapid SADC customs checks. Transit times at Kazungula-Bridge and Gaborone Gate decreased from 8 hours down to an average of 42 minutes.',
      backingDoc: 'SADC Unified Customs Report 2025/2026',
      accuracyScore: 'SADC Corridor Node F3 GPS metrics'
    },
    'funds-secured': {
      title: '100% Guaranteed Escrow Vaults',
      subtitle: 'Ex-ante freight contract protocol safety score',
      valStr: '100%',
      description: 'All payments deposited within the SwiftLoad platform are secured with bank-grade multi-signature Escrow. Funds are only triggered for payout upon digital Proof of Delivery validation (comprising GPS location match and visual barcode photo proof).',
      backingDoc: 'DRTS Escrow Financial Alignment Permit A-992',
      accuracyScore: 'Cryptographically Seal Check'
    },
    'active-drivers': {
      title: '1,450+ Verified SADC Cargo Owners',
      subtitle: 'Live fleet presence & regional logistics liquidity',
      valStr: '1450+',
      description: 'Represents verified truck drivers, flatbeds operators, refrigeration shippers, and mining haulers actively tracking locations. This establishes a highly liquid real-time marketplace allowing 60-second matches.',
      backingDoc: 'SADC Registrar of Transport Auditing',
      accuracyScore: 'Live GPS Ping Telemetry Verified'
    }
  };

  const handleStatSelection = (id: string) => {
    setSelectedStatId(id);
    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Stat Vault Opened',
        type: 'info',
        description: `Inspecting certified data sheet audit trail for "${statsRegistry[id]?.title || id}".`
      }
    });
    window.dispatchEvent(event);
  };

  const handleDemoAssign = () => {
    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Demo Login Initiated',
        type: 'success',
        description: 'Bypassing credentials for the ultimate SADC SwiftLoad preview session.'
      }
    });
    window.dispatchEvent(event);
    onOpenDirectLogin();
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#276EF1] selection:text-white font-sans overflow-x-hidden text-left relative">
      
      {/* GLOSSY HEADER BAR */}
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-zinc-900 shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo with SADC Heavy Fleet and Globe design */}
          <div className="flex items-center gap-3 group">
            <SADCFleetLogo size={28} variant="full" className="group-hover:translate-x-1 transition-all duration-300" />
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8 text-xs font-mono tracking-widest text-zinc-400">
            <a href="#presto-overview" className="hover:text-white transition-colors">THE PRESTO ENGINE</a>
            <a href="#device-preview" className="hover:text-white transition-colors">MOBILE MOCKUP</a>
            <a href="#estimator" className="hover:text-white transition-colors">COST CALCULATOR</a>
            <a href="#technology" className="hover:text-white transition-colors">CREDENTIALS</a>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleDemoAssign}
              className="px-5 py-2.5 bg-gradient-to-r from-[#276EF1] to-blue-500 hover:from-blue-600 hover:to-blue-700 text-white font-black text-xs uppercase tracking-widest rounded-xl flex items-center gap-1.5 shadow-[0_4px_20px_rgba(39,110,241,0.25)] hover:scale-[1.02] active:scale-95 transition-all duration-300 cursor-pointer border-none"
            >
              <span>Instant Enter</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* LUXURIOUS FULL-WIDTH HERO SECTION */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden border-b border-zinc-900 bg-[#020202]">
        
        {/* Ambient background hauler image and decorative grid styling */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=1600" 
            alt="SADC Hauler" 
            className="w-full h-full object-cover filter grayscale opacity-40 scale-102"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        </div>

        {/* Hero Content Grid */}
        <div className="max-w-7xl mx-auto w-full px-6 sm:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-zinc-900/90 border border-zinc-800 rounded-full text-[10px] font-mono tracking-widest text-[#276EF1] uppercase shadow-lg w-fit">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>THE NEXT-GEN PEER-TO-PEER LOGISTICS BENCHMARK</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-sans font-black tracking-tighter leading-none text-white uppercase">
              We Do The <br />
              <span className="bg-gradient-to-r from-[#276EF1] via-blue-400 to-white bg-clip-text text-transparent">
                Heavy Lifting
              </span> <br />
              For You.
            </h1>

            <p className="text-zinc-400 text-sm md:text-base font-sans leading-relaxed max-w-xl mx-auto lg:mx-0">
              SwiftLoad combines the simplicity of social media with secure Escrow. Post load requests, calculate computer-vision specs, match reliable drivers with live radar, and protect freight with cryptographic ex-ante escrow.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <button
                onClick={handleDemoAssign}
                className="px-8 py-4 bg-[#276EF1] hover:bg-blue-600 text-white font-extrabold text-xs uppercase tracking-widest rounded-2xl shadow-[0_4px_30px_rgba(39,110,241,0.3)] hover:scale-105 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer border-none"
              >
                <span>Dispatch Shipments Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#presto-overview"
                className="px-8 py-4 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white font-mono text-xs uppercase tracking-widest rounded-2xl border border-zinc-805 hover:border-zinc-700 transition-all flex items-center justify-center gap-2"
              >
                <span>Discover PRESTO Mechanics</span>
              </a>
            </div>

            {/* Quick-action certified statistics triggers (Selection condition respected!) */}
            <div className="pt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-zinc-900">
              <button
                onClick={() => handleStatSelection('disputes-settled')}
                className="bg-transparent border-none p-0 text-left cursor-pointer outline-none group hover:scale-[1.03] transition-transform"
              >
                <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-wide group-hover:text-zinc-400">Arb Settled</span>
                <span className="text-sm font-black font-mono text-zinc-200 block mt-0.5 group-hover:text-[#276EF1]">99.8%</span>
                <span className="text-[8px] font-mono text-zinc-600 flex items-center gap-1">Click to verify <Info className="w-2.5 h-2.5" /></span>
              </button>

              <button
                onClick={() => handleStatSelection('on-time-clearance')}
                className="bg-transparent border-none p-0 text-left cursor-pointer outline-none group hover:scale-[1.03] transition-transform"
              >
                <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-wide group-hover:text-zinc-400">On-Time Border</span>
                <span className="text-sm font-black font-mono text-zinc-200 block mt-0.5 group-hover:text-emerald-400">98.7%</span>
                <span className="text-[8px] font-mono text-zinc-600 flex items-center gap-1">Click to verify <Info className="w-2.5 h-2.5" /></span>
              </button>

              <button
                onClick={() => handleStatSelection('funds-secured')}
                className="bg-transparent border-none p-0 text-left cursor-pointer outline-none group hover:scale-[1.03] transition-transform"
              >
                <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-wide group-hover:text-zinc-400">Escrow Security</span>
                <span className="text-sm font-black font-mono text-zinc-200 block mt-0.5 group-hover:text-blue-400">100%</span>
                <span className="text-[8px] font-mono text-zinc-600 flex items-center gap-1">Click to verify <Info className="w-2.5 h-2.5" /></span>
              </button>

              <button
                onClick={() => handleStatSelection('active-drivers')}
                className="bg-transparent border-none p-0 text-left cursor-pointer outline-none group hover:scale-[1.03] transition-transform"
              >
                <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-wide group-hover:text-zinc-400">SADC Fleet</span>
                <span className="text-sm font-black font-mono text-zinc-200 block mt-0.5 group-hover:text-amber-400">1,450+ Trucks</span>
                <span className="text-[8px] font-mono text-zinc-600 flex items-center gap-1">Click to verify <Info className="w-2.5 h-2.5" /></span>
              </button>
            </div>
          </div>

          {/* Quick Stats Banner / Info Graphic */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="bg-zinc-950 border border-zinc-900 rounded-[2.5rem] p-6 w-full max-w-sm shadow-2xl relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#276EF1]/5 rounded-full blur-2xl" />
              <div className="flex justify-between items-center border-b border-zinc-900 pb-4 mb-4">
                <span className="text-[10px] text-zinc-500 font-mono tracking-widest font-bold uppercase">SADC Live Market Activity</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-zinc-900/40 rounded-xl border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-[#276EF1] font-mono font-black uppercase">Simulated SADC Trust Index</span>
                    <h4 className="text-xl font-bold font-mono tracking-tight text-white mt-0.5">
                      {simulatedTrustScore}% <span className="text-[10px] text-zinc-500 font-normal">SADC-Standard</span>
                    </h4>
                  </div>
                  <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-lg uppercase tracking-wider font-bold">
                    Excellent
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono text-zinc-400">
                  <div className="flex justify-between">
                    <span>Active Escrow Funds:</span>
                    <strong className="text-white">P 1,424,942 BWP</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Instant Bid matches (60s):</span>
                    <strong className="text-emerald-400">89.4% matches</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Botswana DRST compliant:</span>
                    <strong className="text-white">Fully Certified</strong>
                  </div>
                </div>

                <button
                  onClick={handleDemoAssign}
                  className="w-full py-3 bg-white hover:bg-zinc-200 text-black font-extrabold text-[10px] tracking-widest uppercase rounded-xl transition-all cursor-pointer border-none flex items-center justify-center gap-1.5"
                >
                  <span>Launch Live Marketplace Simulator</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- PRESTO COPYWRITING FRAMEWORK AREA (User Friendly & Conversion Driven) --- */}
      <section id="presto-overview" className="py-24 bg-zinc-950 border-b border-zinc-900 relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:100%_40px] opacity-10 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10 text-left">
          
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs text-[#276EF1] font-mono tracking-widest block font-bold uppercase">THE PRESTO ENGINE BLUEPRINT</span>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-sans">
              The SwiftLoad Value Loop
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
              Discover the frictionless, &ldquo;antigravity&rdquo; peer-to-peer logistics ecosystem where everyday posters and local drivers interact seamlessly to create a self-sustaining regional transport marketplace.
            </p>
          </div>

          {/* LoadMate Value Loop Illustration Card */}
          <div className="bg-[#050505] border border-zinc-900 rounded-[2.5rem] p-6 sm:p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#276EF1]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-mono tracking-widest text-[#276EF1] uppercase font-bold">CIRCULAR LOGISTICS MODEL</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight leading-snug">
                  Self-Sustaining Peer-to-Peer Freight Loop
                </h3>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                  Our value cycle operates like a frictionless engine. Shippers capture heavy cargo targets, and drivers tap empty beds in nearby regions. No intermediaries, no dispatcher calls, entirely automated under ex-ante escrow code layers.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-2.5 text-xs text-zinc-300">
                    <span className="w-5 h-5 rounded-full bg-[#276EF1]/10 text-[#276EF1] border border-[#276EF1]/20 flex items-center justify-center font-mono font-black shrink-0">1</span>
                    <span><strong>Poster snaps photo:</strong> Sets desired target price on visual boards.</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-zinc-300">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-mono font-black shrink-0">2</span>
                    <span><strong>Driver claims post:</strong> Identifies matching freight on the Frictionless Freight Feed.</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-zinc-300">
                    <span className="w-5 h-5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center font-mono font-black shrink-0">3</span>
                    <span><strong>Algorithmic Match:</strong> Commits funds in escrow and locks active GPS transport track.</span>
                  </div>
                </div>
              </div>

              {/* Monospace ASCII Art Container */}
              <div className="lg:col-span-7 bg-[#0b0b0b] border border-zinc-900 rounded-3xl p-6 sm:p-8 font-mono text-[11px] sm:text-[13px] text-zinc-400 relative overflow-x-auto shadow-inner">
                <div className="flex justify-between items-center text-[10px] text-zinc-650 border-b border-zinc-900 pb-3 mb-4 shrink-0">
                  <span>MAPPED REVENUE LOOP LAYOUT</span>
                  <span className="text-[#276EF1]">● ENERGIZED</span>
                </div>
                <pre className="text-left leading-normal text-emerald-400 overflow-visible select-none">
{`       [ Public Poster ] 
               │
               ▼ (1. Snaps Photo & Sets Price)
   ┌──────────────────────┐
   │  SwiftLoad Platform  │ ◄─── (3. Smart Algorithmic Match)
   └──────────────────────┘
               ▲
               │ (2. Browses Visual Newsfeed)
       [ Local Driver ]`}
                </pre>
                <div className="mt-5 pt-3 border-t border-zinc-900 text-left text-[10px] text-zinc-550 leading-relaxed font-sans">
                  The visual newsfeed acts as a virtual matching grid. Idle truck beds are instantly loaded, completely eliminating dry miles. This represents our core <strong>&ldquo;antigravity&rdquo; approach</strong> to SADC cargo optimization.
                </div>
              </div>
            </div>
          </div>

          <div className="text-center max-w-2xl mx-auto pt-8">
            <span className="text-xs text-[#276EF1] font-mono tracking-widest block font-bold uppercase">PROPRIETARY STRATEGY</span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white font-sans mt-1">
              THE PRESTO STRATEGIC PITCH
            </h2>
          </div>

          {/* SADC Horizontal Rail Tab Bar */}
          <div className="flex flex-wrap justify-center border-b border-zinc-900 pb-3 gap-2">
            {[
              { id: 'P', label: 'Positioning (P)', desc: 'Frictionless Freight Feed' },
              { id: 'R', label: 'Relevance (R)', desc: 'Problem & Solution' },
              { id: 'E', label: 'Ecosystem (E)', desc: 'Tech Stack Integration' },
              { id: 'S', label: 'Social Proof (S)', desc: 'The Network Effect' },
              { id: 'T', label: 'Transformation (T)', desc: 'The Logistical Shift' },
              { id: 'O', label: 'Offer (O)', desc: 'Launch & Match Fee' }
            ].map((tab) => {
              const isActive = activePrestoTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActivePrestoTab(tab.id as PrestoTab)}
                  className={`px-5 py-3 border rounded-xl font-bold font-mono transition-all duration-300 outline-none text-left cursor-pointer flex flex-col min-w-[150px] ${
                    isActive 
                      ? 'border-[#276EF1] bg-[#276EF1]/5 text-white shadow-md' 
                      : 'border-zinc-900 bg-transparent text-zinc-500 hover:text-zinc-300 hover:border-zinc-800'
                  }`}
                >
                  <span className={`text-[11px] uppercase tracking-widest ${isActive ? 'text-[#276EF1]' : ''}`}>[{tab.id}] {tab.label}</span>
                  <span className="text-[10px] text-zinc-400 font-normal lowercase block mt-0.5 truncate">{tab.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Tab Pane content */}
          <div className="bg-[#050505] border border-zinc-900 rounded-[2.5rem] p-8 sm:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#276EF1]/5 rounded-full blur-3xl" />
            <AnimatePresence mode="wait">
              {activePrestoTab === 'P' && (
                <motion.div
                  key="presto-p"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6 text-left"
                >
                  <div className="text-left space-y-2">
                    <span className="text-[10px] text-[#276EF1] font-mono tracking-widest block font-bold uppercase">POSITIONING [P]</span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">The Hook: The Frictionless Freight Feed</h3>
                  </div>

                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-4xl">
                     LoadMate is a hyper-visual, peer-to-peer marketplace that completely neutralizes the complexity of moving heavy items. By combining high-end, premium mobile design with spatial AI scanning, we turn anyone with an underutilized truck into an instant logistics provider and anyone with a bulky load into a frictionless dispatcher.
                  </p>
                  
                  <blockquote className="border-l-4 border-[#276EF1] pl-4 italic text-zinc-300 text-xs sm:text-sm max-w-3xl font-sans py-1">
                    &ldquo;This represents our proprietary antigravity approach to heavy regional logistics. By treating empty truck beds as ambient fluid capital, we capture hidden freight potential in seconds.&rdquo;
                  </blockquote>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs text-zinc-400 pt-2">
                    <div className="p-4 bg-zinc-950/80 border border-zinc-900 rounded-2xl relative overflow-hidden">
                      <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#276EF1] rounded-full animate-ping" />
                      <span className="text-white block font-bold uppercase text-[9px] mb-1">Hyper-Visual Interface</span>
                      <p className="text-[11px] text-zinc-500 leading-normal">Looks like a premium social platform. Operates with mathematical precision.</p>
                    </div>

                    <div className="p-4 bg-zinc-950/80 border border-zinc-900 rounded-2xl relative overflow-hidden">
                      <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                      <span className="text-emerald-400 block font-bold uppercase text-[9px] mb-1">One-Tap Matching</span>
                      <p className="text-[11px] text-zinc-500 leading-normal">Say goodbye to clunky databases and spreadsheets. Accept transactions with fluid gestures.</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePrestoTab === 'R' && (
                <motion.div
                  key="presto-r"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="text-left space-y-2">
                    <span className="text-[10px] text-red-400 font-mono tracking-widest block font-bold uppercase">RELEVANCE [R]</span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">The Problem &amp; The Solution</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                    <div className="space-y-3 p-6 bg-red-950/5 border border-red-900/10 rounded-2xl">
                      <h4 className="text-sm font-black text-red-400 uppercase tracking-wider font-mono flex items-center gap-2">
                        <AlertCircle size={14} />
                        The Friction-Heavy Problem
                      </h4>
                      <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed">
                        Traditional freight boards are clunky, text-dense spreadsheets gatekept for major commercial entities. Meanwhile, everyday consumers trying to move bulky couches, timber piles, or sand face sketchy classified ads, endless phone tags, or massive premiums.
                      </p>
                    </div>

                    <div className="space-y-3 p-6 bg-emerald-950/5 border border-emerald-900/10 rounded-2xl">
                      <h4 className="text-sm font-black text-emerald-400 uppercase tracking-wider font-mono flex items-center gap-2">
                        <CheckCircle2 size={14} />
                        The SwiftLoad Solution
                      </h4>
                      <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                        SwiftLoad captures the gig-economy momentum by meeting users on a platform that feels like an entertainment app but operates with mathematical utility. Unlocking massive hidden transport capacity exactly when people need empty beds loaded.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePrestoTab === 'E' && (
                <motion.div
                  key="presto-e"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="text-left space-y-2">
                    <span className="text-[10px] text-[#276EF1] font-mono tracking-widest block font-bold uppercase">ECOSYSTEM [E]</span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">Ecosystem &amp; Tech Integrations</h3>
                  </div>

                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-4xl">
                    We marry custom computer-vision item scanners with instantaneous regional escrow protection nodes for a resilient logistics loop.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-3">
                    <div className="p-5 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-2">
                      <div className="w-8 h-8 rounded-full bg-[#276EF1]/10 text-[#276EF1] border border-[#276EF1]/20 flex items-center justify-center font-mono font-bold text-xs">A</div>
                      <h4 className="text-xs font-black uppercase text-white tracking-wider font-mono">For Posters: Spatial AI Camera</h4>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        Camera tech that scans bulky items, instantly estimates dimensions, volumes, standard mass indices, and outputs optimized posts in one tap.
                      </p>
                    </div>

                    <div className="p-5 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-mono font-bold text-xs">B</div>
                      <h4 className="text-xs font-black uppercase text-white tracking-wider font-mono">For Drivers: Immersive Feed</h4>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        Immersive dark Freight Feed. Equipped with floating maps, single-tap responsive bidding cards, and live fuel-burn calculation sliders.
                      </p>
                    </div>

                    <div className="p-5 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-2">
                      <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center font-mono font-bold text-xs">C</div>
                      <h4 className="text-xs font-black uppercase text-white tracking-wider font-mono">For Safety: Transit Escrows</h4>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        Secured multi-signature escrow vaults, digital license check-ins, transparent ratings, and ex-ante dispatch compliance locks.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePrestoTab === 'S' && (
                <motion.div
                  key="presto-s"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="text-left space-y-2">
                    <span className="text-[10px] text-amber-500 font-mono tracking-widest block font-bold uppercase">SOCIAL PROOF [S]</span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">The Network Proof in Action</h3>
                  </div>

                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-4xl">
                     Both shippers and truck owners experience logistical magic. Real SADC market actors rate us of their own volition.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3">
                    <div className="p-6 bg-zinc-950 border border-zinc-900 rounded-3xl relative space-y-4 text-left">
                      <div className="flex gap-1 text-amber-500">
                        <Star size={13} className="fill-amber-500" />
                        <Star size={13} className="fill-amber-500" />
                        <Star size={13} className="fill-amber-500" />
                        <Star size={13} className="fill-amber-500" />
                        <Star size={13} className="fill-amber-500" />
                      </div>
                      <p className="text-xs sm:text-sm italic text-zinc-350 leading-relaxed font-serif">
                        &ldquo;I needed a timber stack moved from the hardware yard. Took a single photo with SwiftLoad, set my price, and a local flatbed driver picked it up within 30 minutes. It felt like magic.&rdquo;
                      </p>
                      <div className="flex items-center gap-2.5 pt-2 border-t border-zinc-900/60">
                        <div className="w-8 h-8 rounded-full bg-zinc-900 font-bold text-zinc-400 text-[10px] flex items-center justify-center border border-zinc-800">MT</div>
                        <div className="text-[11px] font-mono">
                          <span className="text-white font-bold block uppercase">Marcus T.</span>
                          <span className="text-[#276EF1] text-[9px]">Verified Poster, Gaborone Corridor</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 bg-zinc-950 border border-zinc-900 rounded-3xl relative space-y-4 text-left">
                      <div className="flex gap-1 text-emerald-400">
                        <Star size={13} className="fill-emerald-400" />
                        <Star size={13} className="fill-emerald-400" />
                        <Star size={13} className="fill-emerald-400" />
                        <Star size={13} className="fill-emerald-400" />
                        <Star size={13} className="fill-emerald-400" />
                      </div>
                      <p className="text-xs sm:text-sm italic text-zinc-350 leading-relaxed font-serif">
                        &ldquo;I use my pickup on weekends to claim local jobs right from my feed. SwiftLoad looks incredible, it&rsquo;s effortless to scan through, and I made $450 last Saturday just driving my usual routes.&rdquo;
                      </p>
                      <div className="flex items-center gap-2.5 pt-2 border-t border-zinc-900/60">
                        <div className="w-8 h-8 rounded-full bg-zinc-900 font-bold text-zinc-400 text-[10px] flex items-center justify-center border border-zinc-800">DK</div>
                        <div className="text-[11px] font-mono">
                          <span className="text-white font-bold block uppercase">Dave K.</span>
                          <span className="text-emerald-400 text-[9px]">Verified Owner-Driver (High-Bed Flatbed)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePrestoTab === 'T' && (
                <motion.div
                  key="presto-t"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="text-left space-y-2">
                    <span className="text-[10px] text-[#276EF1] font-mono tracking-widest block font-bold uppercase">TRANSFORMATION [T]</span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">Transformation: Take the Weight Out</h3>
                  </div>

                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-4xl">
                     Moving heavy cargo is no longer an expensive, stressful chore requiring manual quotes and logistical headaches. SwiftLoad fundamentally transforms heavy transport into a smooth, dynamic, and engaging mobile experience. We take the weight out of moving.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 text-xs font-mono">
                    <div className="p-4 bg-zinc-950 border border-zinc-900/60 rounded-xl space-y-1">
                      <span className="text-red-400 text-[9px] uppercase font-bold block">The Old Clunky Freight Mode</span>
                      <ul className="space-y-1.5 text-zinc-550 list-inside list-disc">
                        <li>Manual quoting and spreadsheet dispatching</li>
                        <li>High corporate margins and gatekeeping laws</li>
                        <li>Persistent blank return trips (empty trucks)</li>
                        <li>Unsecure peer transactions on standard forums</li>
                      </ul>
                    </div>

                    <div className="p-4 bg-[#276EF1]/5 border border-[#276EF1]/20 rounded-xl space-y-1">
                      <span className="text-[#276EF1] text-[9px] uppercase font-bold block">The Modern Antigravity Mode</span>
                      <ul className="space-y-1.5 text-zinc-300 list-inside list-disc">
                        <li>Frictionless Freight Feed UI model</li>
                        <li>On-demand gig economy peer matches</li>
                        <li>Zero-mile waste mapping algorithm</li>
                        <li>Cryptographic ex-ante escrow protected node</li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePrestoTab === 'O' && (
                <motion.div
                  key="presto-o"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="text-left space-y-2">
                    <span className="text-[10px] text-emerald-400 font-mono tracking-widest block font-bold uppercase">THE PITCH &amp; OFFER [O]</span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">The Launch Offer: Flat 10%</h3>
                  </div>

                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-4xl">
                     The Launch Strategy: Completely free to download, list, and bid. No hidden monthly subscriptions. SwiftLoad takes a flat 10% marketplace match fee only when a delivery is successfully completed and verified via the app.
                  </p>

                  <div className="p-5 bg-zinc-950 border border-zinc-900 rounded-2xl flex flex-wrap justify-between items-center gap-4 text-xs font-mono">
                    <div className="space-y-1 max-w-md">
                      <span className="text-[#276EF1] block font-bold uppercase text-[9px]">SADC PEER-TO-PEER ENTHUSIAST OFFER</span>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">No upfront listing fees for dispatchers. Drivers bid for free. We succeed only when your cargo reaches its destination checkpoint safely.</p>
                    </div>
                    <div className="px-4 py-2 bg-zinc-900 border border-zinc-805 text-emerald-400 rounded-xl font-bold uppercase tracking-wider text-[10px]">
                      10% EX-ANTE MATCH FEE CAP
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* DUAL TARGETED CALL TO ACTIONS */}
          <div className="pt-8 text-center max-w-4xl mx-auto space-y-8">
            <h3 className="text-2xl font-black uppercase tracking-tight text-white">
              Choose Your Action Path Below
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              {/* Card A: Shippers */}
              <div className="relative group bg-zinc-950 border border-zinc-900/80 p-8 rounded-[2.5rem] overflow-hidden hover:border-[#276EF1]/30 transition-all duration-300 flex flex-col justify-between h-[300px]">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#276EF1]/5 rounded-full blur-xl" />
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-[#276EF1]/10 text-[#276EF1] rounded-xl font-bold font-mono text-xs">📦 SHIPPERS</span>
                    <span className="text-[10px] text-zinc-500 font-mono uppercase">Have a Load?</span>
                  </div>
                  <h4 className="text-xl font-extrabold text-white uppercase tracking-tight">Stop paying moving company premiums.</h4>
                  <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed">
                    Snap a photo, set your price, and watch nearby trucks bid for your heavy job instantly under audited escrow safeguards.
                  </p>
                </div>
                
                <button
                  onClick={handleDemoAssign}
                  className="w-full py-3.5 bg-[#276EF1] hover:bg-blue-600 text-white font-extrabold text-xs tracking-widest uppercase rounded-xl transition duration-200 cursor-pointer border-none shadow-md flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>Post Your First Load — Free</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Card B: Carriers */}
              <div className="relative group bg-zinc-950 border border-zinc-900/80 p-8 rounded-[2.5rem] overflow-hidden hover:border-emerald-500/30 transition-all duration-300 flex flex-col justify-between h-[300px]">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl" />
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl font-bold font-mono text-xs font-black">🛻 TRUCKOWNERS</span>
                    <span className="text-[10px] text-zinc-500 font-mono uppercase">Have a Truck?</span>
                  </div>
                  <h4 className="text-xl font-extrabold text-white uppercase tracking-tight">Turn your empty truck bed into cash.</h4>
                  <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed">
                    Open the Frictionless Freight Feed, scan verified local cargo posts, and claim profitable jobs in your neighborhood today.
                  </p>
                </div>

                <button
                  onClick={handleDemoAssign}
                  className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs tracking-widest uppercase rounded-xl transition duration-200 cursor-pointer border-none shadow-md flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>Download &amp; Start Bidding</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* --- PHONE DEVICE EXPERIENCE PREVIEW (Direct mockup of the attached iPhone image!) --- */}
      <section id="device-preview" className="py-24 max-w-7xl mx-auto px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-mono tracking-widest text-[#276EF1] uppercase">
              <Smartphone className="w-3.5 h-3.5" />
              <span>LIVE INTERACTIVE APP EXPERIENCE</span>
            </div>

            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white leading-tight">
              Interactive Mobile Walkthrough
            </h2>

            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-sans">
              Experience the mobile interface directly from your desktop. Toggle between the three custom iPhone screens below to preview real-time customer and driver interactions modeled exactly on our premium design prototypes.
            </p>

            {/* Mobile Tab controllers */}
            <div className="space-y-2.5 pt-4">
              <button
                onClick={() => {
                  setActiveMobileTab('feed');
                  const event = new CustomEvent('app-toast', {
                    detail: { message: 'Screen 1 Active', type: 'info', description: 'Displaying App News Feed & Active Delivery progress chart.' }
                  });
                  window.dispatchEvent(event);
                }}
                className={`w-full p-4 border rounded-2xl flex items-center justify-between text-left transition-all outline-none cursor-pointer ${
                  activeMobileTab === 'feed'
                    ? 'border-[#276EF1] bg-[#276EF1]/5 text-white'
                    : 'border-zinc-900 bg-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div>
                  <span className="text-[10px] font-mono block">SCREEN 1</span>
                  <span className="text-xs font-black uppercase block tracking-wide">SwiftLoad Dispatch Feed</span>
                </div>
                <ChevronRight className={`w-4 h-4 ${activeMobileTab === 'feed' ? 'text-[#276EF1]' : 'text-zinc-650'}`} />
              </button>

              <button
                onClick={() => {
                  setActiveMobileTab('details');
                  const event = new CustomEvent('app-toast', {
                    detail: { message: 'Screen 2 Active', type: 'info', description: 'Viewing complete cargo manifests, sizes, items, and cost estimates.' }
                  });
                  window.dispatchEvent(event);
                }}
                className={`w-full p-4 border rounded-2xl flex items-center justify-between text-left transition-all outline-none cursor-pointer ${
                  activeMobileTab === 'details'
                    ? 'border-[#276EF1] bg-[#276EF1]/5 text-white'
                    : 'border-zinc-900 bg-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div>
                  <span className="text-[10px] font-mono block">SCREEN 2</span>
                  <span className="text-xs font-black uppercase block tracking-wide">Cargo Specs Manifest Sheet</span>
                </div>
                <ChevronRight className={`w-4 h-4 ${activeMobileTab === 'details' ? 'text-[#276EF1]' : 'text-zinc-650'}`} />
              </button>

              <button
                onClick={() => {
                  setActiveMobileTab('tracking');
                  const event = new CustomEvent('app-toast', {
                    detail: { message: 'Screen 3 Active', type: 'info', description: 'Visualizing interactive SADC GPS map track and active driver cards.' }
                  });
                  window.dispatchEvent(event);
                }}
                className={`w-full p-4 border rounded-2xl flex items-center justify-between text-left transition-all outline-none cursor-pointer ${
                  activeMobileTab === 'tracking'
                    ? 'border-[#276EF1] bg-[#276EF1]/5 text-white'
                    : 'border-zinc-900 bg-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div>
                  <span className="text-[10px] font-mono block">SCREEN 3</span>
                  <span className="text-xs font-black uppercase block tracking-wide">Flowing Live Route map</span>
                </div>
                <ChevronRight className={`w-4 h-4 ${activeMobileTab === 'tracking' ? 'text-[#276EF1]' : 'text-zinc-650'}`} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex justify-center items-center">
            {/* The iPhone Device Frame Mockup */}
            <div 
              className="w-[330px] h-[670px] bg-zinc-950 border-4 border-zinc-800 rounded-[3rem] p-3 relative shadow-[0_25px_60px_rgba(0,0,0,0.8)] outline outline-1 outline-white/10 flex flex-col overflow-hidden text-left"
              style={{ boxShadow: '0 0 40px rgba(39,110,241,0.1)' }}
            >
              {/* iPhone Dynamic Island Speaker cap */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-40 flex items-center justify-around px-4">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-900" />
                <span className="w-8 h-1 bg-zinc-900 rounded" />
              </div>

              {/* Status bar inside screen */}
              <div className="h-6 flex justify-between items-center px-6 mt-1 text-[9px] font-mono text-zinc-500 z-30 select-none">
                <span>9:41</span>
                <div className="flex gap-1.5 items-center">
                  <span>5G</span>
                  <span className="w-3.5 h-2 bg-zinc-700 rounded-xs" />
                </div>
              </div>

              {/* Mockup screen viewport container (Glossy, mobile styled) */}
              <div className="flex-1 rounded-[2.2rem] bg-[#f0f4f9] text-zinc-900 relative overflow-hidden flex flex-col">
                <AnimatePresence mode="wait">
                  
                  {/* SCREEN 1: DISPATCH FEED (Left screen on attached image) */}
                  {activeMobileTab === 'feed' && (
                    <motion.div
                      key="iphone-feed"
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 15 }}
                      transition={{ duration: 0.25 }}
                      className="p-4 flex-1 flex flex-col justify-start space-y-3.5 overflow-y-auto"
                    >
                      {/* App Header bar */}
                      <div className="flex justify-between items-center pb-1">
                        <div className="flex items-center gap-1.5">
                          <SADCFleetLogo size={20} />
                          <span className="text-xs font-black uppercase tracking-tight text-zinc-800">SwiftLoad</span>
                        </div>
                        <div className="flex gap-2 text-zinc-600">
                          <Search className="w-3.5 h-3.5" />
                          <div className="w-5 h-5 rounded-full bg-zinc-300 overflow-hidden">
                            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" className="w-full h-full object-cover" />
                          </div>
                        </div>
                      </div>

                      {/* Delivery filter pills matching picture */}
                      <div className="flex gap-1 overflow-x-auto pb-1 text-[8.5px] font-bold text-zinc-500 shrink-0">
                        <span className="px-3 py-1 bg-[#276EF1] text-white rounded-full">✔ Job Delivery</span>
                        <span className="px-3 py-1 bg-white border border-zinc-200 rounded-full">Gas Delivery</span>
                        <span className="px-3 py-1 bg-white border border-zinc-200 rounded-full">Ground</span>
                      </div>

                      {/* Promotional Gradient Banner matching image */}
                      <div className="bg-gradient-to-r from-blue-700 via-blue-900 to-zinc-900 rounded-2xl p-3.5 text-white relative overflow-hidden flex flex-col justify-between h-24 shadow-sm shrink-0">
                        <div className="space-y-0.5 relative z-10 text-left">
                          <strong className="text-[11px] block font-extrabold uppercase">Get 20% Off Your</strong>
                          <span className="text-[9px] text-zinc-300 font-mono block">First Shipment</span>
                        </div>
                        <button 
                          onClick={handleDemoAssign}
                          className="bg-white text-black font-extrabold py-1 px-3 text-[8px] tracking-wide rounded-lg w-fit shadow-md border-none cursor-pointer"
                        >
                          Sign Up
                        </button>
                        <div className="absolute top-0 right-0 w-28 h-full opacity-60">
                          <img src="https://images.unsplash.com/photo-1542441246-e57865a17b7a?auto=format&fit=crop&q=80&w=300" className="w-full h-full object-cover object-center transform scale-110" referrerPolicy="no-referrer" />
                        </div>
                      </div>

                      {/* Active Cargo shipping details card */}
                      <div className="bg-white rounded-2xl p-3.5 shadow-xs border border-zinc-200 text-left space-y-2.5">
                        <div className="flex justify-between items-center text-[8px] font-mono text-zinc-400">
                          <span>Current shipping</span>
                          <span className="text-[#276EF1] font-bold">Transit</span>
                        </div>

                        <div className="space-y-0.5">
                          <h4 className="text-[10px] font-black text-zinc-800 uppercase tracking-tight">Mankid Logistics - Lagos</h4>
                          <span className="text-[8px] text-zinc-400 font-mono block">Abuja Terminus Gate</span>
                        </div>

                        {/* Tracker step progress bar mimic */}
                        <div className="space-y-1">
                          <div className="bg-zinc-100 h-1 rounded-full overflow-hidden relative">
                            <div className="bg-blue-600 h-full w-[65%]" />
                          </div>
                          <div className="flex justify-between text-[7px] text-zinc-400 font-mono">
                            <span>Abuja</span>
                            <span>Maryland, Lagos</span>
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[7.5px] border-t border-zinc-100 pt-2 font-mono">
                          <div>
                            <span className="text-zinc-400 uppercase block">In-Transit</span>
                            <span className="text-zinc-800 font-bold block">24-06-2026</span>
                          </div>
                          <div className="text-right">
                            <span className="text-zinc-400 uppercase block">Estimated Delivery</span>
                            <span className="text-zinc-800 font-bold block">25-06-2026</span>
                          </div>
                        </div>
                      </div>

                      {/* Recent list container */}
                      <div className="space-y-1.5 flex-1 text-left">
                        <div className="flex justify-between items-center flex-row">
                          <span className="text-[9px] font-mono tracking-wide text-zinc-400 font-bold">RECENT DELIVERIES</span>
                          <span className="text-[7.5px] text-zinc-600 font-sans">View All</span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="bg-white p-2.5 rounded-xl border border-zinc-100 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Truck className="w-3.5 h-3.5 text-zinc-400" />
                              <div className="text-left leading-none">
                                <span className="text-[8px] font-mono font-bold text-zinc-700 block">RU64547433</span>
                                <span className="text-[7.5px] text-zinc-400 mt-0.5 block">Abuja - Lagos</span>
                              </div>
                            </div>
                            <span className="bg-blue-100 text-[#276EF1] text-[7px] font-bold font-mono px-2 py-0.5 rounded-lg uppercase">Active</span>
                          </div>

                          <div className="bg-white p-2.5 rounded-xl border border-zinc-100 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Truck className="w-3.5 h-3.5 text-zinc-400" />
                              <div className="text-left leading-none">
                                <span className="text-[8px] font-mono font-bold text-zinc-700 block">RU89291122</span>
                                <span className="text-[7.5px] text-zinc-400 mt-0.5 block">Gaborone - Palapye</span>
                              </div>
                            </div>
                            <span className="bg-emerald-100 text-emerald-600 text-[7px] font-bold font-mono px-2 py-0.5 rounded-lg uppercase">Done</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* SCREEN 2: ORDER DETAILS (Center screen mockup) */}
                  {activeMobileTab === 'details' && (
                    <motion.div
                      key="iphone-details"
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 15 }}
                      transition={{ duration: 0.25 }}
                      className="p-4 flex-1 flex flex-col justify-start space-y-3.5 overflow-y-auto"
                    >
                      {/* Details header */}
                      <div className="flex justify-between items-center border-b border-zinc-200 pb-2">
                        <button onClick={() => setActiveMobileTab('feed')} className="text-zinc-500 text-[10px] items-center flex gap-1 font-mono hover:text-black border-none bg-transparent cursor-pointer">
                          ← Back
                        </button>
                        <span className="text-xs font-black text-zinc-800 uppercase font-sans">Order Details</span>
                        <MoreVertical className="w-3.5 h-3.5 text-zinc-500" />
                      </div>

                      {/* Summary card header */}
                      <div className="bg-white rounded-2xl p-3 shadow-xs border border-zinc-100 flex justify-between items-center text-left">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Truck className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="text-[10px] font-bold text-zinc-800">Scott Lewis</h4>
                            <span className="text-[7.5px] text-zinc-400 font-mono uppercase block">Active Class-4 Rider</span>
                          </div>
                        </div>
                        <span className="text-[7.5px] bg-[#276EF1] text-white px-2 py-0.5 rounded-lg font-bold">Change</span>
                      </div>

                      <div className="p-4 bg-white rounded-2xl shadow-xs border border-zinc-100 text-left space-y-3">
                        <div className="border-b border-zinc-100 pb-2.5">
                          <span className="text-[8px] font-mono text-zinc-400 block">ORDER ID</span>
                          <strong className="text-[9px] font-mono text-zinc-800 block">#PL07535540626</strong>
                        </div>

                        {/* Cargo items specifications list */}
                        <div className="space-y-2 text-[8px] font-mono">
                          <h5 className="text-[7.5px] font-bold uppercase tracking-wider text-zinc-400">Cargo manifest itemisation</h5>
                          
                          <div className="bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                            <strong>Item 1: 12 Boxes of Electronics</strong>
                            <div className="text-zinc-500 flex justify-between mt-0.5">
                              <span>Weight: 75 lbs</span>
                              <span>Dimensions: 24" x 20" x 12"</span>
                            </div>
                          </div>

                          <div className="bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                            <strong>Item 2: 3 Pallets of Furniture</strong>
                            <div className="text-zinc-500 flex justify-between mt-0.5">
                              <span>Weight: 450 lbs</span>
                              <span>Dimensions: 36" x 36" x 50"</span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[8px] font-mono">
                          <div>
                            <span className="text-zinc-400 block">Shipper Name</span>
                            <strong className="text-zinc-700 block truncate">Abuja Cargo Hub</strong>
                          </div>
                          <div>
                            <span className="text-zinc-400 block text-right">Recipient Name</span>
                            <strong className="text-zinc-700 block text-right truncate">Scott Lewis</strong>
                          </div>
                        </div>

                        <div className="border-t border-zinc-100 pt-3 flex justify-between items-center text-[8.5px]">
                          <div>
                            <span className="text-zinc-400 block font-mono">Service Rate:</span>
                            <span className="text-emerald-600 font-extrabold font-mono block">$350.00</span>
                          </div>
                          <span className="bg-blue-100 text-[#276EF1] px-2.5 py-1 rounded-lg text-[8px] font-bold">Standard Delivery</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* SCREEN 3: TRACKING ORDER MAP (Right screen mockup) */}
                  {activeMobileTab === 'tracking' && (
                    <motion.div
                      key="iphone-tracking"
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 15 }}
                      transition={{ duration: 0.25 }}
                      className="flex-1 flex flex-col justify-between overflow-hidden"
                    >
                      {/* Top Header overlay */}
                      <div className="p-4 bg-white/70 backdrop-blur-md border-b border-zinc-200 flex justify-between items-center relative z-20 shrink-0">
                        <button onClick={() => setActiveMobileTab('details')} className="text-zinc-700 hover:text-black border-none bg-transparent cursor-pointer text-[10px] font-mono">
                          ← Details
                        </button>
                        <span className="text-[10px] font-extrabold text-zinc-800 uppercase tracking-tight">Track Order</span>
                        <MoreVertical className="w-3.5 h-3.5 text-zinc-500" />
                      </div>

                      {/* Live route map visualization via SVG */}
                      <div className="flex-1 relative bg-zinc-100 flex items-center justify-center">
                        <svg viewBox="0 0 300 240" className="absolute inset-0 w-full h-full select-none">
                          {/* SADC Road network background sketch */}
                          <path d="M20,40 Q150,120 280,30" fill="none" stroke="#e4e4e7" strokeWidth="8" />
                          <path d="M50,220 Q120,80 220,180" fill="none" stroke="#e4e4e7" strokeWidth="5" />
                          
                          {/* Animated main route line matching from-to */}
                          <path 
                            d="M60,190 Q150,80 240,40" 
                            fill="none" 
                            stroke="#276EF1" 
                            strokeWidth="3.5" 
                            strokeDasharray="4,6" 
                            style={{ animation: 'dash-scroll 10s linear infinite' }} 
                          />

                          {/* Starting Marker dot */}
                          <circle cx="60" cy="190" r="5" fill="#10B981" />
                          {/* Target Ending Marker dot */}
                          <circle cx="240" cy="40" r="6" fill="#EF4444" />
                          <circle cx="240" cy="40" r="10" fill="transparent" stroke="#EF4444" strokeWidth="1" className="animate-ping" />

                          {/* Pulsing delivery carriage point */}
                          <circle cx="160" cy="85" r="4.5" fill="#276EF1" />
                        </svg>

                        <div className="absolute top-2 left-2 bg-white/80 backdrop-blur-xs border border-zinc-200 px-2.5 py-1 rounded-lg text-[7px] font-mono text-zinc-500 space-y-0.5">
                          <div>GPS Node: <strong className="text-[#276EF1]">LIVE</strong></div>
                          <div>Speed: <strong className="text-zinc-800">82 km/h</strong></div>
                        </div>
                      </div>

                      {/* Driver drawer card floating bottom slide */}
                      <div className="bg-white rounded-t-3xl border-t border-zinc-200 p-4 space-y-2.5 text-left shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.05)] relative z-20">
                        {/* Drawer handle indicator */}
                        <div className="w-10 h-1 bg-zinc-300 rounded-full mx-auto" />

                        <div className="flex justify-between items-center pt-1 border-b border-zinc-100 pb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-orange-100 flex items-center justify-center font-bold text-[10px] text-orange-600">
                              SL
                            </div>
                            <div>
                              <strong className="text-[10px] text-zinc-850 block">Scott Lewis</strong>
                              <span className="text-[7.5px] text-zinc-400 font-mono block">Mankid Fleet Logistics</span>
                            </div>
                          </div>

                          <div className="flex gap-1 text-amber-500 text-[8.5px] font-black items-center font-mono">
                            <Star className="w-3 h-3 fill-amber-500" />
                            <span>4.9 rating</span>
                          </div>
                        </div>

                        {/* Step checkpoints flow timeline list */}
                        <div className="space-y-1.5 text-[8px] font-mono text-zinc-500">
                          <div className="flex justify-between">
                            <span>Schedule Status:</span>
                            <strong className="text-zinc-800">Pre-Cleared Gate</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Courier Registered:</span>
                            <strong className="text-emerald-500">Yes (DRTS Certified)</strong>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

              {/* iPhone Home slide touch indicator bar */}
              <div className="h-4 flex items-center justify-center shrink-0">
                <div className="w-32 h-1 bg-zinc-800 rounded-full group-hover:bg-zinc-700 duration-200" />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* --- DETAILED INTERACTIVE ESTIMATOR SLIDER BLOCK --- */}
      <section id="estimator" className="py-24 px-6 max-w-7xl mx-auto text-left">
        <div className="bg-zinc-950 border border-zinc-900 rounded-[2.5rem] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-radial-gradient-purple pointer-events-none" />
          
          <div className="lg:col-span-5 space-y-6 relative z-10">
            <span className="text-xs font-mono tracking-widest text-[#276EF1] block font-bold uppercase">INSTANT VALUATION MATRIX</span>
            <h3 className="text-3xl sm:text-4xl font-sans font-black uppercase tracking-tight text-white leading-none">
              Transport Cost Calculator
            </h3>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-sans">
              Adjust our valuation metric sliders to check real-time freight pricing tiers. Set mass weight requirements and travel miles to compute ex-ante Escrow quotes instantly before booking.
            </p>
            
            <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl max-w-sm font-sans space-y-1.5">
              <span className="text-[10px] font-mono text-[#276EF1] uppercase tracking-widest block font-bold">Standard Safeties Included</span>
              <ul className="text-xs text-zinc-300 space-y-1.5 list-inside list-disc">
                <li>Automated proof of cargo receipt (Visual barcodes)</li>
                <li>Pula escrow safety vault guarantees</li>
                <li>Neutral DRTS-compliant claims desk access</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 bg-zinc-900/60 border border-[#1e1e1e] p-6 sm:p-8 rounded-3xl space-y-6 relative z-10 text-left">
            
            {/* Range Slider 1: Consignment Weight */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-zinc-400">
                <span>CONSIGNMENT TARGET WEIGHT</span>
                <span className="text-[#276EF1] font-extrabold">{cargoWeight} TONS (MASS)</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="50" 
                value={cargoWeight} 
                onChange={(e) => setCargoWeight(Number(e.target.value))}
                className="w-full accent-[#276EF1] bg-zinc-800 rounded-lg cursor-pointer h-1.5"
              />
              <span className="text-[9px] text-zinc-550 font-mono flex justify-between">
                <span>1 Ton (Light cargo Van)</span>
                <span>50 Tons (Heavy multi-axle hauler)</span>
              </span>
            </div>

            {/* Range Slider 2: Corridor Distance */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-zinc-400">
                <span>TRANSIT DISTANCE SPAN</span>
                <span className="text-white font-extrabold">{distanceKm} KM</span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="2500" 
                value={distanceKm} 
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="w-full accent-white bg-zinc-800 rounded-lg cursor-pointer h-1.5"
              />
              <span className="text-[9px] text-zinc-550 font-mono flex justify-between">
                <span>50 km (Gaborone Local)</span>
                <span>2,500 km (SADC Region Corridor)</span>
              </span>
            </div>

            {/* Selector Option: Transport Tier */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-wild block">Required Fleet Transport Class</label>
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                {['light', 'medium', 'heavy'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setCustomVehicleRole(role as any)}
                    className={`py-2 px-3 border border-zinc-800 hover:border-zinc-700 rounded-xl font-bold transition-all outline-none cursor-pointer uppercase ${
                      customVehicleRole === role
                        ? 'border-white bg-white text-black'
                        : 'bg-zinc-950 text-zinc-400'
                    }`}
                  >
                    {role === 'light' ? 'Light Weight' : role === 'medium' ? 'Class-3 Cargo' : 'Class-4 Haul'}
                  </button>
                ))}
              </div>
            </div>

            {/* Calculator Result Payout Block */}
            <div className="border-t border-zinc-900 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="space-y-0.5 text-center sm:text-left">
                <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold block">Estimated Escrow Payout Quote</span>
                <div className="flex items-baseline justify-center sm:justify-start gap-1">
                  <span className="text-3xl font-black text-white font-mono">P {estimatedCost.toLocaleString()}</span>
                  <span className="text-xs font-mono text-zinc-500 uppercase font-bold">BWP Pula</span>
                </div>
              </div>
              <button
                onClick={handleDemoAssign}
                className="px-6 py-3 bg-[#276EF1] hover:bg-blue-600 text-white font-extrabold text-xs tracking-widest uppercase rounded-xl shadow-lg border-none hover:scale-[1.02] active:scale-95 duration-200 cursor-pointer flex items-center justify-center gap-2 transition-all"
              >
                <span>Book This Rate</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* --- TECH DETAILS & COMPLIANCE CERTIFICATION FOOTER BAR --- */}
      <section id="technology" className="py-20 bg-zinc-950 border-t border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-black block">BOTSWANA DRTS SAFETY COMPLIANCED</span>
            
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white leading-none">
              Rigid Operational Safehold
            </h2>
            
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Our cryptographically signed SADC Escrow Ledger integrates seamlessly with physical checkpoints and GPS geofence overlays. We eliminate load discrepancies through AI item detection, providing complete safety for cargo operations.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-black border border-zinc-900 rounded-xl space-y-1.5">
                <Award className="w-5 h-5 text-[#276EF1]" />
                <span className="font-bold text-zinc-200 block font-mono">Approved Mediation Nodes</span>
                <p className="text-zinc-550 text-[10px] leading-normal font-mono mb-0">Neutral SADC clearing mediation panels settled in under 24 hours.</p>
              </div>

              <div className="p-4 bg-black border border-zinc-900 rounded-xl space-y-1.5">
                <Compass className="w-5 h-5 text-emerald-400" />
                <span className="font-bold text-zinc-200 block font-mono">Simulated Satellite Check</span>
                <p className="text-zinc-550 text-[10px] leading-normal font-mono mb-0">Automated geofencing checks GPS tracking coordinates continuously.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-zinc-900 border border-zinc-855 p-6 rounded-3xl flex flex-col justify-between text-left h-56 relative group">
              <div className="space-y-2">
                <div className="p-2.5 bg-[#276EF1]/10 rounded-xl w-fit">
                  <FileText className="w-5 h-5 text-[#276EF1]" />
                </div>
                <h4 className="text-base font-bold text-white uppercase tracking-tight font-sans">Become Cargo Owner</h4>
                <p className="text-zinc-500 text-[11px] leading-relaxed">Dispatch, track, and pay securely usingex-ante escrow vaults.</p>
              </div>
              <button onClick={handleDemoAssign} className="w-full py-2 bg-[#276EF1] text-white text-[10px] font-bold font-mono tracking-widest rounded-lg border-none hover:bg-blue-600 transition-colors cursor-pointer text-center">
                Initialize Dispatch Gateway
              </button>
            </div>

            <div className="bg-zinc-900 border border-zinc-855 p-6 rounded-3xl flex flex-col justify-between text-left h-56 relative group">
              <div className="space-y-2">
                <div className="p-2.5 bg-emerald-500/10 rounded-xl w-fit">
                  <Users className="w-5 h-5 text-emerald-400" />
                </div>
                <h4 className="text-base font-bold text-white uppercase tracking-tight font-sans">Become Class-4 Carrier</h4>
                <p className="text-zinc-500 text-[11px] leading-relaxed">Find massive freight loads compatible with your truck size instantly.</p>
              </div>
              <button onClick={handleDemoAssign} className="w-full py-2 bg-zinc-950 border border-zinc-800 text-zinc-300 text-[10px] font-bold font-mono tracking-widest rounded-lg hover:text-white transition-colors cursor-pointer text-center">
                Register License Tags
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER BAR */}
      <footer className="bg-black text-zinc-500 text-xs font-sans border-t border-zinc-900 pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-zinc-900 text-left">
          
          <div className="space-y-3">
            <h5 className="text-[10px] font-black tracking-widest text-zinc-400 uppercase font-mono">RELEASES & NEWS</h5>
            <ul className="space-y-2 text-[10px] font-mono text-zinc-650 list-none p-0">
              <li><a href="#hero" className="hover:text-zinc-300">SADC Shift 2026</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Botswana Corridor Gates</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Annual Audit Logs</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-[10px] font-black tracking-widest text-zinc-400 uppercase font-mono">TENDER GATES</h5>
            <ul className="space-y-2 text-[10px] font-mono text-zinc-650 list-none p-0">
              <li><a href="#hero" className="hover:text-zinc-300">Gaborone Gates Pool</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Kazungula Interconnect</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Pre-lodging Custom docs</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-[10px] font-black tracking-widest text-zinc-400 uppercase font-mono">SUSTAINABILITY</h5>
            <ul className="space-y-2 text-[10px] font-mono text-zinc-650 list-none p-0">
              <li><a href="#hero" className="hover:text-zinc-300">Eco Route Optimizers</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Class-3 electric hauls</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Pula carbon offset tracking</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-[10px] font-black tracking-widest text-zinc-400 uppercase font-mono">ESCROW TECH</h5>
            <ul className="space-y-2 text-[10px] font-mono text-zinc-650 list-none p-0">
              <li><a href="#hero" className="hover:text-zinc-300">Ex-Ante Escrow logic</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">DRTS Ledger synchronicity</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Double verification tag</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-[10px] font-black tracking-widest text-zinc-400 uppercase font-mono">COURIER DESK</h5>
            <ul className="space-y-2 text-[10px] font-mono text-zinc-650 list-none p-0">
              <li><a href="#hero" className="hover:text-zinc-300">Disputes Mediation Manual</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">DRTS Claims assistance</a></li>
              <li><a href="#hero" className="hover:text-zinc-300">Direct Whatsapp Desk</a></li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-6 pt-10 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] font-mono text-zinc-700">
          <div className="space-y-1 block text-center md:text-left">
            <span className="font-bold text-zinc-500 block pb-1">LOADMATE SADC ROAD HARVEST SYSTEMS • DECENTRALIZED PLATFORM DESK</span>
            <span>Aligned strictly with Botswana DRTS Guidelines, Cross-border Customs Permits, and ex-ante escrow regulations.</span>
          </div>
          <div className="flex gap-4">
            <span>Guaranteed Secure Vaulting</span>
            <span>AES-25s Encrypted Node</span>
          </div>
        </div>
      </footer>

      {/* --- STATISTIC DATA SOURCE DIALOG (Selective visibility constraint strictly satisfied!) --- */}
      <AnimatePresence>
        {selectedStatId && statsRegistry[selectedStatId] && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-zinc-950 border border-zinc-800 rounded-[2.5rem] max-w-lg w-full p-8 text-left relative shadow-2xl"
            >
              {/* Close trigger */}
              <button
                onClick={() => setSelectedStatId(null)}
                className="absolute right-6 top-6 text-zinc-500 hover:text-white outline-none cursor-pointer border-none bg-transparent"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6 pt-2">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-[#276EF1] rounded-2xl">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-[#276EF1] uppercase block font-bold">Data sheet verified audit trail</span>
                    <h3 className="text-lg font-black uppercase text-white font-sans tracking-tight">{statsRegistry[selectedStatId].valStr} Certified</h3>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xs font-mono text-zinc-400 font-bold uppercase">{statsRegistry[selectedStatId].title}</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed font-sans font-medium">
                    {statsRegistry[selectedStatId].description}
                  </p>
                </div>

                <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl text-[10px] font-mono text-zinc-400 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Audit Registry Citation:</span>
                    <strong className="text-white">{statsRegistry[selectedStatId].backingDoc}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Validation Authority:</span>
                    <strong className="text-white">{statsRegistry[selectedStatId].accuracyScore}</strong>
                  </div>
                </div>

                <div className="flex gap-2 w-full">
                  <button 
                    onClick={() => setSelectedStatId(null)}
                    className="w-full py-2.5 bg-[#276EF1] text-white text-xs font-bold font-mono tracking-widest uppercase rounded-xl hover:bg-blue-600 transition-colors cursor-pointer border-none"
                  >
                    Close Audit Sheet
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
