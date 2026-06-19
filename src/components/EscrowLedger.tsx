import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Lock, 
  Unlock, 
  History, 
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

export default function EscrowLedger() {
  const [balance, setBalance] = useState(24500);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReleasing, setIsReleasing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const act = await apiService.getEscrowActivity();
    const docs = await apiService.getDocs();
    
    // Check if any POD category document status is 'Validated'
    const isPodVerified = docs.some(d => d.category === 'POD' && d.status === 'Validated');

    const updatedActivity = act.map(item => {
      // If the AI PoD photo verification is completed, update status to 'Verified'
      if (item.id === 'ACT-002' && isPodVerified) {
        return {
          ...item,
          status: 'Verified',
          type: 'AI Approved POD',
          cargo: 'Morupule Coals - AI PoD Validated'
        };
      }
      return item;
    });

    setActivity(updatedActivity);
    setLoading(false);
  };

  const handleRelease = async () => {
    setIsReleasing(true);
    // Simulate complex release proof verification
    setTimeout(async () => {
      const releaseAmount = balance;
      setBalance(0);
      
      const newAct = {
        id: `ACT-${Date.now().toString().slice(-3)}`,
        amount: releaseAmount,
        type: 'Successfully Cleared',
        cargo: 'Soda Ash Transit Deliveries',
        status: 'Transferred',
        time: 'Just Now'
      };
      
      await apiService.addEscrowActivity(newAct);
      setActivity(prev => [newAct, ...prev]);
      setIsReleasing(false);
    }, 2000);
  };

  if (loading) return <div className="p-10 text-center animate-pulse font-mono text-zinc-500">Retrieving ledger state...</div>;

  return (
    <div className="space-y-6">
      {/* Platform Header */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
          <span className="w-2 h-8 bg-[#47B275] rounded-full" />
          Escrow Protection
        </h2>
        <p className="text-sm text-zinc-500 mt-1">Ex-ante smart contracts with multi-party signature locks</p>
      </div>

      {/* AI POD Auto-Verification State Check Banner */}
      {activity.some(act => act.id === 'ACT-002' && act.status === 'Verified') && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-5 rounded-3xl flex items-start gap-4 animate-in slide-in-from-top-4 duration-500 text-left">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-1">
              AI PoD Verification Completed & Verified
            </h4>
            <p className="text-[10px] text-zinc-400 leading-relaxed font-sans">
              Our automated SADC OCR document agent verified the visual integrity of the Proof of Delivery document uploaded to the vault. Ledgers have been synchronized and the transaction status on "Morupule Coals Routing" is set to <span className="text-[#47B275] font-black underline">VERIFIED</span>.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Balance Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-[#121212] to-[#070707] border border-[#FFC043]/20 p-6 rounded-[2rem] relative overflow-hidden group shadow-2xl">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#FFC043]/5 rounded-full blur-3xl group-hover:bg-[#FFC043]/10 transition-all duration-700" />
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-10">
                <div className="w-12 h-12 rounded-2xl bg-[#FFC043]/10 flex items-center justify-center text-[#FFC043]">
                  <Wallet className="w-6 h-6" />
                </div>
                <div className="bg-amber-500 text-black text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-2 border-black">
                  Active Hold
                </div>
              </div>

              <span className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-1 block">Account Ledger Balance</span>
              <div className="flex items-baseline gap-2 mb-8">
                <span className="text-3xl font-black text-white font-mono">P{balance.toLocaleString()}</span>
                <span className="text-sm font-bold text-zinc-500 font-mono">BWP</span>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={handleRelease}
                  disabled={balance === 0 || isReleasing}
                  className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-black uppercase tracking-widest transition shadow-xl ${
                    balance > 0 && !isReleasing
                      ? 'bg-[#47B275] text-white shadow-[#47B275]/20 hover:bg-emerald-600' 
                      : 'bg-zinc-900 text-zinc-600 cursor-not-allowed border border-zinc-800'
                  }`}
                >
                  {isReleasing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Decrypting Release...
                    </>
                  ) : balance > 0 ? (
                    <>
                      <Unlock className="w-4 h-4 outline-none border-none" />
                      Claim Verified Release
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 outline-none border-none" />
                      All Funds Cleared
                    </>
                  )}
                </button>
                <button className="w-full py-4 bg-zinc-950 text-zinc-400 text-[10px] font-black uppercase tracking-widest rounded-2xl border border-zinc-900 hover:text-white transition">
                  Audit Transaction Hash
                </button>
              </div>
            </div>
          </div>

          <div className="bg-zinc-950 p-6 rounded-[2rem] border border-zinc-900">
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#276EF1]" />
              Geofence Verification
            </h4>
            <p className="text-[11px] text-zinc-600 leading-relaxed font-sans">
              Funds are automatically released upon delivery confirmation at the destination GPS polygon. Proof of Delivery (POD) must be uploaded to operational vault first.
            </p>
          </div>
        </div>

        {/* Activity List */}
        <div className="lg:col-span-2">
          <div className="bg-zinc-950/40 border border-zinc-900 rounded-[2rem] overflow-hidden flex flex-col h-full shadow-lg">
            <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-zinc-950/60">
              <div className="flex items-center gap-3">
                <History className="w-5 h-5 text-zinc-600" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Escrow Activity Ledger</h3>
              </div>
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Global SADC Nodes Syncing...</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activity.map((act, idx) => (
                <div key={idx} className="group bg-[#070707] border border-zinc-900 p-4 rounded-2xl flex items-center justify-between hover:border-[#276EF1]/30 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      act.type.includes('Cleared') ? 'bg-[#47B275]/10 text-[#47B275]' : 'bg-[#FFC043]/10 text-[#FFC043]'
                    }`}>
                      {act.type.includes('Cleared') ? <ArrowUpRight /> : <Lock />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-[#276EF1] transition-colors">{act.type}</h4>
                      <p className="text-[10px] text-zinc-500 font-sans mt-0.5">{act.cargo}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[8px] font-mono text-zinc-700 uppercase font-bold tracking-tighter bg-zinc-950 px-1.5 py-0.5 rounded">{act.id}</span>
                        <span className="text-[9px] text-zinc-600 font-mono italic">{act.time}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`text-base font-black font-mono ${
                      act.type.includes('Cleared') ? 'text-[#47B275]' : 'text-zinc-200'
                    }`}>
                      {act.type.includes('Cleared') ? '+' : ''}P{act.amount?.toLocaleString()}
                    </p>
                    <span className="text-[9px] font-mono text-[#276EF1] font-black uppercase bg-[#276EF1]/5 px-2 py-0.5 rounded tracking-widest">
                      {act.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-zinc-950/80 border-t border-zinc-900 flex items-center gap-3">
              <Info className="w-4 h-4 text-zinc-650" />
              <p className="text-[9px] text-zinc-600 font-mono tracking-tight font-bold italic">
                All BWP values are vertically aligned to the 4px baseline grid using JetBrains Mono tokens.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
