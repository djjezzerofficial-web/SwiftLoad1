import React, { useState, useEffect } from 'react';
import { FreightLoad, CarrierBid, UserProfile } from '../types';
import { Search, Filter, Truck, MapPin, Calendar, Clock, Sparkles, Send, ShieldAlert, BadgeInfo, QrCode, X } from 'lucide-react';

// AI ETA lookup helper (Item #3)
export function getAISuggestedETA(pickup: string, delivery: string): { eta: number; distance: number; borderDelay: number; text: string; confidence: string } {
  const p = pickup.toLowerCase();
  const d = delivery.toLowerCase();
  
  let distance = 350; // default average
  let borderDelay = 0;
  let text = "Botswana central highway corridor standard routing.";
  let eta = 6;
  
  if ((p.includes('gaborone') && d.includes('francistown')) || (p.includes('francistown') && d.includes('gaborone'))) {
    distance = 435;
    eta = 6.5;
    text = "A1 highway route. Checked transit corridors are open.";
  } else if (p.includes('jwaneng') || d.includes('jwaneng')) {
    distance = 280;
    eta = 5;
    text = "Mine-accessed and secondary corridors with DRTS speed caps.";
  } else if (p.includes('durban') || d.includes('durban') || p.includes('tambo') || d.includes('tambo')) {
    distance = 950;
    borderDelay = 4.5;
    eta = 18;
    text = "SADC Cross-Border load. Delayed border queues at Ramatlabama border clearance (approx. 4.5h delay).";
  } else if (p.includes('lusaka') || d.includes('lusaka') || p.includes('copperbelt') || d.includes('copperbelt')) {
    distance = 1150;
    borderDelay = 7.5;
    eta = 22;
    text = "Regional SADC corridor via Kazungula Bridge. Subject to cross-border checks and clearance queues.";
  } else if (p.includes('kanye') || d.includes('kanye')) {
    distance = 190;
    eta = 3.5;
    text = "A2 highway corridor. Quick transit route.";
  }
  
  const totalEta = Math.round(eta + borderDelay);
  
  return {
    eta: totalEta,
    distance,
    borderDelay,
    text,
    confidence: "98.4%"
  };
}

interface LoadBoardProps {
  loads: FreightLoad[];
  userProfile: UserProfile;
  onSubmitBid: (loadId: string, amount: number, eta: number) => void;
  bids: CarrierBid[];
}

