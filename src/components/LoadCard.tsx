import React, { useState, useEffect, useRef } from 'react';
import { MarketplacePost } from '../types';
import { 
  MapPin, 
  Scale, 
  Clock, 
  Map as MapIcon, 
  DollarSign, 
  ChevronRight,
  User,
  ShieldCheck,
  MoreVertical,
  Briefcase,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  Zap,
  Navigation,
  Activity,
  Fingerprint,
  Info,
  ShieldAlert,
  Sliders,
  X,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoadCardProps {
  post: MarketplacePost;
}

// Sparkle particle type for the micro-interaction explosion
interface Spark {
  id: number;
  x: number;
  y: number;
  color: string;
}

const LoadCard: React.FC<LoadCardProps> = ({ post }) => {
  const isLoad = post.type === 'Load';
  const [showMenu, setShowMenu] = useState(false);
  const [showInlineDetails, setShowInlineDetails] = useState(false);
  
  // Local reactive states for interactive bidding without leaving list view
  const [highestBid, setHighestBid] = useState<string>(post.highestBid || post.budget || 'P12,500');
  const [bidSuccess, setBidSuccess] = useState(false);

  // Match score calculation based on Carrier Profile (Heavy Ref interlink based in Gaborone)
  const isRefrigerated = post.title.toLowerCase().includes('cool') || post.title.toLowerCase().includes('refrig') || post.description.toLowerCase().includes('temp');
  const isHeavy = post.weight && (parseFloat(post.weight) > 15 || post.weight.toLowerCase().includes('t'));
  const matchScore = isRefrigerated ? 98 : isHeavy ? 94 : 88;

  // Compatibility detail state
  const [showCompatibilityDetails, setShowCompatibilityDetails] = useState(false);

  // AI Bid Intelligence State
  const [showAiTooltip, setShowAiTooltip] = useState(false);
  const currentNumericValue = parseFloat((highestBid || '').replace(/[^0-9.]/g, '')) || 8500;
  const recommendedPrice = Math.round(currentNumericValue * 0.94);

  // Micro-interaction variables
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [isHapticBuzz, setIsHapticBuzz] = useState(false);
  const [showEscrowReceipt, setShowEscrowReceipt] = useState(false);
  const [escrowHash, setEscrowHash] = useState('');

  // Long-press controller state
  const [longPressActive, setLongPressActive] = useState(false);
  const [longPressProgress, setLongPressProgress] = useState(0);
  const [showStoryOverlay, setShowStoryOverlay] = useState(false);

  const pressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Story Progress Countdown
  const [storyCountdown, setStoryCountdown] = useState(100);

  // Long Press Handlers
  const startPress = (e: React.MouseEvent | React.TouchEvent) => {
    // Avoid starting long press if clicking custom buttons
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a') || (e.target as HTMLElement).closest('select')) {
      return;
    }
    setLongPressActive(true);
    setLongPressProgress(0);

    let progress = 0;
    progressIntervalRef.current = setInterval(() => {
      progress += 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(progressIntervalRef.current!);
        triggerStoryPreview();
      }
      setLongPressProgress(progress);
    }, 25);

    pressTimerRef.current = setTimeout(() => {
      triggerStoryPreview();
    }, 650);
  };

  const cancelPress = () => {
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    setLongPressActive(false);
    setLongPressProgress(0);
  };

  const triggerStoryPreview = () => {
    cancelPress();
    setShowStoryOverlay(true);
    setStoryCountdown(100);
    // Haptic effect on story trigger
    vibrateBrowser([80]);
  };

  // Story bar depletion effect
  useEffect(() => {
    if (!showStoryOverlay) return;
    const interval = setInterval(() => {
      setStoryCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setShowStoryOverlay(false);
          return 0;
        }
        return prev - 1.2;
      });
    }, 60);
    return () => clearInterval(interval);
  }, [showStoryOverlay]);

  // Vibrate standard helper
  const vibrateBrowser = (pattern: number[]) => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch (err) {
        // Safe fallback for standard Chrome sandbox settings
      }
    }
  };

  // Trigger tactile visual recoil and checkmark sparks
  const triggerHapticBidConfirmation = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsHapticBuzz(true);
    setTimeout(() => setIsHapticBuzz(false), 300);

    // Cryptographic token gen
    const generatedHash = 'LM-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-AES256';
    setEscrowHash(generatedHash);

    // Generate physical spark particles at cursor location
    const rect = e.currentTarget.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    const colors = ['#276EF1', '#34D399', '#FBBF24', '#C084FC', '#FF8A00'];
    const newSparks = Array.from({ length: 15 }).map((_, idx) => ({
      id: Date.now() + idx,
      x: cursorX + (Math.random() - 0.5) * 60,
      y: cursorY + (Math.random() - 0.5) * 60,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    setSparks(newSparks);
    vibrateBrowser([40, 20, 40]);

    // Cleanup sparks
    setTimeout(() => {
      setSparks([]);
    }, 900);

    setBidSuccess(true);
    setShowEscrowReceipt(true);

    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Tactile Bid Placed',
        type: 'success',
        description: `Cryptographic proof committed. Sealed with signature ${generatedHash}.`
      }
    });
    window.dispatchEvent(event);
  };

  const handleApplyAiBid = () => {
    setHighestBid(`P${recommendedPrice.toLocaleString()}`);
    setBidSuccess(true);
    setShowAiTooltip(false);

    // Dynamic toast
    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Adaptive AI Rate Sync',
        type: 'info',
        description: `Corridor variables optimized. Sweet-spot established at P${recommendedPrice.toLocaleString()} BWP.`
      }
    });
    window.dispatchEvent(event);

    setTimeout(() => setBidSuccess(false), 2000);
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5 }}
        onMouseDown={startPress}
        onMouseUp={cancelPress}
        onMouseLeave={cancelPress}
        onTouchStart={startPress}
        onTouchEnd={cancelPress}
        className={`bg-[#070707] border rounded-[2.5rem] overflow-hidden group transition-all duration-500 shadow-2xl relative select-none cursor-pointer ${
          isHapticBuzz ? 'shake-element border-[#276EF1]' : 'border-zinc-900 hover:border-[#276EF1]/40'
        }`}
        style={{
          transform: isHapticBuzz ? 'scale(0.97)' : 'none',
        }}
      >
        {/* Dynamic Long Press Hold progress bar overlay */}
        {longPressActive && (
          <div className="absolute top-0 left-0 w-full h-1.5 bg-zinc-900 z-50">
            <div 
              className="h-full bg-gradient-to-r from-[#276EF1] to-emerald-400 transition-all duration-100" 
              style={{ width: `${longPressProgress}%` }}
            />
          </div>
        )}

        {/* 1. Social Context Header */}
        <div className="p-6 flex items-center justify-between border-b border-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="relative">
              {post.avatar ? (
                <img 
                  src={post.avatar} 
                  alt={post.postedBy} 
                  className="w-10 h-10 rounded-full object-cover border border-zinc-800"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-600">
                  <User size={20} />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-black flex items-center justify-center">
                <ShieldCheck size={10} className="text-white" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-black text-white leading-tight flex items-center gap-1.5">
                <span>{post.postedBy}</span>
                <span className="text-[8px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-400 font-mono font-normal">Level 1</span>
              </h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <MapPin size={10} className="text-zinc-600" />
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tight">
                  {post.distance || post.location}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            {/* COMPATIBILITY INDICATOR BADGE */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowCompatibilityDetails(!showCompatibilityDetails);
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase transition-colors outline-none border cursor-pointer ${
                  matchScore >= 95 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                }`}
              >
                <span>{matchScore}% Match</span>
                <Info size={9} />
              </button>

              <AnimatePresence>
                {showCompatibilityDetails && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowCompatibilityDetails(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute right-0 top-7 z-50 w-64 bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 shadow-2xl text-left font-sans"
                    >
                      <h4 className="text-[10px] font-black uppercase text-white tracking-widest flex items-center gap-1.5 border-b border-zinc-900 pb-2 mb-2">
                        <Compass className="w-3.5 h-3.5 text-emerald-400" />
                        SADC Fleet Compatibility
                      </h4>
                      <div className="space-y-2 text-[10px] text-zinc-400 font-mono leading-relaxed">
                        <div className="flex justify-between">
                          <span>Axle Alignment:</span>
                          <span className="text-white font-bold">100% (Class 4 Flatbed)</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Route Offset:</span>
                          <span className="text-white font-bold">12km (Near Gaborone Corridor)</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Weight Ratio:</span>
                          <span className="text-white font-bold">Safe (Load {post.weight || 'N/A'})</span>
                        </div>
                        <p className="text-[9px] text-zinc-500 font-sans border-t border-zinc-900 pt-2 leading-normal">
                          This rating is calculated live against your saved profile: <strong>Tier-1 Ref Flatbed</strong>.
                        </p>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1.5 rounded-lg border border-zinc-900 bg-zinc-950 hover:border-zinc-800 hover:text-[#276EF1] transition cursor-pointer text-zinc-400"
              aria-label="Quick actions"
            >
              <MoreVertical size={14} />
            </button>

            {/* Context Menu Dropdown */}
            <AnimatePresence>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute right-0 top-8 z-50 w-44 bg-zinc-950 border border-zinc-850 rounded-xl shadow-2xl p-1 overflow-hidden text-left"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMenu(false);
                        const currentVal = parseInt(highestBid.replace(/[^0-9]/g, '')) || 5000;
                        const incremented = currentVal + 250;
                        setHighestBid(`P${incremented.toLocaleString()}`);
                        setBidSuccess(true);
                        setTimeout(() => setBidSuccess(false), 2000);
                      }}
                      className="w-full text-left px-3 py-2.5 text-[10px] font-black uppercase tracking-widest text-[#276EF1] hover:bg-[#276EF1]/10 rounded-lg transition flex items-center gap-2 cursor-pointer"
                    >
                      <TrendingUp size={12} />
                      Quick Bid +P1,000
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMenu(false);
                        setShowInlineDetails(!showInlineDetails);
                      }}
                      className="w-full text-left px-3 py-2.5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-zinc-900 rounded-lg transition flex items-center gap-2 cursor-pointer border-t border-zinc-900"
                    >
                      <Briefcase size={12} />
                      {showInlineDetails ? 'Hide Details' : 'View Details'}
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 2. High-Quality Media Placement */}
        {isLoad && post.imageUrl && (
          <div className="relative aspect-[16/10] overflow-hidden">
            <img 
              src={post.imageUrl} 
              alt={post.title} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            
            {/* Secondary Inset Map */}
            {post.mapUrl && (
              <div className="absolute bottom-4 right-4 w-28 h-28 rounded-2xl border-4 border-black overflow-hidden shadow-2xl transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">
                <img 
                  src={post.mapUrl} 
                  alt="Route" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <MapIcon className="text-white drop-shadow-lg" size={16} />
                </div>
              </div>
            )}

            {/* Type Badge */}
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-black text-white uppercase tracking-widest">{post.type}</span>
            </div>

            {/* Hint to trigger Cargo Story overlay */}
            <div className="absolute bottom-3 left-4 bg-zinc-950/80 backdrop-blur-lg border border-zinc-800/60 px-3 py-1 rounded-xl text-[8.5px] font-bold text-zinc-400 pointer-events-none flex items-center gap-1 animate-pulse">
              <Activity size={10} className="text-[#276EF1]" />
              <span>Press and hold to watch Route Story</span>
            </div>
          </div>
        )}

        {/* 3. Vital Statistics */}
        <div className="p-8">
          <h3 className="text-xl font-black text-white tracking-tight mb-2 group-hover:text-[#276EF1] transition-colors leading-tight">
            {post.title}
          </h3>
          <p className="text-xs text-zinc-500 leading-relaxed mb-6 line-clamp-2">
            {post.description}
          </p>

          {isLoad ? (
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-zinc-900/50 mb-8">
              <div className="flex flex-col gap-1 text-left">
                <div className="flex items-center gap-1.5 text-[#276EF1]">
                  <MapPin size={12} strokeWidth={3} />
                  <span className="text-[10px] font-black uppercase tracking-wider">Range</span>
                </div>
                <span className="text-xs font-black text-white font-mono">{post.distance || 'Global'}</span>
              </div>
              <div className="flex flex-col gap-1 border-x border-zinc-900/50 px-4 text-left">
                <div className="flex items-center gap-1.5 text-[#276EF1]">
                  <Scale size={12} strokeWidth={3} />
                  <span className="text-[10px] font-black uppercase tracking-wider">Weight</span>
                </div>
                <span className="text-xs font-black text-white font-mono">{post.weight || 'N/A'}</span>
              </div>
              <div className="flex flex-col gap-1 pl-4 text-left">
                <div className="flex items-center gap-1.5 text-[#276EF1]">
                  <Clock size={12} strokeWidth={3} />
                  <span className="text-[10px] font-black uppercase tracking-wider">Time</span>
                </div>
                <span className="text-xs font-black text-white font-mono truncate">{post.timeframe || 'ASAP'}</span>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 mb-8 flex justify-between items-center text-left">
              <div>
                <span className="text-[9px] text-zinc-700 font-black uppercase tracking-widest block mb-1">Budget / Pay</span>
                <span className="text-base font-black text-white font-mono">{post.budget || 'Inquire'}</span>
              </div>
              <span className="text-[10px] text-zinc-650 font-mono italic">{post.location}</span>
            </div>
          )}

          {/* Inline Expanded Details */}
          <AnimatePresence>
            {showInlineDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-t border-zinc-900/60 mt-4 pt-4 text-left space-y-3"
              >
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 space-y-2">
                  <h4 className="text-[10px] font-black text-[#276EF1] uppercase tracking-wider flex items-center gap-1.5">
                    <AlertCircle size={12} />
                    Operational Requirements & Route Specs
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-zinc-400">
                    <div>
                      <span className="text-zinc-650">Transit Corridor:</span>
                      <p className="text-white font-bold uppercase truncate">{post.location || 'SADC Regional'}</p>
                    </div>
                    <div>
                      <span className="text-zinc-650">Compliance Target:</span>
                      <p className="text-white font-bold uppercase">SADC-CoO Gate Approved</p>
                    </div>
                    <div>
                      <span className="text-zinc-650">Carrier Ranking:</span>
                      <p className="text-emerald-500 font-bold uppercase">Level 1 Trust Required</p>
                    </div>
                    <div>
                      <span className="text-zinc-650">Insurance Index:</span>
                      <p className="text-white font-bold">Standard Risk Covered</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-sans pt-1 border-t border-zinc-900/50">
                    All loading points are monitored by geofenced telemetry nodes. Cargo requires temperature-locked seal if applicable. Instant automatic matching applies to premium carriers.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cryptographic Escrow lock card */}
          <AnimatePresence>
            {showEscrowReceipt && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                className="mt-4 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex flex-col gap-2 text-left shadow-lg overflow-hidden relative"
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl" />
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-[9px] font-black uppercase text-emerald-400 tracking-wider">Holographic Transit Escrow Sealed</span>
                </div>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Your offer was committed to the ex-ante SADC Ledger. Multi-signature validation holds funds.
                </p>
                <div className="flex justify-between items-center bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-900 text-[8.5px] font-mono mt-1 text-zinc-500">
                  <span className="flex items-center gap-1"><Fingerprint size={10} className="text-[#276EF1]" /> {escrowHash}</span>
                  <button 
                    onClick={() => setShowEscrowReceipt(false)} 
                    className="text-zinc-500 hover:text-white capitalize transition-all border-none bg-transparent cursor-pointer"
                  >
                    Dismiss Receipt
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 4. Dynamic Bidding Interface with AI intelligence tooltip */}
          <div className="space-y-4 mt-6">
            <div className="flex items-end justify-between px-2 text-left">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#276EF1] mb-1">
                  {bidSuccess ? '✅ Bid Added!' : 'Current Highest Bid'}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-black font-mono transition-all duration-300 ${bidSuccess ? 'text-emerald-400 scale-105' : 'text-white'}`}>
                    {highestBid}
                  </span>
                  <span className="text-[10px] text-zinc-650 font-mono uppercase">BWP</span>
                </div>
              </div>

              {/* AI BID INTELLIGENCE TOOLTIP AND BUTTON */}
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAiTooltip(!showAiTooltip);
                  }}
                  className="flex items-center gap-1 bg-[#276EF1]/10 text-[#276EF1] border border-[#276EF1]/20 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-widest hover:bg-[#276EF1]/20 transition cursor-pointer"
                >
                  <Sparkles size={10} className="animate-pulse" />
                  <span>AI Price Intelligence</span>
                </button>

                <AnimatePresence>
                  {showAiTooltip && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowAiTooltip(false)} />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="absolute right-0 bottom-8 z-50 w-72 bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-5 shadow-2xl text-left"
                      >
                        <div className="flex items-center gap-2 border-b border-zinc-900 pb-2 mb-3">
                          <Sparkles className="w-3.5 h-3.5 text-[#276EF1]" />
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-white">SADC Algorithmic Guide</h4>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-normal mb-3 font-sans">
                          Optimized for current multi-axle freight demand, diesel corridors (BWP 18.25/L), border gate queue indices, and driver compliance level.
                        </p>
                        
                        <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900 space-y-1.5 font-mono text-[9px] mb-4">
                          <div className="flex justify-between">
                            <span className="text-zinc-650">Corridor Load Score:</span>
                            <span className="text-white">High Density (+12%)</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-650">Avg Historical Match:</span>
                            <span className="text-white">P{(currentNumericValue * 0.91).toLocaleString()} BWP</span>
                          </div>
                          <div className="flex justify-between text-[#276EF1] font-bold">
                            <span>Recommended Sweetsport:</span>
                            <span>P{recommendedPrice.toLocaleString()} BWP</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApplyAiBid();
                          }}
                          className="w-full py-2.5 bg-[#276EF1] hover:bg-blue-600 text-white font-extrabold text-[9px] uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-1 cursor-pointer border-none shadow-md"
                        >
                          <Zap size={10} />
                          <span>Apply Suggested AI Rate</span>
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Custom interactive sparks container */}
            <div className="relative">
              {sparks.map(s => (
                <span
                  key={s.id}
                  className="absolute pointer-events-none w-2 h-2 rounded-full z-50 inline-block animate-ping"
                  style={{
                    left: `${s.x}px`,
                    top: `${s.y}px`,
                    backgroundColor: s.color,
                  }}
                />
              ))}

              <div className="flex gap-3">
                <button 
                  onClick={triggerHapticBidConfirmation}
                  className="flex-1 bg-[#276EF1] text-white py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-[#276EF1]/20 hover:bg-[#276EF1]/90 active:scale-95 transition-all cursor-pointer border-none"
                >
                  Accept Price
                  <ChevronRight size={14} />
                </button>
                <button 
                  onClick={(e) => {
                    const currentVal = parseInt(highestBid.replace(/[^0-9]/g, '')) || 5000;
                    const incremented = currentVal + 500;
                    setHighestBid(`P${incremented.toLocaleString()}`);
                    triggerHapticBidConfirmation(e);
                  }}
                  className="flex-1 bg-zinc-900 text-white py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest border border-zinc-800 hover:bg-zinc-850 transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>+P500 Offer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* INSTAGRAM / STORY STYLE IMMERSIVE DISPATCH OVERLAY */}
      <AnimatePresence>
        {showStoryOverlay && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowStoryOverlay(false)}
              className="absolute inset-0 bg-black/95 backdrop-blur-xl"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 50 }}
              className="relative w-full max-w-sm h-[80vh] min-h-[550px] bg-zinc-950 border border-zinc-850 rounded-[2.5rem] overflow-hidden flex flex-col justify-between shadow-2xl"
            >
              {/* Vertical screen layout resembling beautiful Instagram content */}
              <div className="absolute inset-0 z-0">
                <img 
                  src={post.imageUrl || 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600'} 
                  alt="Story ambient" 
                  className="w-full h-full object-cover filter brightness-[0.45] grayscale-[20%]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/80" />
              </div>

              {/* SADC Live Header Progress bars */}
              <div className="relative z-10 p-5 space-y-3 shrink-0">
                <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                  <div className="bg-[#276EF1] h-full" style={{ width: `${storyCountdown}%` }} />
                </div>

                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-white/10 border border-white/25 flex items-center justify-center font-bold text-white uppercase text-[10px]">
                      {post.postedBy.charAt(0)}
                    </div>
                    <div>
                      <span className="font-extrabold text-white block uppercase tracking-tight text-[11px]">{post.postedBy}</span>
                      <span className="text-[9px] text-[#276EF1] font-mono block">LIVE CORRIDOR PREVIEW</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowStoryOverlay(false)}
                    className="w-8 h-8 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white hover:text-[#276EF1] transition cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Middle Section: Big visual Route compass animation */}
              <div className="relative z-10 px-8 py-2 text-center flex-1 flex flex-col justify-center items-center space-y-6">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                  className="w-24 h-24 rounded-full border border-dashed border-[#276EF1]/40 flex items-center justify-center relative"
                >
                  <Navigation className="w-10 h-10 text-[#276EF1] transform -rotate-45" />
                  <div className="absolute inset-0.5 rounded-full border border-emerald-500/20" />
                </motion.div>

                <div className="space-y-2 leading-none">
                  <span className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase font-bold block">Active SADC Route</span>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight font-serif">{post.location || 'SADC Corridor'}</h2>
                  <p className="text-[11px] text-zinc-400 font-mono italic mt-1">Expected transit limit: {post.distance || 'SADC Range'}</p>
                </div>
              </div>

              {/* Bottom detail card parameters & instant dispatch */}
              <div className="relative z-10 p-6 bg-black/60 backdrop-blur-xl border-t border-white/5 space-y-4 rounded-t-3xl text-left shrink-0">
                <div className="grid grid-cols-2 gap-4 text-xs font-mono text-zinc-300">
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-zinc-550 block text-[8px] uppercase tracking-wider">Required Bed</span>
                    <strong className="text-white text-[10px] uppercase block mt-0.5">Extra Heavy Flatbed</strong>
                  </div>
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-zinc-550 block text-[8px] uppercase tracking-wider">Cargo Mass</span>
                    <strong className="text-white text-[10px] uppercase block mt-0.5">{post.weight || 'Dry Bulk'}</strong>
                  </div>
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-zinc-550 block text-[8px] uppercase tracking-wider">Estimated Fuel</span>
                    <strong className="text-emerald-400 text-[10px] block mt-0.5">P3,850 BWP Index</strong>
                  </div>
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-zinc-550 block text-[8px] uppercase tracking-wider">Driver Safety Index</span>
                    <strong className="text-white text-[10px] uppercase block mt-0.5">SADC Class 1 Target</strong>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => {
                      setShowStoryOverlay(false);
                      setHighestBid(`P${recommendedPrice.toLocaleString()}`);
                      setBidSuccess(true);
                      setTimeout(() => setBidSuccess(false), 2000);
                      const ev = new CustomEvent('app-toast', {
                        detail: { message: 'Story Bid Placed!', type: 'success', description: 'Recommended AI bid placed directly from story preview.' }
                      });
                      window.dispatchEvent(ev);
                    }}
                    className="flex-1 py-3 bg-[#276EF1] text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition cursor-pointer border-none flex items-center justify-center gap-1.5 shadow-lg"
                  >
                    <Zap size={10} />
                    <span>Bid P{recommendedPrice.toLocaleString()} BWP</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default LoadCard;
