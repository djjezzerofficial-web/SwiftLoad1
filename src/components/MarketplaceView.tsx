import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { FleetTruck, MarketplacePost } from '../types';
import { Search, Filter, Star, Truck, MapPin, ExternalLink, Briefcase, FileText, BadgePlus, X, Flame, Zap, Sparkles, Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import TrustBadge from './TrustBadge';
import LoadCard from './LoadCard';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, ResponsiveContainer, Tooltip as ChartTooltip } from 'recharts';

export default function MarketplaceView() {
  const [trucks, setTrucks] = useState<FleetTruck[]>([]);
  const [posts, setPosts] = useState<MarketplacePost[]>([]);
  const [viewMode, setViewMode] = useState<'Fleet' | 'Opportunities'>('Fleet');
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [comparingCarrierIds, setComparingCarrierIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [quickMatches, setQuickMatches] = useState<MarketplacePost[]>([]);
  const [activeQuickBidPost, setActiveQuickBidPost] = useState<MarketplacePost | null>(null);

  // States for Quick Bid Form (Carrier configurations preset dynamically)
  const [bidValue, setBidValue] = useState<number>(0);
  const [agreeEscrow, setAgreeEscrow] = useState<boolean>(true);
  const [selectedTruck, setSelectedTruck] = useState<string>('Scania R500 Tri-Axle [B-991-AXY]');
  const [selectedDriver, setSelectedDriver] = useState<string>('Mpho Molosi (PrDP verified, 99.2% on-time)');
  const [transitTime, setTransitTime] = useState<string>('7.5 Hours (94% historical corridor velocity)');

  // Preset configuration when opened
  useEffect(() => {
    if (activeQuickBidPost) {
      const budgetValString = activeQuickBidPost.highestBid || activeQuickBidPost.budget || 'P12,000';
      const parsedNum = parseInt(budgetValString.replace(/[^0-9]/g, '')) || 12000;
      // Pre-fill optimized win-probability bid (e.g., 90% of current budget as default carrier pattern)
      setBidValue(Math.round(parsedNum * 0.90));
    }
  }, [activeQuickBidPost]);

  const handleSubmitQuickBid = () => {
    if (!activeQuickBidPost) return;
    
    const formattedBid = `P${bidValue.toLocaleString()}`;
    const hash = 'LM-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-AES256';
    
    // Update local posts list
    setPosts(prev => prev.map(p => p.id === activeQuickBidPost.id ? { ...p, highestBid: formattedBid } : p));
    
    // Dispatch events to align Card layouts
    const bidEvent = new CustomEvent('load-bid-updated', {
      detail: {
        postId: activeQuickBidPost.id,
        bidAmount: formattedBid,
        escrowHash: hash
      }
    });
    window.dispatchEvent(bidEvent);

    // Filter out of current QuickMatch radar list
    setQuickMatches(prev => prev.filter(p => p.id !== activeQuickBidPost.id));

    const toastEvent = new CustomEvent('app-toast', {
      detail: {
        message: 'SwiftLoad Bid Sealed!',
        type: 'success',
        description: `Your pre-configured bid of ${formattedBid} is committed with Escrow guarantees. Node hash: ${hash}`
      }
    });
    window.dispatchEvent(toastEvent);

    // Clean up
    setActiveQuickBidPost(null);
  };

  // Hook to catch custom quick bid event from nested LoadCards
  useEffect(() => {
    const handleOpenQuickBid = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.post) {
        setActiveQuickBidPost(customEvent.detail.post);
      }
    };
    window.addEventListener('open-quick-bid-modal', handleOpenQuickBid);
    return () => window.removeEventListener('open-quick-bid-modal', handleOpenQuickBid);
  }, []);

  // Feed sync for horizontal Quick Match radar
  useEffect(() => {
    if (posts.length > 0) {
      setQuickMatches(posts.filter(p => p.type === 'Load'));
    }
  }, [posts]);

  const handleSkipQuickMatch = (id: string) => {
    setQuickMatches(prev => prev.filter(p => p.id !== id));
    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Load Skipped',
        type: 'info',
        description: 'Tender removed from your live radar matching feed.'
      }
    });
    window.dispatchEvent(event);
  };

  const handleAcceptQuickMatch = (id: string, title: string) => {
    setQuickMatches(prev => prev.filter(p => p.id !== id));
    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Instantly Matched!',
        type: 'success',
        description: `You have successfully registered secure ex-ante escrow bidding on: "${title}".`
      }
    });
    window.dispatchEvent(event);
  };

  const handleResetRadar = async () => {
    const data = await apiService.getMarketplacePosts();
    setQuickMatches(data.filter(p => p.type === 'Load'));
    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Radar Synchronized',
        type: 'success',
        description: 'All matching SADC dry industrial and refrigerated routes reloaded.'
      }
    });
    window.dispatchEvent(event);
  };

  const categories = viewMode === 'Fleet' 
    ? ['All', 'Heavy', 'Refrigerated', 'Tipper', 'Box Carrier']
    : ['All', 'Load', 'Job', 'RFQ', 'Tender', 'InvitationToTreat'];

  useEffect(() => {
    loadData();
  }, [viewMode]);

  const loadData = async () => {
    setLoading(true);
    if (viewMode === 'Fleet') {
      const data = await apiService.getMarketplaceTrucks();
      setTrucks(data);
    } else {
      const data = await apiService.getMarketplacePosts();
      setPosts(data);
    }
    setLoading(false);
  };

  const filteredTrucks = trucks.filter(t => 
    selectedCategory === 'All' || t.type === selectedCategory
  );

  const filteredPosts = posts.filter(p => 
    selectedCategory === 'All' || p.type === selectedCategory
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <button 
              onClick={() => { setViewMode('Fleet'); setSelectedCategory('All'); }}
              className={`text-2xl font-black tracking-tight transition-all duration-300 ${viewMode === 'Fleet' ? 'text-white scale-100' : 'text-zinc-700 scale-90 hover:text-zinc-500 cursor-pointer'}`}
            >
              Carrier Fleet
            </button>
            <span className="text-zinc-800 text-xl font-black">/</span>
            <button 
              onClick={() => { setViewMode('Opportunities'); setSelectedCategory('All'); }}
              className={`text-2xl font-black tracking-tight transition-all duration-300 ${viewMode === 'Opportunities' ? 'text-white scale-100' : 'text-zinc-700 scale-90 hover:text-zinc-500 cursor-pointer'}`}
            >
              Opportunities
            </button>
          </div>
          <p className="text-sm text-zinc-500">
            {viewMode === 'Fleet' 
              ? 'Verified SADC carrier fleet directory and asset indexing' 
              : 'Public exchange for loads, jobs, and institutional tenders'}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input 
              type="text" 
              placeholder={viewMode === 'Fleet' ? "Search companies..." : "Search loads/jobs..."} 
              className="w-full bg-zinc-950/80 border border-zinc-900 rounded-2xl py-3 pl-12 pr-4 text-xs focus:border-[#276EF1]/50 outline-none transition shadow-2xl"
            />
          </div>
          {viewMode === 'Opportunities' && (
            <button 
              onClick={() => setShowCreateModal(true)}
              className="bg-[#276EF1] text-white p-3 rounded-2xl shadow-xl shadow-[#276EF1]/20 hover:bg-[#276EF1]/90 transition active:scale-95 cursor-pointer"
            >
              <BadgePlus className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Scroller */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition whitespace-nowrap outline-none border-none cursor-pointer ${
              selectedCategory === cat 
                ? 'bg-[#276EF1] text-white shadow-lg shadow-[#276EF1]/20' 
                : 'bg-zinc-950/50 text-zinc-600 border border-zinc-900 hover:text-zinc-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Dynamic SADC Quick Match Feed - Social Logistics Aesthetic */}
      {viewMode === 'Opportunities' && !loading && (
        <div className="bg-[#0b0b0b] border border-zinc-900 rounded-[2.5rem] p-8 space-y-6 relative overflow-hidden">
          {/* Subtle glowing radial background for high tech look */}
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#276EF1]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 relative z-10">
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-1.5 font-mono">
                  <Flame className="w-4 h-4 text-orange-500" />
                  SADC Quick Match Radar
                </h3>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1 leading-normal max-w-lg">
                Swipe left to skip, or click Quick Bid to lock under safe ex-ante escrow conditions.
              </p>
            </div>

            {quickMatches.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={handleResetRadar}
                  className="p-2 border border-zinc-900 bg-zinc-950/60 rounded-xl hover:text-white transition text-zinc-500 cursor-pointer flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest"
                  title="Reload Hub posts"
                >
                  <RotateCcw size={12} />
                  <span>Reset Feed</span>
                </button>
              </div>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {quickMatches.length > 0 ? (
              <div className="relative z-10" key="quickmatch-deck-container">
                {/* Horizontal Scrolling Card Container */}
                <div className="flex gap-6 overflow-x-auto pb-4 pt-1 snap-x scrollbar-hide scroll-smooth pr-1">
                  {quickMatches.map((post) => {
                    const postIsRefrig = post.title.toLowerCase().includes('cool') || post.title.toLowerCase().includes('refrig') || post.description.toLowerCase().includes('temp');
                    const postIsHeavy = post.weight && (parseFloat(post.weight) > 15 || post.weight.toLowerCase().includes('t'));
                    const score = postIsRefrig ? 98 : postIsHeavy ? 94 : 88;

                    return (
                      <motion.div
                        key={post.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9, x: 50 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.8, x: -100 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                        className="shrink-0 w-[290px] sm:w-[320px] bg-zinc-950/90 border border-zinc-900 rounded-[2rem] p-6 relative flex flex-col justify-between hover:border-[#276EF1]/30 transition group select-none cursor-pointer snap-start overflow-hidden shadow-2xl"
                      >
                        {/* Glowing ring matching category */}
                        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#276EF1]/40 via-purple-500/10 to-emerald-400/40" />

                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <span className="text-[8.5px] font-mono tracking-wider font-bold uppercase py-0.5 px-2 bg-zinc-900 text-zinc-400 rounded-full">
                              Match Rank
                            </span>
                            <span className="text-[10px] font-mono font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-tighter">
                              {score}% MATCH
                            </span>
                          </div>

                          <h4 className="text-sm font-black text-white uppercase group-hover:text-[#276EF1] transition duration-300 leading-tight mb-2 truncate text-left">
                            {post.title}
                          </h4>

                          <p className="text-[11px] text-zinc-500 line-clamp-2 text-left leading-normal mb-4">
                            {post.description}
                          </p>

                          <div className="space-y-2 py-3 border-y border-zinc-900/60 mb-5 font-mono text-[10px] text-zinc-400 text-left">
                            <div className="flex justify-between items-center">
                              <span className="text-zinc-650">Route Area:</span>
                              <span className="text-white font-bold">{post.location}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-zinc-650">Time Frame:</span>
                              <span className="text-white font-bold">{post.timeframe || 'ASAP'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-zinc-650">Net Specs:</span>
                              <span className="text-white font-bold">{post.weight || 'Dry Bulk'}</span>
                            </div>
                            <div className="flex justify-between items-center text-emerald-400 font-bold">
                              <span>Dynamic Price:</span>
                              <span>{post.highestBid || post.budget || 'Inquire'} BWP</span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Social Slider matching controls */}
                        <div className="flex gap-2.5 pt-1.5 relative z-10">
                          <button
                            onClick={() => handleSkipQuickMatch(post.id)}
                            className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-850/80 text-zinc-400 border border-zinc-850 hover:text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition flex items-center justify-center gap-1 active:scale-95 border-none"
                          >
                            <span>Skip Cargo</span>
                          </button>
                          <button
                            onClick={() => setActiveQuickBidPost(post)}
                            className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition flex items-center justify-center gap-1 hover:bg-emerald-600 shadow-md shadow-emerald-500/10 active:scale-95 border-none"
                          >
                            <Zap size={10} />
                            <span>Quick Bid</span>
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-10 text-center flex flex-col items-center justify-center space-y-4"
                key="quickmatch-clear-state"
              >
                <div className="w-14 h-14 bg-zinc-950 border border-zinc-900 rounded-full flex items-center justify-center text-emerald-400 animate-bounce">
                  <Check className="w-6 h-6" />
                </div>
                <div className="text-center space-y-1">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">All Matches Cleared</h4>
                  <p className="text-[11px] text-zinc-500 max-w-sm mx-auto leading-relaxed">
                    You have processed or matched all high-density regional cargo in this segment. Tap refresh to reload radar tracking.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetRadar}
                  className="px-5 py-2.5 bg-[#276EF1] text-white rounded-xl hover:bg-blue-600 transition text-[9px] font-black uppercase tracking-widest cursor-pointer flex items-center gap-2 shadow-lg shadow-[#276EF1]/20 border-none"
                >
                  <RotateCcw size={12} />
                  <span>Reset Match Radar</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Main Content Grid */}
      {loading ? (
          <div className="p-10 text-center text-zinc-500 font-mono animate-pulse">Mapping marketplace nodes...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
          {viewMode === 'Fleet' ? (
            filteredTrucks.map(truck => (
              <div 
                key={truck.id} 
                className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] overflow-hidden group hover:border-[#276EF1]/40 transition-all duration-300 hover:shadow-2xl"
              >
                <div className="p-8">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl group-hover:bg-[#276EF1]/10 transition-colors">
                        <Truck className="w-7 h-7 text-zinc-600 group-hover:text-[#276EF1] transition-colors" />
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-white group-hover:text-[#276EF1] transition-colors">{truck.company}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-mono text-zinc-550 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900 uppercase tracking-widest">{truck.type} Logistics</span>
                          <span className="text-zinc-800">•</span>
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                            <span className="text-[10px] font-black text-zinc-300 font-mono">{truck.rating}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <TrustBadge score={truck.trustScore} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900">
                      <span className="text-[9px] text-zinc-700 font-black uppercase tracking-widest block mb-1">Standard Rate</span>
                      <span className="text-base font-black text-white font-mono">{truck.rate}</span>
                    </div>
                    <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900">
                      <span className="text-[9px] text-zinc-700 font-black uppercase tracking-widest block mb-1">Availability</span>
                      <span className="text-xs font-black text-emerald-500 font-mono uppercase tracking-tighter">Instant Assign</span>
                    </div>
                  </div>

                  {/* Trust Score History Sparkline */}
                  <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 mb-6 flex flex-col justify-between">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[9px] text-zinc-650 font-black uppercase tracking-widest block">Trust Score History</span>
                      <span className="text-[9px] font-mono font-bold text-emerald-500 uppercase">Trend: Rising</span>
                    </div>
                    <div className="h-9 w-full mt-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[
                          { run: 'Run 1', score: truck.trustScore - 6 },
                          { run: 'Run 2', score: truck.trustScore - 3 },
                          { run: 'Run 3', score: truck.trustScore - 4 },
                          { run: 'Run 4', score: truck.trustScore - 1 },
                          { run: 'Run 5', score: truck.trustScore - 2 },
                          { run: 'Run 6', score: truck.trustScore }
                        ]} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                          <Line 
                            type="monotone" 
                            dataKey="score" 
                            stroke="#FFC043" 
                            strokeWidth={2} 
                            dot={{ r: 1.5, fill: '#FFC043', strokeWidth: 0 }} 
                            activeDot={{ r: 4 }}
                          />
                          <ChartTooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="bg-black/90 px-2 py-0.5 border border-zinc-850 rounded font-mono text-[9px] text-white">
                                    Score: {payload[0].value}%
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-900 pt-6">
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 cursor-pointer select-none bg-zinc-950 px-2.5 py-1.5 rounded-xl border border-zinc-900">
                        <input 
                          type="checkbox"
                          checked={comparingCarrierIds.includes(truck.id)}
                          onChange={() => {
                            if (comparingCarrierIds.includes(truck.id)) {
                              setComparingCarrierIds(prev => prev.filter(id => id !== truck.id));
                            } else {
                              if (comparingCarrierIds.length >= 3) {
                                // Simple feedback limit
                                const event = new CustomEvent('app-toast', {
                                  detail: {
                                    message: 'Comparison Limit',
                                    type: 'info',
                                    description: 'You can compare a maximum of 3 carriers side-by-side.'
                                  }
                                });
                                window.dispatchEvent(event);
                                return;
                              }
                              setComparingCarrierIds(prev => [...prev, truck.id]);
                            }
                          }}
                          className="rounded border-zinc-800 text-[#276EF1] focus:ring-[#276EF1] accent-[#276EF1] w-3.5 h-3.5 cursor-pointer"
                        />
                        <span className="text-[9px] font-black uppercase tracking-widest font-mono text-zinc-400">Compare</span>
                      </label>
                      
                      <div className="flex items-center gap-1.5 text-zinc-650 font-mono text-[9px] uppercase">
                        <MapPin className="w-3 h-3 text-zinc-700" />
                        <span>Gaborone Terminal A</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button className="text-[10px] font-black text-zinc-600 uppercase tracking-widest hover:text-white transition cursor-pointer bg-transparent border-none">
                        View Fleet
                      </button>
                      <button className="bg-zinc-900 text-white p-2.5 rounded-xl border border-zinc-800 hover:bg-[#276EF1] hover:border-[#276EF1] transition duration-300 group/btn cursor-pointer">
                        <ExternalLink className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            filteredPosts.map((post: MarketplacePost) => (
              <LoadCard key={post.id} post={post} />
            ))
          )}
        </div>
      )}

      {/* Floating Sticky Comparison Trigger Bar */}
      {comparingCarrierIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#090909] border border-zinc-800/80 px-6 py-4 rounded-[2.5rem] shadow-2xl z-50 flex items-center justify-between gap-6 w-[90%] max-w-lg animate-in slide-in-from-bottom-10">
          <div className="text-left space-y-0.5">
            <span className="text-[8px] text-[#276EF1] uppercase tracking-widest font-mono font-black">Carrier Match</span>
            <p className="text-xs text-white font-black font-sans">{comparingCarrierIds.length} of 3 Selected</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setComparingCarrierIds([])}
              className="px-3 py-2 text-[9px] uppercase font-black tracking-widest bg-zinc-950 hover:bg-zinc-90 w-auto rounded-xl text-zinc-550 hover:text-white border border-zinc-900 transition cursor-pointer"
            >
              Clear
            </button>
            <button 
              onClick={() => setShowCompareModal(true)}
              disabled={comparingCarrierIds.length < 2}
              className={`px-4 py-2 text-[9px] uppercase font-black tracking-widest rounded-xl transition flex items-center gap-1 cursor-pointer ${
                comparingCarrierIds.length >= 2 
                  ? 'bg-[#276EF1] text-white shadow-lg shadow-[#276EF1]/25 hover:bg-[#276EF1]/90' 
                  : 'bg-zinc-900 text-zinc-750 border border-zinc-850 cursor-not-allowed'
              }`}
            >
              <span>Compare Now</span>
              {comparingCarrierIds.length < 2 ? (
                <span className="text-[7.5px] font-mono font-normal lowercase">(Select &gt;= 2)</span>
              ) : null}
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {showCompareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCompareModal(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#0c0c0c] border border-zinc-800 w-full max-w-4xl rounded-[2.5rem] overflow-hidden relative shadow-2xl text-left"
            >
              <div className="bg-zinc-900/40 p-8 border-b border-zinc-900/60 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-black text-white tracking-tight uppercase font-serif">Carrier Audit Matrix</h2>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono mt-1">Direct Side-By-Side Trust & Capacity analytics</p>
                </div>
                <button 
                  onClick={() => setShowCompareModal(false)}
                  className="w-9 h-9 rounded-full bg-zinc-950 border border-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-8 overflow-x-auto">
                <table className="w-full text-left font-mono border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-zinc-900">
                      <th className="pb-4 text-[9px] text-zinc-600 uppercase tracking-widest font-black w-1/4">Performance Metrics</th>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map(truck => (
                          <th key={truck.id} className="pb-4 px-6 text-left w-1/4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-[#276EF1]/10 flex items-center justify-center text-white border border-[#276EF1]/20">
                                <Truck className="w-4 h-4 text-[#276EF1]" />
                              </div>
                              <div>
                                <h4 className="text-xs font-sans font-bold text-white truncate max-w-[120px]">{truck.company}</h4>
                                <span className="text-[8px] text-zinc-500 uppercase block">{truck.type} Unit</span>
                              </div>
                            </div>
                          </th>
                        ))
                      }
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-950 text-xs">
                    {/* Trust Score */}
                    <tr>
                      <td className="py-4 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">SADC Trust Rating</td>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map(truck => (
                          <td key={truck.id} className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <TrustBadge score={truck.trustScore} />
                              <span className="text-[10px] font-black text-white">{truck.trustScore}%</span>
                            </div>
                          </td>
                        ))
                      }
                    </tr>

                    {/* Standard Rate */}
                    <tr>
                      <td className="py-4 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">Standard Rate Base</td>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map(truck => (
                          <td key={truck.id} className="py-4 px-6 font-black text-white">
                            {truck.rate}
                          </td>
                        ))
                      }
                    </tr>

                    {/* Rating */}
                    <tr>
                      <td className="py-4 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">Peer Review Star</td>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map(truck => (
                          <td key={truck.id} className="py-4 px-6">
                            <div className="flex items-center gap-1 text-amber-500 font-bold">
                              <Star className="w-3.5 h-3.5 fill-amber-500" />
                              <span>{truck.rating}</span>
                            </div>
                          </td>
                        ))
                      }
                    </tr>

                    {/* Active Bids */}
                    <tr>
                      <td className="py-4 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">Active Platform Bids</td>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map((truck, idx) => {
                          const bids = idx === 0 ? 4 : idx === 1 ? 1 : 3;
                          return (
                            <td key={truck.id} className="py-4 px-6">
                              <span className="bg-zinc-950 px-2 py-1 rounded border border-zinc-900 text-[10px] font-black text-zinc-300">
                                {bids} Active Bids
                              </span>
                            </td>
                          );
                        })
                      }
                    </tr>

                    {/* Average Transit Speed */}
                    <tr>
                      <td className="py-4 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">Avg Transit Speed</td>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map((truck, idx) => {
                          const speed = idx === 0 ? "82 km/h" : idx === 1 ? "74 km/h" : "79 km/h";
                          return (
                            <td key={truck.id} className="py-4 px-6 text-emerald-400 font-bold">
                              {speed}
                            </td>
                          );
                        })
                      }
                    </tr>

                    {/* On-Time Delivery KPIs */}
                    <tr>
                      <td className="py-4 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">On-Time Clearance KPI</td>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map((truck, idx) => {
                          const otd = idx === 0 ? "98.7%" : idx === 1 ? "95.2%" : "91.8%";
                          return (
                            <td key={truck.id} className="py-4 px-6 text-white font-bold">
                              {otd}
                            </td>
                          );
                        })
                      }
                    </tr>

                    {/* Action */}
                    <tr>
                      <td className="py-4 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">Instant Assign</td>
                      {trucks
                        .filter(t => comparingCarrierIds.includes(t.id))
                        .map(truck => (
                          <td key={truck.id} className="py-4 px-6">
                            <button 
                              onClick={() => {
                                setShowCompareModal(false);
                                setComparingCarrierIds([]);
                                const event = new CustomEvent('app-toast', {
                                  detail: {
                                    message: 'Assignment Initiated',
                                    type: 'success',
                                    description: `Direct SADC tender dispatch sequence initialized with ${truck.company}.`
                                  }
                                });
                                window.dispatchEvent(event);
                              }}
                              className="w-full py-2 bg-[#276EF1] text-white rounded-xl hover:bg-[#276EF1]/90 text-[10px] font-black uppercase tracking-widest transition cursor-pointer text-center"
                            >
                              Assign Cargo
                            </button>
                          </td>
                        ))
                      }
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-8 bg-zinc-900/20 border-t border-zinc-900/60 flex justify-end gap-3">
                <button 
                  onClick={() => setShowCompareModal(false)}
                  className="px-6 py-3 bg-zinc-950 text-zinc-440 font-black uppercase tracking-widest rounded-xl border border-zinc-900 hover:text-white transition cursor-pointer text-xs"
                >
                  Close Matrix
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Opportunities Form Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#121212] border border-zinc-800 w-full max-w-xl rounded-[2.5rem] overflow-hidden relative shadow-2xl"
            >
              <div className="bg-zinc-900/50 p-8 border-b border-zinc-800 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">Post Opportunity</h2>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">Broadcast to verified SADC network</p>
                </div>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-hide">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Opportunity Type</label>
                    <select className="w-full bg-zinc-950 border border-zinc-900 rounded-xl py-3 px-4 text-xs text-white focus:border-[#276EF1] outline-none">
                      <option>Load</option>
                      <option>Job</option>
                      <option>Vacancy</option>
                      <option>RFQ</option>
                      <option>Tender</option>
                      <option>Invitation to Treat</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Title / ID</label>
                    <input type="text" placeholder="e.g. 50MT Salt Load" className="w-full bg-zinc-950 border border-zinc-900 rounded-xl py-3 px-4 text-xs text-white focus:border-[#276EF1] outline-none" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Detailed Description</label>
                  <textarea rows={3} placeholder="Provide specs, routes, or requirements..." className="w-full bg-zinc-950 border border-zinc-900 rounded-xl py-3 px-4 text-xs text-white focus:border-[#276EF1] outline-none resize-none" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Location / Route</label>
                    <input type="text" placeholder="Kanye to Gaborone" className="w-full bg-zinc-950 border border-zinc-900 rounded-xl py-3 px-4 text-xs text-white focus:border-[#276EF1] outline-none" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Budget / Deadline</label>
                    <input type="text" placeholder="P12,000 / 25 Jun" className="w-full bg-zinc-950 border border-zinc-900 rounded-xl py-3 px-4 text-xs text-white focus:border-[#276EF1] outline-none" />
                  </div>
                </div>

                <div className="bg-[#276EF1]/5 border border-[#276EF1]/10 p-4 rounded-2xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#276EF1]/10 flex items-center justify-center text-[#276EF1]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <p className="text-[10px] text-zinc-500 leading-relaxed">
                    Responses are directed to your <span className="text-[#276EF1] font-bold">Secured Inbox</span>. All inquirers are pre-verified via SADC Trust Scores.
                  </p>
                </div>
              </div>

              <div className="p-8 bg-zinc-900/30 border-t border-zinc-800 flex gap-3">
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-4 bg-zinc-950 text-zinc-400 text-xs font-black uppercase tracking-widest rounded-2xl border border-zinc-900 hover:text-white transition cursor-pointer"
                >
                  Discard
                </button>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="flex-[2] py-4 bg-[#276EF1] text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-[#276EF1]/20 hover:bg-[#276EF1]/90 transition cursor-pointer"
                >
                  Broadcast Posting
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Streamlined Quick Bid Modal with Prefilled Historical Defaults */}
      <AnimatePresence>
        {activeQuickBidPost && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveQuickBidPost(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#070707] border border-zinc-850 w-full max-w-xl rounded-[2.5rem] overflow-hidden relative shadow-2xl text-left"
            >
              <div className="bg-zinc-950/80 p-8 border-b border-zinc-900 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-black text-white tracking-tight uppercase">Quick Bid Protocol</h2>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1 font-bold">PRE-FILLED CORRIDOR DEFAULTS LOADED</p>
                </div>
                <button 
                  onClick={() => setActiveQuickBidPost(null)}
                  className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 space-y-5 max-h-[65vh] overflow-y-auto scrollbar-hide text-zinc-300">
                
                {/* Visual Highlight card for corresponding opportunity */}
                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 space-y-2">
                  <div className="flex justify-between text-[10px] uppercase font-mono font-bold tracking-wider text-[#276EF1]">
                    <span>Opportunity Detail</span>
                    <span>{activeQuickBidPost.category || 'Corridor Load'}</span>
                  </div>
                  <h3 className="text-sm font-black text-white uppercase">{activeQuickBidPost.title}</h3>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-555 font-mono pt-1">
                    <div>Route: <span className="text-zinc-300 font-bold">{activeQuickBidPost.destination || 'Internal'}</span></div>
                    <div>Shipper: <span className="text-zinc-300 font-bold">{activeQuickBidPost.company}</span></div>
                  </div>
                </div>

                {/* Preconfigured input: Bid Amount with increment controls */}
                <div className="space-y-2 text-left">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 font-mono">Streamlined Bid Offer (BWP)</label>
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono uppercase tracking-widest font-black">
                      AI dynamic sweetspot matched
                    </span>
                  </div>
                  
                  <div className="bg-zinc-950 p-4 rounded-2xl border border-[#276EF1]/30 flex flex-col items-center justify-center space-y-3">
                    <span className="text-2xl font-mono font-black text-white">
                      P{bidValue.toLocaleString()}
                    </span>
                    
                    {/* Micro-adjustment control grid */}
                    <div className="grid grid-cols-4 gap-2 w-full">
                      <button 
                        onClick={() => setBidValue(v => Math.max(1000, v - 500))}
                        className="py-1.5 px-2 bg-zinc-900 rounded-xl text-[9px] font-bold tracking-wider uppercase border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850 active:scale-95 transition"
                      >
                        -P500
                      </button>
                      <button 
                        onClick={() => setBidValue(v => Math.max(100, v - 100))}
                        className="py-1.5 px-2 bg-zinc-900 rounded-xl text-[9px] font-bold tracking-wider uppercase border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850 active:scale-95 transition"
                      >
                        -P100
                      </button>
                      <button 
                        onClick={() => setBidValue(v => v + 100)}
                        className="py-1.5 px-2 bg-zinc-900 rounded-xl text-[9px] font-bold tracking-wider uppercase border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850 active:scale-95 transition"
                      >
                        +P100
                      </button>
                      <button 
                        onClick={() => setBidValue(v => v + 500)}
                        className="py-1.5 px-2 bg-zinc-900 rounded-xl text-[9px] font-bold tracking-wider uppercase border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850 active:scale-95 transition"
                      >
                        +P500
                      </button>
                    </div>
                  </div>
                </div>

                {/* Preconfigured defaults loaded */}
                <div className="space-y-2.5">
                  <span className="text-[9px] font-black uppercase tracking-widest text-zinc-550 font-mono block text-left mb-1">
                    Historical Bidding Vehicle & Driver Presets
                  </span>

                  {/* Selected Truck config */}
                  <div className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-900 text-left">
                    <div>
                      <p className="text-[8px] font-mono text-zinc-600 uppercase font-black">Preassigned Vehicle Fleet Unit</p>
                      <p className="text-xs text-white font-black truncate">{selectedTruck}</p>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-[#FFC043] bg-amber-500/15 border border-amber-500/20 px-2 py-0.5 rounded">Refrig Interlink</span>
                  </div>

                  {/* Selected Driver config */}
                  <div className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-900 text-left">
                    <div>
                      <p className="text-[8px] font-mono text-zinc-600 uppercase font-black">PrDP Certified Local Driver</p>
                      <p className="text-xs text-white font-black truncate">{selectedDriver}</p>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/20 px-2 py-0.5 rounded">99.2% Rating</span>
                  </div>

                  {/* Transit Time estimate info */}
                  <div className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-900 text-left">
                    <div>
                      <p className="text-[8px] font-mono text-zinc-600 uppercase font-black">Corridor Velocity Estimate</p>
                      <p className="text-xs text-white font-black truncate">{transitTime}</p>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-[#276EF1] bg-blue-500/15 border border-blue-500/20 px-2 py-0.5 rounded">Historical Best</span>
                  </div>
                </div>

                {/* Escrow protection agreement check */}
                <label className="flex items-start gap-3 bg-zinc-950/40 p-4 rounded-xl border border-zinc-900 cursor-pointer hover:border-zinc-800 transition text-left">
                  <input 
                    type="checkbox" 
                    checked={agreeEscrow} 
                    onChange={(e) => setAgreeEscrow(e.target.checked)}
                    className="w-4 h-4 rounded border-zinc-800 text-[#276EF1] focus:ring-[#276EF1] mt-0.5" 
                  />
                  <div>
                    <span className="text-xs text-white font-bold block uppercase tracking-wide">Multi-Signature Escrow Lock</span>
                    <span className="text-[10px] text-zinc-650 leading-relaxed block mt-0.5">
                      Check to automatically hold 10% guarantee balance in verified Smart Contract SADC escrow nodes to guarantee on-time transit clearance.
                    </span>
                  </div>
                </label>
              </div>

              <div className="p-8 bg-zinc-950/80 border-t border-zinc-900 flex gap-3">
                <button 
                  onClick={() => setActiveQuickBidPost(null)}
                  className="flex-1 py-4 bg-zinc-900 hover:bg-zinc-850/80 text-zinc-400 hover:text-white text-xs font-black uppercase tracking-widest rounded-2xl border border-zinc-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSubmitQuickBid}
                  disabled={!agreeEscrow}
                  className={`flex-[2] py-4 bg-[#276EF1] text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl transition cursor-pointer ${
                    agreeEscrow ? 'hover:bg-[#276EF1]/90 shadow-blue-500/10' : 'opacity-40 cursor-not-allowed'
                  }`}
                >
                  Lock & Submit Quick Bid
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="hidden lg:block bg-zinc-950 border border-zinc-900 rounded-[2rem] p-8 mt-10">
        <h4 className="text-sm font-black text-white uppercase tracking-widest mb-4">Carrier Compliance Notice</h4>
        <p className="text-xs text-zinc-500 leading-relaxed max-w-3xl">
          All marketplace entities are subjected to ex-ante KYC verification. The trust score calculation includes biometric sign-off history, geofenced delivery accuracy, and peer-to-peer arbitration records. Use mono tokens to ensure precise rate alignment across high-density lists.
        </p>
      </div>
    </div>
  );
}
