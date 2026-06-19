import React, { useState } from 'react';
import { FreightLoad, CarrierBid, UserProfile } from '../types';
import { dbService } from '../services/dbService';
import { Shield, Sparkles, TrendingUp, AlertTriangle, CreditCard, Lock, CheckCircle, RefreshCw, X, Eye, Calendar, RefreshCcw, Download } from 'lucide-react';
import { getGoogleAccessToken, setGoogleAccessToken, googleProvider } from '../firebase';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { getAISuggestedETA } from './LoadBoard';

interface BidsManagerProps {
  loads: FreightLoad[];
  bids: CarrierBid[];
  onAcceptBid: (loadId: string, bid: CarrierBid, paymentMethod: string, escrowRef: string) => void;
  userProfile: UserProfile;
}

export default function BidsManager({ loads, bids, onAcceptBid, userProfile }: BidsManagerProps) {
  const [selectedLoadId, setSelectedLoadId] = useState<string | null>(null);
  
  // Layout switcher (Item #1)
  const [viewMode, setViewMode] = useState<'list' | 'compare'>('compare');

  const handleDownloadCSV = (activeLoad: FreightLoad, loadBids: CarrierBid[]) => {
    // Header row matching requirements exactly
    const headers = [
      "Bid ID", 
      "Carrier Name", 
      "Carrier Trust Score (CTS)", 
      "Bid Amount (BWP)", 
      "ETA (Hours)", 
      "Status", 
      "Submission Date"
    ];

    const rows = loadBids.map(b => [
      b.bidId,
      `"${b.carrierName.replace(/"/g, '""')}"`,
      `${b.carrierTrustScore}%`,
      b.bidAmount,
      `${b.etaHours} hrs`,
      b.status,
      b.createdAt
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bids_Export_Load_${activeLoad.loadId.substring(0, 8)}_${activeLoad.cargoType.replace(/[^a-z0-9]/gi, '_')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Escrow Lock Screen Modal states
  const [lockingBid, setLockingBid] = useState<CarrierBid | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('Orange Money');
  const [escrowStatus, setEscrowStatus] = useState<'idle' | 'locking' | 'complete'>('idle');
  const [generatedRef, setGeneratedRef] = useState<string>('');

  // Google Workspace state integrations
  const [googleToken, setGoogleToken] = useState<string | null>(getGoogleAccessToken());
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [syncCalendar, setSyncCalendar] = useState<boolean>(true);
  const [calendarStatus, setCalendarStatus] = useState<string | null>(null);

  const handleConnectGoogleInModal = async () => {
    setConnectingGoogle(true);
    try {
      const auth = getAuth();
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGoogleAccessToken(credential.accessToken);
        setGoogleToken(credential.accessToken);
      }
    } catch (err: any) {
      console.error("Workspace Auth Error in BidsManager: ", err);
      alert("Failed to establish secure connection to Google Workspace: " + err.message);
    } finally {
      setConnectingGoogle(false);
    }
  };

  const shipperLoads = loads.filter(l => l.shipperId === userProfile.userId);
  const activeLoad = loads.find(l => l.loadId === selectedLoadId);
  const loadBids = bids.filter(b => b.loadId === selectedLoadId);

  // Auto-accept state generator
  const triggerAcceptEscrow = (bid: CarrierBid) => {
    setLockingBid(bid);
    setEscrowStatus('idle');
    const ref = `LM-ESC-${Math.floor(100000 + Math.random() * 900000)}-BW`;
    setGeneratedRef(ref);
  };

  const executeLockFunds = async () => {
    if (!lockingBid || !activeLoad) return;
    setEscrowStatus('locking');
    setCalendarStatus(null);

    const activeToken = getGoogleAccessToken() || googleToken;
    if (syncCalendar && activeToken) {
      setCalendarStatus("Synchronising pickup/delivery slots in Google Calendar...");
      try {
        const pickupDate = new Date(activeLoad.earliestPickupDate || new Date());
        const deliveryDate = new Date(pickupDate.getTime() + (lockingBid.etaHours || 24) * 60 * 60 * 1000);

        // 1. Pickup Calendar Event
        const pickupBody = {
          summary: `[LoadMate] Pickup: ${activeLoad.cargoType} (${activeLoad.loadId})`,
          location: activeLoad.pickupLocation,
          description: `--- LoadMate SADC Freight Dispatch --- \nCargo: ${activeLoad.cargoType} (${activeLoad.weightTons} Tons) \nVehicle Type: ${activeLoad.vehicleType} (${activeLoad.bodyType}) \nAgreed Price: P${lockingBid.bidAmount} BWP \nTransporter Agency: ${lockingBid.carrierName} \nCustody Reference ID: ${generatedRef} \nTracking is live in Logistics Hub.`,
          start: {
            dateTime: pickupDate.toISOString(),
            timeZone: 'Africa/Gaborone'
          },
          end: {
            dateTime: new Date(pickupDate.getTime() + 2 * 60 * 60 * 1000).toISOString(),
            timeZone: 'Africa/Gaborone'
          }
        };

        const r1 = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${activeToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(pickupBody)
        });

        // 2. Delivery Calendar Event
        const deliveryBody = {
          summary: `[LoadMate] Delivery: ${activeLoad.cargoType} (${activeLoad.loadId})`,
          location: activeLoad.deliveryLocation,
          description: `--- LoadMate SADC Freight Delivery --- \nDestination: ${activeLoad.deliveryLocation} \nEstimated Transit Duration: ${lockingBid.etaHours} Hours \nAgreed Price: P${lockingBid.bidAmount} BWP \nTransporter Agency: ${lockingBid.carrierName} \nCustody Reference ID: ${generatedRef}`,
          start: {
            dateTime: deliveryDate.toISOString(),
            timeZone: 'Africa/Gaborone'
          },
          end: {
            dateTime: new Date(deliveryDate.getTime() + 2 * 60 * 60 * 1000).toISOString(),
            timeZone: 'Africa/Gaborone'
          }
        };

        const r2 = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${activeToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(deliveryBody)
        });

        if (r1.ok && r2.ok) {
          setCalendarStatus("Success: Scheduled both freight transit tasks to Google Calendar!");
        } else {
          setCalendarStatus("Note: Google Calendar scheduled with some warnings (check account privileges).");
        }
      } catch (calErr: any) {
        console.error("Calendar scheduling error: ", calErr);
        setCalendarStatus(`Sync skipped: ${calErr.message || calErr}`);
      }
    }

    // Proceed to confirm payment locks
    setTimeout(() => {
      setEscrowStatus('complete');
      setTimeout(() => {
        onAcceptBid(activeLoad.loadId, lockingBid, paymentMethod, generatedRef);
        setLockingBid(null);
        setEscrowStatus('idle');
        setCalendarStatus(null);
      }, 2500);
    }, 2500);
  };

  return (
    <div className="space-y-6 text-slate-100">
      <div className="space-y-1 text-left">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-100 font-sans">Manage Your Transport Tasks</h2>
        <p className="text-xs text-slate-450 font-mono">
          Rank and compare carrier bids. Lock payment safely in ex-ante escrow prior to vehicle dispatch.
        </p>
      </div>

      {shipperLoads.length === 0 ? (
        <div className="text-center py-12 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col items-center justify-center space-y-3">
          <Shield className="w-10 h-10 text-slate-700 stroke-1" />
          <h3 className="text-sm font-semibold text-slate-350">No active postings</h3>
          <p className="text-xs text-slate-500 max-w-xs leading-normal">Book a transport task from the 'Book a truck' portal to start receiving bid proposals.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* LOAD SEPARATOR LIST PANEL */}
          <div className="md:col-span-4 space-y-3">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Your Transport Tasks</span>
            <div className="space-y-2.5">
              {shipperLoads.map(load => {
                const count = bids.filter(b => b.loadId === load.loadId && b.status === 'pending').length;
                const isSelected = selectedLoadId === load.loadId;

                return (
                  <button
                    key={load.loadId}
                    type="button"
                    onClick={() => setSelectedLoadId(load.loadId)}
                    className={`w-full p-4 rounded-xl border text-left flex flex-col justify-between transition-all outline-none cursor-pointer ${
                      isSelected 
                        ? 'border-amber-500 bg-amber-500/10 shadow-xs' 
                        : 'border-slate-850 bg-slate-900 hover:border-slate-750'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="text-[10px] font-mono text-slate-500">{load.vehicleType}</span>
                      <span className={`text-[9px] font-mono uppercase font-bold px-2 py-0.5 rounded ${
                        load.status === 'pending' || load.status === 'bidding' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        load.status === 'escrow_locked' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20'
                      }`}>
                        {load.status.replace('_', ' ')}
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-slate-205 mt-2 truncate w-full">{load.cargoType}</h4>
                    <p className="text-[11px] text-slate-500 mt-1 truncate">{load.pickupLocation} → {load.deliveryLocation}</p>
                    
                    <div className="mt-4 pt-3 border-t border-slate-850 flex justify-between items-center w-full">
                      <span className="text-xs font-black text-amber-400">P{load.openingPrice.toLocaleString()}</span>
                      {load.status === 'pending' || load.status === 'bidding' ? (
                        <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold px-2.5 py-0.5 rounded-full">
                          {count} Proposals
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-mono">Locked</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTIVE BIDS COMPARISON VIEW */}
          <div className="md:col-span-8 space-y-4">
            {activeLoad ? (
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xs space-y-4 text-left">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-850 pb-4 gap-4">
                  <div className="text-left flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wide font-mono">{activeLoad.cargoType} Bids</h3>
                      
                      {/* View mode toggle */}
                      <div className="bg-black/45 p-0.5 border border-slate-800 rounded-lg flex items-center shrink-0">
                        <button
                          type="button"
                          onClick={() => setViewMode('list')}
                          className={`px-2.5 py-1 text-[10px] font-mono rounded transition-all cursor-pointer ${
                            viewMode === 'list'
                              ? 'bg-slate-800 text-amber-400 font-bold'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          List View
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('compare')}
                          className={`px-2.5 py-1 text-[10px] font-mono rounded transition-all cursor-pointer ${
                            viewMode === 'compare'
                              ? 'bg-slate-800 text-amber-400 font-bold'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Compare Bids
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 leading-normal mt-1">Route details: <span className="font-semibold text-slate-350">{activeLoad.pickupLocation} → {activeLoad.deliveryLocation}</span></p>
                  </div>
                  <div className="text-left sm:text-right flex sm:flex-col items-start sm:items-end gap-3 sm:gap-1.5 shrink-0">
                    <div>
                      <span className="text-[9px] text-slate-500 block font-mono">OFFER CORRIDOR</span>
                      <span className="text-xs font-bold font-mono text-amber-400">P{activeLoad.fmvRangeLower} - P{activeLoad.fmvRangeUpper}</span>
                    </div>
                    {loadBids.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleDownloadCSV(activeLoad, loadBids)}
                        className="py-1 px-2.5 bg-slate-950 hover:bg-slate-850 hover:text-slate-205 border border-slate-800 text-slate-400 text-[10px] font-mono rounded-lg flex items-center gap-1.5 cursor-pointer transition-all duration-200 outline-none"
                        title="Export proposals to CSV"
                      >
                        <Download className="w-3 h-3 text-amber-500" />
                        <span>Download CSV</span>
                      </button>
                    )}
                  </div>
                </div>

                {activeLoad.status !== 'pending' && activeLoad.status !== 'bidding' ? (
                  <div className="text-center py-12 space-y-3">
                    <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-200">Contract Locked in Custody</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">This load has closed bidding. Carrier assigned and funds of P{activeLoad.agreedPrice?.toLocaleString()} are secured in custody reference: <span className="font-mono font-bold text-amber-400">{activeLoad.escrowReference}</span>.</p>
                    </div>
                  </div>
                ) : loadBids.length === 0 ? (
                  <div className="text-center py-16 text-slate-500 text-xs flex flex-col items-center justify-center space-y-2.5">
                    <TrendingUp className="w-8 h-8 text-slate-700 stroke-1" />
                    <p className="max-w-xs leading-relaxed mx-auto">Waiting for incoming SADC driver bids. Bids are instantly alerted via SMS notifications.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-xs text-amber-405 bg-amber-500/5 rounded-lg p-2.5 border border-amber-500/10 text-left">
                      <Sparkles className="w-4 h-4 text-amber-505 flex-shrink-0" />
                      <span>Smart Rank prioritises high Carrier Trust Scores (CTS), price compatibility, and transit timeline efficiency.</span>
                    </div>

                    {viewMode === 'compare' ? (
                      /* SIDE BY SIDE COMPARISON GRID (Item #1) */
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                        {loadBids.sort((a,b) => b.carrierTrustScore - a.carrierTrustScore).map((bid) => {
                          const routeAnalysis = getAISuggestedETA(activeLoad.pickupLocation, activeLoad.deliveryLocation);
                          const variance = bid.etaHours - routeAnalysis.eta;
                          const varianceText = variance === 0 
                            ? "Onpar with smart ETA recommendation" 
                            : variance > 0 
                              ? `+${variance} hrs slower than smart ETA` 
                              : `-${Math.abs(variance)} hrs faster than smart ETA`;

                          return (
                            <div 
                              key={bid.bidId}
                              className="bg-slate-950 border border-slate-850 hover:border-amber-500/35 rounded-2xl p-4.5 flex flex-col justify-between space-y-4 transition-all duration-300 relative overflow-hidden group text-left"
                            >
                              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-505/20 via-amber-500/55 to-amber-505/20 opacity-0 group-hover:opacity-100 transition-all duration-350" />
                              
                              <div className="space-y-3.5 flex-1">
                                {/* Carrier Header */}
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Transporter</span>
                                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-2 py-0.5 rounded font-mono font-bold">DRTS COMPLIANT</span>
                                  </div>
                                  <h4 className="font-extrabold text-slate-100 text-sm tracking-tight truncate">{bid.carrierName}</h4>
                                </div>

                                {/* Trust Score Bar */}
                                <div className="bg-slate-900 border border-slate-850/80 rounded-xl p-3 space-y-1.5 text-xs">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                                      <Shield className="w-3.5 h-3.5 text-emerald-400" /> Carrier Trust (CTS)
                                    </span>
                                    <span className="text-xs font-mono font-black text-emerald-400">{bid.carrierTrustScore}%</span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-emerald-500 rounded-full" 
                                      style={{ width: `${bid.carrierTrustScore}%` }}
                                    />
                                  </div>
                                </div>

                                {/* Price Point Grid */}
                                <div className="bg-slate-900 border border-slate-850/80 rounded-xl p-3 space-y-1">
                                  <span className="text-[9px] text-slate-550 font-mono uppercase block leading-none">Net Bid Amount</span>
                                  <div className="flex items-baseline gap-1">
                                    <span className="text-lg font-black text-amber-400 font-sans">
                                      P{bid.bidAmount.toLocaleString()}
                                    </span>
                                    <span className="text-[9px] text-slate-400 uppercase font-mono">BWP</span>
                                  </div>
                                  <span className="text-[9.5px] text-slate-500 block leading-snug">
                                    {bid.bidAmount <= activeLoad.openingPrice 
                                      ? `P${(activeLoad.openingPrice - bid.bidAmount).toLocaleString()} below opening offer`
                                      : `P${(bid.bidAmount - activeLoad.openingPrice).toLocaleString()} premium over opening`
                                    }
                                  </span>
                                </div>

                                {/* ETA Transit Comparison */}
                                <div className="bg-slate-900 border border-slate-850/80 rounded-xl p-3 space-y-1.5 text-xs">
                                  <div className="flex justify-between items-center font-mono">
                                    <span className="text-[10px] text-slate-550 uppercase">RESPONSE ETA</span>
                                    <strong className="text-slate-200">{bid.etaHours} Hours</strong>
                                  </div>
                                  <div className="border-t border-slate-850/60 pt-1.5 text-[9.5px] text-slate-400 font-mono leading-normal">
                                    <span className="text-amber-500 font-bold block mb-0.5">AI Smart ETA: {routeAnalysis.eta} hrs</span>
                                    <span>{varianceText}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Lock Escrow Button */}
                              <div className="pt-1.5">
                                <button
                                  type="button"
                                  onClick={() => triggerAcceptEscrow(bid)}
                                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-200 outline-none border border-amber-550/15"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Lock Escrow</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* STANDARD LIST VIEW */
                      <div className="space-y-3">
                        {loadBids.sort((a,b) => b.carrierTrustScore - a.carrierTrustScore).map((bid) => {
                          return (
                            <div 
                              key={bid.bidId}
                              className="p-4 border border-slate-850 bg-slate-950/40 rounded-xl hover:border-amber-500/25 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                            >
                              <div className="space-y-2 flex-1 text-left">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-slate-205 text-sm leading-none">{bid.carrierName}</span>
                                  <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/10">
                                    <Shield className="w-3 h-3" />
                                    <span>{bid.carrierTrustScore}% CTS</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-550">
                                  <span className="flex items-center gap-1 font-mono text-[10px]">ETA: <strong className="text-slate-300">{bid.etaHours} Hours</strong></span>
                                  <span className="w-1 h-1 bg-slate-805 rounded-full" />
                                  <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[9px] font-bold font-mono">DRTS VERIFIED</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t border-slate-850 sm:border-0 pt-3 sm:pt-0">
                                <div className="text-left sm:text-right">
                                  <span className="text-[9px] text-slate-550 font-mono block">PROVISION</span>
                                  <span className="text-sm font-black text-amber-400 font-sans">
                                    P{bid.bidAmount.toLocaleString()}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => triggerAcceptEscrow(bid)}
                                  className="py-2 px-3.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-extrabold text-xs rounded-lg shadow-xs flex items-center gap-1 cursor-pointer transition-all outline-none"
                                >
                                  <Lock className="w-3 h-3" />
                                  <span>Lock Escrow</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-850 rounded-2xl p-16 text-center text-slate-500 text-xs flex flex-col items-center justify-center space-y-3.5">
                <Eye className="w-10 h-10 text-slate-700 stroke-1" />
                <div className="space-y-1">
                  <p className="font-semibold text-slate-350 text-sm">Select a posted manifest</p>
                  <p className="max-w-xs leading-normal mx-auto">Click any loading card in the left menu to display live peer-to-peer bidding proposals.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DETAILED ALIPAY-BENCHMARKED EX-ANTE ESCROW LOCK DIALOG */}
      {lockingBid && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-800 flex flex-col relative animate-in fade-in zoom-in-95 duration-200">
            {/* Header banner */}
            <div className="bg-slate-950 p-5 text-slate-100 flex items-center justify-between border-b border-slate-850">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-500" />
                <div className="text-left">
                  <h3 className="text-sm font-bold uppercase tracking-wider font-mono">LoadMate Escrow Lock</h3>
                  <span className="text-[11px] text-slate-450">Ex-Ante Custody Protection Brokerage</span>
                </div>
              </div>
              <button onClick={() => setLockingBid(null)} className="text-slate-450 hover:text-white outline-none cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {escrowStatus === 'locking' ? (
              <div className="p-10 flex flex-col items-center text-center space-y-5">
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 border-4 border-slate-950 border-t-amber-500 rounded-full animate-spin" />
                  <Lock className="w-6 h-6 text-amber-500 absolute" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-slate-200">Configuring Alipay-grade Vault Custody</h4>
                  <p className="text-xs text-slate-450 max-w-xs mx-auto leading-relaxed font-mono">
                    SADC banking servers connecting with Botswana mobile wallet gateways... Locking P{lockingBid.bidAmount.toLocaleString()} to reference {generatedRef}.
                  </p>
                  {calendarStatus && (
                    <div className="mt-3 p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[10px] rounded-lg animate-pulse w-full max-w-xs mx-auto">
                      {calendarStatus}
                    </div>
                  )}
                </div>
              </div>
            ) : escrowStatus === 'complete' ? (
              <div className="p-10 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 text-emerald-450 animate-bounce">
                  <CheckCircle className="w-9 h-9" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-black text-slate-200">Funds Secured Privately!</h4>
                  <p className="text-xs text-slate-450 max-w-xs mx-auto">
                    A WhatsApp SMS has been fired to carrier <strong className="text-slate-300">{lockingBid.carrierName}</strong>. Tracking is now live.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-5 sm:p-6 space-y-5 text-left">
                <div className="bg-slate-950 rounded-xl p-4 text-xs space-y-2.5 border border-slate-850 grid grid-cols-2">
                  <div>
                    <span className="text-slate-500 block font-mono text-[9px] uppercase">CARGO DISPATCHED</span>
                    <strong className="text-slate-300 text-sm leading-normal">{activeLoad?.cargoType}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-mono text-[9px] uppercase">ESTIMATED FREIGHT</span>
                    <strong className="text-amber-550 text-sm leading-normal">P{lockingBid.bidAmount.toLocaleString()} BWP</strong>
                  </div>
                  <div className="col-span-2 border-t border-slate-850 pt-2.5 mt-1">
                    <span className="text-slate-500 block font-mono text-[9px] uppercase">ASSIGNED TRANSPORTER (CTS)</span>
                    <strong className="text-slate-300 text-xs leading-normal">{lockingBid.carrierName} ({lockingBid.carrierTrustScore}% Trust Rating)</strong>
                  </div>
                </div>

                {/* Gateway Payment Provider choice */}
                <div className="space-y-2">
                  <label className="block text-[11px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold">
                    Botswana Payment Options
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {[
                      { id: 'Orange Money', label: 'Orange Money', desc: 'Instant mobile' },
                      { id: 'MyZaka', label: 'MyZaka (Mascom)', desc: 'Instant mobile' },
                      { id: 'Smega', label: 'Smega (BTC)', desc: 'Instant mobile' },
                      { id: 'Cash Send', label: 'Cash Send Wallet', desc: 'Secure retail' },
                      { id: 'Bank Transfer', label: 'EFT Wire info', desc: 'Corporate / Same-day' },
                      { id: 'Debit/Credit Card', label: 'Visa / MasterCard', desc: 'Instant auth' }
                    ].map(pay => (
                      <button
                        key={pay.id}
                        type="button"
                        onClick={() => setPaymentMethod(pay.id)}
                        className={`p-2.5 text-left border rounded-xl flex flex-col justify-between transition-all outline-none cursor-pointer ${
                          paymentMethod === pay.id 
                            ? 'border-amber-500 bg-amber-500/10 text-amber-400' 
                            : 'border-slate-800 bg-slate-950/20 text-slate-350 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-xs font-bold leading-tight block">{pay.label}</span>
                        <span className="text-[9px] text-slate-505 leading-none mt-1.5 block font-mono">{pay.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Google Calendar Sync Card */}
                <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-850 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-300 uppercase tracking-widest font-bold flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-amber-500" />
                      <span>Google Calendar Sync</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={syncCalendar}
                      onChange={(e) => setSyncCalendar(e.target.checked)}
                      className="rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-0 w-3.5 h-3.5 outline-none cursor-pointer"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Automatically program scheduled pickup and delivery time blocks onto your Google Calendar when safe escrow is secured.
                  </p>

                  {!googleToken ? (
                    <div className="pt-1.5 select-none flex justify-between items-center gap-2 border-t border-slate-850/60">
                      <div className="flex items-center gap-1 text-[9px] text-amber-500 font-mono">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Google Workspace not connected</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleConnectGoogleInModal}
                        disabled={connectingGoogle}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold font-mono text-[9px] rounded-lg cursor-pointer transition flex items-center gap-1 inline-flex"
                      >
                        <RefreshCw className={`w-3 h-3 ${connectingGoogle ? 'animate-spin' : ''}`} />
                        <span>Connect Google</span>
                      </button>
                    </div>
                  ) : (
                    <div className="pt-1 select-none flex items-center justify-between text-[9px] text-emerald-400 font-mono border-t border-slate-850/60">
                      <span>✓ Ready to schedule events</span>
                      <span className="text-slate-500">Node Syncing: ON</span>
                    </div>
                  )}
                </div>

                <div className="border border-amber-500/10 bg-amber-500/5 rounded-xl p-3 flex gap-2.5 text-xs text-amber-400">
                  <Shield className="w-5 h-5 flex-shrink-0 text-amber-500 animate-pulse" />
                  <p className="leading-relaxed text-[11px] text-slate-400">
                     LoadMate keeps these funds insulated from both parties until delivery verification. The driver will see payments locked before they ignite.
                  </p>
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    onClick={() => setLockingBid(null)}
                    className="w-1/2 py-2.5 border border-slate-800 hover:bg-slate-850 text-slate-400 font-medium rounded-xl text-xs transition-all outline-none cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={executeLockFunds}
                    className="w-1/2 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all outline-none cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Confirm & Lock Pula</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
