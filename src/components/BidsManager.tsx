import React, { useState } from 'react';
import { FreightLoad, CarrierBid, UserProfile } from '../types';
import { dbService } from '../services/dbService';
import { Shield, Sparkles, TrendingUp, AlertTriangle, CreditCard, Lock, CheckCircle, RefreshCw, X, Eye } from 'lucide-react';

interface BidsManagerProps {
  loads: FreightLoad[];
  bids: CarrierBid[];
  onAcceptBid: (loadId: string, bid: CarrierBid, paymentMethod: string, escrowRef: string) => void;
  userProfile: UserProfile;
}

export default function BidsManager({ loads, bids, onAcceptBid, userProfile }: BidsManagerProps) {
  const [selectedLoadId, setSelectedLoadId] = useState<string | null>(null);
  
  // Escrow Lock Screen Modal states
  const [lockingBid, setLockingBid] = useState<CarrierBid | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('Orange Money');
  const [escrowStatus, setEscrowStatus] = useState<'idle' | 'locking' | 'complete'>('idle');
  const [generatedRef, setGeneratedRef] = useState<string>('');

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

  const executeLockFunds = () => {
    if (!lockingBid || !activeLoad) return;
    setEscrowStatus('locking');

    // Simulate highly satisfying Alipay vault lock vault animation
    setTimeout(() => {
      setEscrowStatus('complete');
      setTimeout(() => {
        onAcceptBid(activeLoad.loadId, lockingBid, paymentMethod, generatedRef);
        setLockingBid(null);
        setEscrowStatus('idle');
      }, 1500);
    }, 2000);
  };

  return (
    <div className="space-y-6 text-slate-100">
      <div className="space-y-1 text-left">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-100 font-sans">Manage Your Shipping Manifests</h2>
        <p className="text-xs text-slate-450 font-mono">
          Rank and compare carrier bids. Lock payment safely in ex-ante escrow prior to vehicle dispatch.
        </p>
      </div>

      {shipperLoads.length === 0 ? (
        <div className="text-center py-12 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col items-center justify-center space-y-3">
          <Shield className="w-10 h-10 text-slate-700 stroke-1" />
          <h3 className="text-sm font-semibold text-slate-350">No active postings</h3>
          <p className="text-xs text-slate-500 max-w-xs leading-normal">Post a load manifest from the Post Load portal to start receiving bid proposals.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* LOAD SEPARATOR LIST PANEL */}
          <div className="md:col-span-4 space-y-3">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Your Posted Manifests</span>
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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-850 pb-4 gap-2">
                  <div className="text-left">
                    <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wide font-mono">{activeLoad.cargoType} Bids</h3>
                    <p className="text-xs text-slate-500 leading-normal">Route details: <span className="font-semibold text-slate-350">{activeLoad.pickupLocation} → {activeLoad.deliveryLocation}</span></p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-[9px] text-slate-500 block font-mono">OFFER CORRIDOR</span>
                    <span className="text-xs font-bold font-mono text-amber-400">P{activeLoad.fmvRangeLower} - P{activeLoad.fmvRangeUpper}</span>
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
                    <div className="flex items-center gap-1.5 text-xs text-amber-405 bg-amber-500/5 rounded-lg p-2.5 border border-amber-500/10">
                      <Sparkles className="w-4 h-4 text-amber-505 flex-shrink-0" />
                      <span>Smart Rank prioritises high Carrier Trust Scores (CTS) and compliant documentation.</span>
                    </div>

                    <div className="space-y-3">
                      {loadBids.sort((a,b) => b.carrierTrustScore - a.carrierTrustScore).map((bid) => {
                        return (
                          <div 
                            key={bid.bidId}
                            className="p-4 border border-slate-850 bg-slate-950/40 rounded-xl hover:border-amber-500/25 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                          >
                            <div className="space-y-1.5 flex-1 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-205 text-sm leading-none">{bid.carrierName}</span>
                                <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/10">
                                  <Shield className="w-3 h-3" />
                                  <span>{bid.carrierTrustScore}% CTS</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-slate-500">
                                <span className="flex items-center gap-1 font-mono text-[10px]">ETA: <strong className="text-slate-350">{bid.etaHours} Hours</strong></span>
                                <span className="w-1 h-1 bg-slate-800 rounded-full" />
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