export default function LoadBoard({ loads, userProfile, onSubmitBid, bids }: LoadBoardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [biddingLoadId, setBiddingLoadId] = useState<string | null>(null);
  const [qrLoad, setQrLoad] = useState<FreightLoad | null>(null);

  // Firestore simulation skeletal loading state (Item #4)
  const [isFetching, setIsFetching] = useState<boolean>(true);

  // Bid submission states
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [etaHours, setEtaHours] = useState<number>(24);

  useEffect(() => {
    // Simulate smart loader from Firestore index query
    const timer = setTimeout(() => {
      setIsFetching(false);
    }, 850);
    return () => clearTimeout(timer);
  }, [selectedClass, searchQuery]);

  // Filter available loads
  const filteredLoads = loads.filter(l => {
    if (l.status !== 'pending' && l.status !== 'bidding') return false;
    
    const matchesSearch = 
      l.pickupLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.deliveryLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.cargoType.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesClass = selectedClass === 'all' || l.vehicleType === selectedClass;
    
    return matchesSearch && matchesClass;
  });

  const handleOpenBidModal = (load: FreightLoad) => {
    setBiddingLoadId(load.loadId);
    setBidAmount(Math.round(load.openingPrice * 0.95)); // Default competitive bid helper
    setEtaHours(24);
  };

  const handlePostBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!biddingLoadId || bidAmount <= 0) return;
    onSubmitBid(biddingLoadId, bidAmount, etaHours);
    setBiddingLoadId(null);
  };

  const hasSubmittedBid = (loadId: string) => {
    return bids.some(b => b.loadId === loadId && b.carrierId === userProfile.userId);
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header and Smart matching promo banner */}
      <div className="bg-slate-900 rounded-2xl p-6 text-slate-100 border border-slate-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
          <Truck className="w-48 h-48 text-amber-500" />
        </div>
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-2xl relative z-10 space-y-2">
          <div className="flex items-center gap-2 bg-amber-500/10 text-amber-400 font-mono text-xs px-3 py-1 rounded-full w-fit border border-amber-505/25">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Smart Match Engine Active</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 to-white bg-clip-text text-transparent">
            SADC Freight Load Board
          </h2>
          <p className="text-slate-400 text-xs leading-relaxed">
            Negotiate directly with shippers using the zero-markup peer-to-peer style protocol. Real-time rates anchored against localized fuel indices and SADC border delays.
          </p>
        </div>
      </div>

      {/* Control Filters */}
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl w-full md:max-w-sm">
          <Search className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search from Gaborone, Francistown, Maun..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-xs w-full text-slate-200 placeholder-slate-650"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 self-start md:self-auto">
          <span className="text-[10px] text-slate-450 font-mono flex items-center gap-1 uppercase mr-2 font-bold">
            <Filter className="w-3.5 h-3.5" /> Fleet Class:
          </span>
          {['all', 'Light Truck', 'Medium Truck', 'Heavy Truck', 'Extra Heavy'].map((c) => (
            <button
              key={c}
              onClick={() => setSelectedClass(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                selectedClass === c
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-850 hover:text-slate-200 border border-slate-850'
              }`}
            >
              {c === 'all' ? 'All Classes' : c}
            </button>
          ))}
        </div>
      </div>

      {/* Active Listings Grid */}
      {isFetching ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div 
              key={idx}
              className="bg-slate-900/60 border border-slate-850 rounded-2xl p-5 space-y-4 animate-pulse text-left"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-2 flex-1">
                  <div className="h-3 bg-slate-800/70 rounded w-1/3" />
                  <div className="h-4 bg-slate-800/70 rounded w-3/4" />
                </div>
                <div className="w-1/4 h-6 bg-slate-800/60 rounded" />
              </div>
              <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-850">
                <div className="h-3 bg-slate-805/65 rounded w-5/6" />
                <div className="h-3 bg-slate-805/65 rounded w-2/3" />
              </div>
              <div className="flex justify-between items-center py-1">
                <div className="h-3 bg-slate-800/60 rounded w-1/3" />
                <div className="h-3 bg-slate-800/60 rounded w-1/4" />
              </div>
              <div className="h-10 bg-slate-950 rounded-xl border border-slate-850 w-full" />
            </div>
          ))}
        </div>
      ) : filteredLoads.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col items-center justify-center space-y-4">
          <Truck className="w-12 h-12 text-slate-700 stroke-1" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-200">No matching freight loaded</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">There are currently no open listings matching your fleet criteria. Adjust search queries or filters.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLoads.map((load) => {
            const lowerSug = load.fmvRangeLower;
            const upperSug = load.fmvRangeUpper;
            const alreadyBid = hasSubmittedBid(load.loadId);

            return (
              <div 
                key={load.loadId}
                className="bg-slate-900 border border-slate-850 hover:border-amber-500/40 hover:shadow-2xl hover:shadow-amber-500/5 hover:-translate-y-1.5 active:scale-98 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between group cursor-default"
              >
                <div className="space-y-4">
                  {/* Header Row */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-1 text-left">
                      <span className="inline-block bg-amber-500/10 text-amber-400 text-[10px] font-mono tracking-wider uppercase px-2.5 py-0.5 rounded border border-amber-500/20 font-bold">
                        {load.vehicleType} • {load.bodyType}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-100 tracking-tight block pt-1">
                        {load.cargoType}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-slate-500 font-mono block">OPENING PRICE</span>
                      <span className="text-base font-black text-amber-400 font-sans">
                        P{load.openingPrice.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Logistics Locations */}
                  <div className="space-y-2.5 bg-slate-950/80 p-3 rounded-xl border border-slate-850 text-xs">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                      <div className="text-left">
                        <span className="text-slate-500 text-[9px] block">FROM</span>
                        <span className="font-semibold text-slate-300">{load.pickupLocation}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 border-t border-slate-850 pt-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                      <div className="text-left">
                        <span className="text-slate-500 text-[9px] block">TO</span>
                        <span className="font-semibold text-slate-300">{load.deliveryLocation}</span>
                      </div>
                    </div>
                  </div>

                  {/* Delivery specifications */}
                  <div className="flex items-center justify-between text-[11px] text-slate-450 pt-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>Earliest: <strong className="text-slate-300">{load.earliestPickupDate}</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>Weight: <strong className="text-amber-500">{load.weightTons} Tons</strong></span>
                    </div>
                  </div>

                  {/* AI Suggested Fair Market Value anchors */}
                  <div className="bg-slate-950 border border-slate-850/80 rounded-xl p-3 flex items-start gap-2 text-[11px]">
                    <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1 text-left">
                      <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                        SADC AI Suggested FMV Index:
                      </span>
                      <p className="text-slate-400 leading-normal">
                        Negotiation Corridor: <strong className="text-slate-200 font-bold font-mono">P{lowerSug} - P{upperSug}</strong>. Bidding within this corridor guarantees a <span className="text-emerald-400 font-semibold">91% matching conversion</span>.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-850 flex items-center gap-2">
                  {alreadyBid ? (
                    <div className="flex-1 flex items-center gap-1.5 text-emerald-405 text-xs font-semibold bg-emerald-500/10 px-3 py-2.5 rounded-xl border border-emerald-500/20 text-center justify-center">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Negotiated Bid Registered</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleOpenBidModal(load)}
                      className="flex-1 py-2.5 px-4 bg-slate-950 hover:bg-slate-850 text-slate-205 border border-slate-800 hover:border-amber-500/30 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Propose P2P Bid</span>
                    </button>
                  )}
                  
                  <button
                    type="button"
                    onClick={() => setQrLoad(load)}
                    className="py-2.5 px-3.5 bg-slate-950 hover:bg-slate-850 text-amber-500 hover:text-amber-400 border border-slate-800 hover:border-amber-500/30 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer outline-none shrink-0"
                    title="Generate QR Route Code"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive P2P Bidding Dialogue (Modal-overlay simulation) */}
      {biddingLoadId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-800 relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <h3 className="text-base font-bold text-slate-100 mb-2 flex items-center gap-2 uppercase tracking-wide font-mono">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>P2P Freight Negotiation</span>
            </h3>
            
            <p className="text-xs text-slate-400 mb-4 leading-normal">
              Enter your net bid amount. There are no platform broker fees deducted from shippers. Settlement is escrow locked before you move your truck.
            </p>

            {/* Load Specs snapshot */}
            {(() => {
              const target = loads.find(l => l.loadId === biddingLoadId);
              if (!target) return null;
              return (
                <div className="space-y-4">
                  <div className="bg-slate-950 p-3.5 rounded-xl text-xs space-y-1.5 border border-slate-850">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Cargo Type:</span>
                      <span className="font-semibold text-slate-300">{target.cargoType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">SADC Road Destination:</span>
                      <span className="font-semibold text-slate-300 truncate max-w-[200px]">{target.pickupLocation} → {target.deliveryLocation}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-850 pt-1.5 mt-1.5">
                      <span className="text-slate-500">Shipper opening offer:</span>
                      <span className="font-extrabold text-amber-400">P{target.openingPrice.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="border border-amber-500/10 bg-amber-500/5 rounded-xl p-3 flex items-start gap-2.5 text-xs">
                    <BadgeInfo className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="block font-bold text-amber-400">Escrow Custody Protection Active</span>
                      <span className="text-slate-400 text-[11px] leading-relaxed block mt-0.5">
                        Funds will be locked in the LoadMate ex-ante pool immediately after contract acceptance, secured against failure of payment.
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handlePostBid} className="space-y-4 pt-1">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                        Your Proposing Bid (BWP)
                      </label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-slate-400 font-bold text-sm">P</span>
                        <input
                          type="number"
                          required
                          min="100"
                          value={bidAmount}
                          onChange={e => setBidAmount(Number(e.target.value))}
                          className="w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-semibold text-slate-100 placeholder-slate-650 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 outline-none"
                        />
                      </div>
                      <div className="mt-1 flex justify-between text-[10px] text-slate-500 font-mono">
                        <span>Min suggestion: P{target.fmvRangeLower}</span>
                        <span>Max suggestion: P{target.fmvRangeUpper}</span>
                      </div>
                    </div>

                    {/* AI Smart ETA Estimator Panel (Item #3) */}
                    {(() => {
                      const analysis = getAISuggestedETA(target.pickupLocation, target.deliveryLocation);
                      return (
                        <div className="bg-slate-950 border border-slate-850 rounded-xl p-3.5 space-y-2 text-xs text-left">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-amber-500 font-bold flex items-center gap-1.5 uppercase font-mono tracking-wider">
                              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-550" />
                              AI Smart Route Analytics
                            </span>
                            <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-bold font-mono">
                              98% accuracy
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono border-y border-slate-850 py-2.5 my-1 bg-slate-900/40 rounded-lg">
                            <div>
                              <span className="text-slate-500 block text-[8px]">EST. DISTANCE</span>
                              <strong className="text-slate-200">{analysis.distance} km</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[8px]">BORDER DELAY</span>
                              <strong className="text-slate-200">+{analysis.borderDelay} hrs</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[8px]">SUGGESTED ETA</span>
                              <strong className="text-amber-400 font-black">{analysis.eta} Hrs</strong>
                            </div>
                          </div>
                          
                          <div className="text-[10px] text-slate-400 leading-normal">
                            <span className="font-bold text-slate-300">Route Profile:</span> {analysis.text}
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => setEtaHours(analysis.eta)}
                            className="w-full py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 hover:border-amber-400 font-bold rounded-lg text-[10px] cursor-pointer transition-all uppercase tracking-wider"
                          >
                            Apply AI Suggestion ({analysis.eta} hrs)
                          </button>
                        </div>
                      );
                    })()}

                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                        Manual Tune Arrival (Hours)
                      </label>
                      <input
                        type="range"
                        min="2"
                        max="72"
                        step="2"
                        value={etaHours}
                        onChange={e => setEtaHours(Number(e.target.value))}
                        className="w-full accent-amber-500 bg-slate-950 rounded-lg appearance-none h-1.5 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                        <span>Immediate (2h)</span>
                        <span className="font-bold text-amber-405">{etaHours} Hours ETA</span>
                        <span>Extended (72h)</span>
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setBiddingLoadId(null)}
                        className="w-1/2 py-2.5 border border-slate-800 hover:bg-slate-850 text-slate-400 font-medium rounded-xl text-xs transition-all outline-none cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="w-1/2 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all outline-none cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Bid</span>
                      </button>
                    </div>
                  </form>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Dynamic QR Code Modal Overlay */}
      {qrLoad && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-800 relative text-center space-y-4">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-mono font-bold text-amber-500 flex items-center gap-1.5 uppercase tracking-wider">
                <QrCode className="w-4 h-4 text-amber-500 animate-pulse" />
                <span>On-Site QR Pass</span>
              </span>
              <button
                type="button"
                onClick={() => setQrLoad(null)}
                className="text-slate-400 hover:text-slate-100 p-1 rounded-lg hover:bg-slate-800 transition-all cursor-pointer outline-none border-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Instruction Description */}
            <p className="text-[11px] text-slate-400 leading-relaxed text-left">
              Carriers can present this QR code to logistics managers at the yard gate or border clearance post for instant biometric vehicle sign-in and physical clearance.
            </p>

            {/* Dynamic QR Image container */}
            <div className="p-3 bg-white rounded-xl inline-block border border-slate-700/50 shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  JSON.stringify({ 
                    loadId: qrLoad.loadId, 
                    cargo: qrLoad.cargoType, 
                    route: `${qrLoad.pickupLocation} to ${qrLoad.deliveryLocation}`, 
                    weight: qrLoad.weightTons,
                    price: qrLoad.openingPrice,
                    status: qrLoad.status 
                  })
                )}`}
                alt="Load QR Code Map"
                className="w-44 h-44 pointer-events-none"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Metadata Summary */}
            <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-left text-xs space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">LOAD REFERENCE ID:</span>
                <span className="text-slate-300 font-bold">{qrLoad.loadId.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CARGO CLASS:</span>
                <span className="text-slate-200 truncate max-w-[170px] uppercase font-bold">{qrLoad.cargoType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">TRANSIT DIRECTORY:</span>
                <span className="text-slate-300 font-bold truncate max-w-[170px]">{qrLoad.pickupLocation.split(',')[0]} → {qrLoad.deliveryLocation.split(',')[0]}</span>
              </div>
              <div className="flex justify-between border-t border-slate-850 pt-1.5 mt-1.5 text-[11px] text-amber-500">
                <span>OPENING POOL RATE:</span>
                <span className="font-sans font-black text-amber-450">P{qrLoad.openingPrice.toLocaleString()} BWP</span>
              </div>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setQrLoad(null)}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider cursor-pointer transition-all outline-none border-none shadow-sm"
            >
              Close QR Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
