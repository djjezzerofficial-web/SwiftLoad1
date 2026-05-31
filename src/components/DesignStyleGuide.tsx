import React, { useState } from 'react';
import { 
  Type, 
  Palette, 
  MousePointerClick, 
  AlertOctagon, 
  Compass, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Copy, 
  Code,
  Check,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';
import SADCFleetLogo from './SADCFleetLogo';

export default function DesignStyleGuide() {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [dummyState, setDummyState] = useState<string>('idle');
  const [textSizeTest, setTextSizeTest] = useState<number>(20);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedValue(text);
    setTimeout(() => setCopiedValue(null), 2000);
  };

  const colors = [
    { name: 'Cosmic Pitch Black', hex: '#000000', tailwind: 'bg-black', use: 'App frame background, solid high-end luxury base.' },
    { name: 'Dark Obsidian Gray', hex: '#121212', tailwind: 'bg-zinc-900', use: 'Active window canvases, cards, interior panels, inputs.' },
    { name: 'Premium Platinum Silver', hex: '#c0c0c0', tailwind: 'bg-zinc-400', use: 'Fine border strokes, high-end separators, secondary headers.' },
    { name: 'Luminous Tiffany Green', hex: '#0abab5', tailwind: 'bg-amber-500', use: 'Primary interactive controls, focus states, SADC branding signatures.' },
    { name: 'Tiffany Neon Glaze', hex: '#0bd3c1', tailwind: 'bg-amber-400', use: 'Hover states, alert indicator dots, glowing accent borders.' },
    { name: 'Silver Gray Subtext', hex: '#9ca3af', tailwind: 'bg-slate-400', use: 'Detailed readouts, standard body copy, inactive modes.' },
    { name: 'Diamond Crisp White', hex: '#ffffff', tailwind: 'bg-white', use: 'Primary titles, focused text nodes, major currency counters.' },
    { name: 'Arbitration Jade', hex: '#14b8a6', tailwind: 'bg-teal-500', use: 'Escrow success notices, validated customs clearance tokens.' },
  ];

  const fonts = [
    { 
      element: 'Display Headings & Signatures (Serif Stack)', 
      className: 'font-serif text-3xl font-medium tracking-tight text-white capitalize', 
      desc: 'Formed via Times New Roman or Georgia. Renders high-end editorial clarity for contract blocks, headers, and certificates.',
      sample: 'Ex-Ante Escrow Dispatch Ledgers'
    },
    { 
      element: 'Luxury Italic Calligraphy (Italic Serif Accents)', 
      className: 'font-serif italic text-3xl text-[#0abab5] font-light leading-none', 
      desc: 'Formed via Times New Roman or Georgia Italic. Accentuates custom endorsements, credential claims, and verified carrier certificates.',
      sample: 'Prestige Inter-State SADC Heavy Cargo Carrier'
    },
    { 
      element: 'Section Subheadings (Sans-serif Stack)', 
      className: 'font-sans font-bold text-sm tracking-wider uppercase text-zinc-300', 
      desc: 'Formed via Helvetica Neue or Univers. Standardized for high-impact technical tabs and administrative headers.',
      sample: 'DRTS CROSS-BORDER DISPATCH PRESET'
    },
    { 
      element: 'Body Copy & Table Matrices (Sans-serif Stack)', 
      className: 'font-sans text-xs text-zinc-400 leading-relaxed font-light', 
      desc: 'Formed via Helvetica Neue or Univers. Optimized for contract clauses, list parameters, and transaction logs.',
      sample: 'The ex-ante escrow pool locks secure client BWP funds, authorizing instantaneous multi-sig payouts upon receiving authentic Proof of Delivery.'
    },
    { 
      element: 'Technical Numerical Codes (Mono Stack)', 
      className: 'font-mono text-xs text-[#0abab5] tracking-widest font-bold', 
      desc: 'Formed via JetBrains Mono. Delivers cryptographic precision for tracking numbers, registration keys, and monetary balances.',
      sample: 'P 384,200 BWP • TOKEN BWP-DRTS-8894'
    }
  ];

  return (
    <div className="space-y-12">
      
      {/* Editorial Header */}
      <div className="bg-[#121212] border border-zinc-800 rounded-3xl p-8 sm:p-10 text-left relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#0abab5]/5 rounded-full filter blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6 justify-between relative z-10">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0abab5]/10 border border-[#0abab5]/20 rounded-full text-[#0abab5] text-xs font-mono font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>LUXURY SYSTEM DESIGN MATRIX</span>
            </div>

            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-serif">
              LoadMatePlus <span className="font-serif italic text-[#0abab5] font-light normal-case">Presigned Styles</span>
            </h2>
            
            <p className="text-zinc-400 text-xs leading-relaxed font-sans">
              A meticulously engineered luxury design guide shifting our ex-ante visual system to a premier Swiss-Italian configuration. Rooted in Helvetica Neue and Univers for standard interfaces, Times New Roman and Georgia for display signatures, and fully painted in an elite Black, Silver, Tiffany Green, and White palette.
            </p>
          </div>

          {/* SADC Symmetrical Hauler Badge Representation Showcase */}
          <div className="p-4 bg-black/80 border border-zinc-800 rounded-2xl flex flex-col items-center gap-3 shrink-0">
            <SADCFleetLogo size={90} />
            <div className="text-center font-sans">
              <span className="text-[10px] font-bold text-white block uppercase tracking-wider">MAPPED SOURCE IMAGE</span>
              <span className="text-[9px] text-zinc-500 font-mono tracking-tight block">3-TRUCK SYMMETRICAL HAULER BAR</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#0abab5]/15 rounded text-[#0abab5] text-[9.5px] font-mono">
              <Award className="w-3 h-3" />
              <span>Prestige Certified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Style Guide Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
        
        {/* Left Column: Color swatches & Core values */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#121212] border border-zinc-850 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
              <Palette className="w-4 h-4 text-[#0abab5]" />
              <h3 className="text-base font-bold text-white font-serif uppercase">The Tiffany-Silver Swatches</h3>
            </div>
            
            <p className="text-xs text-zinc-400 font-sans leading-relaxed">
              Click any luxury color row to copy its precise hex code for offline reference.
            </p>

            <div className="space-y-3">
              {colors.map((color, idx) => (
                <button
                  key={idx}
                  onClick={() => copyToClipboard(color.hex)}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-800/60 hover:bg-black/60 transition-all duration-300 outline-none cursor-pointer text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg border border-white/10 ${color.tailwind} shrink-0 shadow-md`} />
                    <div>
                      <span className="text-xs font-bold text-white block group-hover:text-[#0abab5] transition-colors font-sans">
                        {color.name}
                      </span>
                      <span className="text-[10px] text-zinc-500 block font-sans">
                        {color.use}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 px-2 py-1 bg-black border border-zinc-805 rounded-lg text-zinc-400 text-[10px] font-mono group-hover:text-white transition-colors">
                    <span>{color.hex}</span>
                    {copiedValue === color.hex ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3 text-zinc-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* SADC Accessibility & Layout Parameters */}
          <div className="bg-[#121212] border border-zinc-850 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
              <Compass className="w-4 h-4 text-[#0abab5]" />
              <h3 className="text-base font-bold text-white font-serif uppercase">SADC Regional Brand Spec</h3>
            </div>

            <p className="text-xs text-zinc-400 font-sans leading-normal">
              This layout structures strict readability bounds compliant with executive-class cargo brokerage interfaces.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="p-3.5 bg-black border border-zinc-850 rounded-xl space-y-1">
                <span className="font-bold text-[#0abab5] block font-mono text-[9.5px] uppercase">Corporate Tone & Accentuation</span>
                <p className="text-zinc-400 leading-relaxed text-[11px] font-sans">
                  By grouping interactive actions around Luminous Tiffany Green (#0abab5), drivers and dispatchers experience immediate optical contrast against the deep pitch-black backdrops.
                </p>
              </div>

              <div className="p-3.5 bg-black border border-zinc-850 rounded-xl space-y-1">
                <span className="font-bold text-[#0abab5] block font-mono text-[9.5px] uppercase">Double Serif Contrast Headers</span>
                <p className="text-zinc-400 leading-relaxed text-[11px] font-sans">
                  The elegant serif headers (Times New Roman / Georgia) stand proudly alongside clean, lightweight Helvetica matrices, mimicking elite international banking documentation layouts.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Typography scale previewer & buttons */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Typography Scale Section */}
          <div className="bg-[#121212] border border-zinc-850 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-[#0abab5]" />
                <h3 className="text-base font-bold text-white font-serif uppercase">Font Stack & Scale Preset</h3>
              </div>
              <span className="text-[9px] font-mono text-zinc-500 uppercase">HELVETICA & GEORGIA STACK</span>
            </div>

            {/* Live Size Preview Box */}
            <div className="bg-black border border-zinc-850 p-4.5 rounded-xl space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500 font-sans">
                <span>INTERACTIVE SIZE SCALE TEST</span>
                <span className="font-mono text-[#0abab5]">RENDER SIZE: {textSizeTest}PX</span>
              </div>
              <input 
                type="range" 
                min="12" 
                max="40" 
                value={textSizeTest}
                onChange={(e) => setTextSizeTest(Number(e.target.value))}
                className="w-full accent-[#0abab5] bg-zinc-800 rounded-lg cursor-pointer h-1.5"
              />
              <p 
                style={{ fontSize: `${textSizeTest}px` }}
                className="text-white tracking-wide font-serif leading-relaxed pt-2 transition-all"
              >
                Prestige SADC Haulage • <span className="font-serif italic text-[#0abab5] normal-case font-normal">Symmetrical Fleet Badge</span>
              </p>
            </div>

            {/* Typography List */}
            <div className="space-y-4">
              {fonts.map((f, idx) => (
                <div key={idx} className="p-4 bg-black border border-zinc-855 rounded-xl space-y-1.5">
                  <div className="flex justify-between items-center pb-1.5 border-b border-zinc-900">
                    <span className="text-[10.5px] font-bold text-[#0abab5] font-sans tracking-wide uppercase">{f.element}</span>
                    <button 
                      onClick={() => copyToClipboard(f.className)}
                      className="text-zinc-500 hover:text-white transition-colors text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <Code className="w-3 h-3" />
                      <span>Copy Style</span>
                    </button>
                  </div>
                  <p className={f.className}>{f.sample}</p>
                  <p className="text-[11px] text-zinc-500 leading-normal font-sans pt-1">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Color-Coded Showcase: Buttons & Interactive Components */}
          <div className="bg-[#121212] border border-zinc-850 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
              <MousePointerClick className="w-4 h-4 text-[#0abab5]" />
              <h3 className="text-base font-bold text-white font-serif uppercase">Premium Luxury Button Actions</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="p-4 bg-black border border-zinc-850 rounded-xl space-y-3 text-left">
                <span className="text-[10px] font-mono text-[#0abab5] font-bold block">TIFFANY GREEN INTERACTIVE</span>
                <button 
                  onClick={() => setDummyState('primary_action')}
                  className="w-full py-2.5 bg-[#0abab5] hover:bg-[#0bd3c1] text-black font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_4px_15px_rgba(10,186,181,0.2)] cursor-pointer"
                >
                  Post Cargo Manifest
                </button>
                <div className="text-[10px] text-zinc-500 font-sans pt-1 leading-normal">
                  <span className="text-zinc-400 block font-bold font-sans">Usage: Primary triggers, sign-ins</span>
                  <span>Classes: bg-[#0abab5] hover:bg-[#0bd3c1] text-black rounded-xl uppercase tracking-widest</span>
                </div>
              </div>

              <div className="p-4 bg-black border border-zinc-850 rounded-xl space-y-3 text-left">
                <span className="text-[10px] font-mono text-zinc-400 font-bold block">PLATINUM SILVER GLASS</span>
                <button 
                  onClick={() => setDummyState('secure_outline')}
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white font-mono text-xs uppercase tracking-widest rounded-xl border border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer"
                >
                  Verify SADC Wallet
                </button>
                <div className="text-[10px] text-zinc-500 font-sans pt-1 leading-normal">
                  <span className="text-zinc-400 block font-bold font-sans">Usage: Secondary status checks</span>
                  <span>Classes: border border-zinc-800 bg-white/5 text-white rounded-xl font-mono</span>
                </div>
              </div>

            </div>
          </div>

          {/* Beautiful Custom Alert Components Showcase */}
          <div className="bg-[#121212] border border-zinc-850 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
              <AlertOctagon className="w-4 h-4 text-[#0abab5]" />
              <h3 className="text-base font-bold text-white font-serif uppercase">System Banner Notices</h3>
            </div>

            <div className="space-y-4 font-sans">
              
              {/* Alert: Escrow Success info */}
              <div className="p-4 bg-[#0abab5]/10 border border-[#0abab5]/20 rounded-xl flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#0abab5] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="text-xs font-bold text-white block font-sans">EX-ANTE SECURE DEPOSIT</strong>
                  <p className="text-zinc-300 text-xs leading-relaxed font-sans">
                    Corporate funds are validated and held inside SADC ex-ante multi-sig vaults, releasing instantly as trucks complete GPS geofenced coordinates.
                  </p>
                </div>
              </div>

              {/* Alert: Warning / Dispute info */}
              <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="text-xs font-bold text-white block font-sans">SADC PERMIT SECURITY WARNING</strong>
                  <p className="text-zinc-300 text-xs leading-relaxed font-sans">
                    Carrier transport license is pending Botswana DRTS validation clearance. Submit cargo permit to release interactive bidding privileges.
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
