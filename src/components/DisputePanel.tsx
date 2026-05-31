import React, { useState } from 'react';
import { LoadDispute, FreightLoad, UserProfile } from '../types';
import { AlertTriangle, Clock, ShieldCheck, CheckCircle2, ChevronRight, FileText, Send, User } from 'lucide-react';

interface DisputePanelProps {
  disputes: LoadDispute[];
  loads: FreightLoad[];
  userProfile: UserProfile;
  onFileDispute: (loadId: string, reason: string, evidenceUrl?: string) => void;
  onResolveDispute: (disputeId: string, resolution: string, refundCarrier: boolean, loadId: string) => void;
}

export default function DisputePanel({ disputes, loads, userProfile, onFileDispute, onResolveDispute }: DisputePanelProps) {
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(null);
  
  // File Dispute states
  const [disputedLoadId, setDisputedLoadId] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // admin resolution states
  const [resolutionText, setResolutionText] = useState('Full carrier payout - POD validated.');

  const activeDispute = disputes.find(d => d.disputeId === selectedDisputeId);

  // Shippers/carriers only see their disputes; admins see ALL disputes (Page 9 spec)
  const filteredDisputes = disputes.filter(d => {
    if (userProfile.role === 'admin') return true;
    
    // Find associated load parent
    const load = loads.find(l => l.loadId === d.loadId);
    if (!load) return d.createdBy === userProfile.userId;

    return d.createdBy === userProfile.userId || load.shipperId === userProfile.userId || load.carrierId === userProfile.userId;
  });

  // Filter loads qualifying for dispute (must be active or delivered but not resolved)
  const disputableLoads = loads.filter(l => {
    if (l.status === 'pending' || l.status === 'bidding') return false;
    // Shippers & carriers can dispute, but only if they belong to it
    return l.shipperId === userProfile.userId || l.carrierId === userProfile.userId;
  });

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputedLoadId || reason.trim().length < 10) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onFileDispute(disputedLoadId, reason);
      setDisputedLoadId('');
      setReason('');
      setIsSubmitting(false);
    }, 1000);
  };

  const handleAdminResolve = (refundCarrier: boolean) => {
    if (!activeDispute) return;
    onResolveDispute(
      activeDispute.disputeId,
      resolutionText,
      refundCarrier,
      activeDispute.loadId
    );
    setSelectedDisputeId(null);
  };

  return (
    <div className="space-y-6 text-slate-100">
      <div className="space-y-1 text-left">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-100 font-sans">National Arbitration & Dispute Centre</h2>
        <p className="text-xs text-slate-450 font-mono">
          LoadMate regulated ex-ante escrow disputes. Cases are mediated manually by independent DRTS-aligned panel agents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* FILING FORM FOR USERS OR CASES LIST */}
        <div className="md:col-span-5 space-y-5">
          {/* File a new dispute */}
          {userProfile.role !== 'admin' && disputableLoads.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-4 text-left">
              <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>File a Payout Dispute</span>
              </h3>
              
              <form onSubmit={handleSubmitDispute} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold">
                    Select Active Freight Load
                  </label>
                  <select
                    value={disputedLoadId}
                    onChange={e => setDisputedLoadId(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none cursor-pointer"
                  >
                    <option value="" className="bg-slate-900">-- Choose active manifest --</option>
                    {disputableLoads.map(l => (
                      <option key={l.loadId} className="bg-slate-900 text-slate-200" value={l.loadId}>
                        {l.cargoType} (P{l.agreedPrice} / Ref: {l.escrowReference})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold">
                    Reason & Audit Evidence (Min 10 chars)
                  </label>
                  <textarea
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    rows={3}
                    required
                    placeholder="Describe issues clearly (e.g., cargo damage, incorrect dropoff, unauthorized delays)..."
                    className="w-full px-3.5 py-2.5 bg-slate-950 text-slate-200 placeholder-slate-650 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !disputedLoadId || reason.length < 10}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-extrabold rounded-xl text-xs shadow-xs transition-colors outline-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>{isSubmitting ? 'Registering Claim...' : 'Open Dispute Case'}</span>
                </button>
              </form>
            </div>
          )}

          {/* Disputes list */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-3.5 text-left">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Ongoing arbitrations</span>
            
            {filteredDisputes.length === 0 ? (
              <p className="text-xs text-slate-505 py-6 text-center">No active disputes registered in this district.</p>
            ) : (
              <div className="space-y-2">
                {filteredDisputes.map(dis => {
                  const isSelected = selectedDisputeId === dis.disputeId;
                  const associatedLoad = loads.find(l => l.loadId === dis.loadId);

                  return (
                    <button
                      key={dis.disputeId}
                      type="button"
                      onClick={() => setSelectedDisputeId(dis.disputeId)}
                      className={`w-full p-3.5 border rounded-xl text-left flex flex-col justify-between transition-all outline-none cursor-pointer ${
                        isSelected 
                          ? 'border-amber-500 bg-amber-500/10' 
                          : 'border-slate-855 bg-slate-950/20 hover:border-slate-750'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-[10px] font-mono text-slate-500 font-bold">ID: {dis.disputeId}</span>
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                          dis.status === 'active' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                          dis.status === 'arbitrating' ? 'bg-amber-500/10 text-amber-450 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20'
                        }`}>
                          {dis.status}
                        </span>
                      </div>

                      <h4 className="text-xs font-extrabold text-slate-205 mt-2 truncate w-full">
                        Load: {associatedLoad?.cargoType || 'Unknown Freight'}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        Claim: {dis.reason}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* DETAILED ARBITRATION DETAILS VIEW */}
        <div className="md:col-span-12 lg:col-span-7">
          {activeDispute ? (
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xs space-y-5 text-left animate-in fade-in duration-300">
              <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-slate-100 uppercase font-mono tracking-wider">Claim Review</h3>
                  <span className="text-[9px] text-slate-500 font-mono">Dispute Ref: {activeDispute.disputeId}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-md border border-rose-500/20">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span className="font-bold">Held in Vault Escrow</span>
                </div>
              </div>

              {/* Dispute statement details */}
              <div className="bg-slate-950 rounded-xl p-4 text-xs space-y-2.5 border border-slate-850">
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <span className="text-slate-500 block font-mono text-[9px] uppercase">FILED BY UID</span>
                    <strong className="text-slate-350 font-bold font-mono">{activeDispute.createdBy}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-mono text-[9px] uppercase">DATE COMMITTED</span>
                    <strong className="text-slate-350 font-semibold">{new Date(activeDispute.createdAt).toLocaleDateString()}</strong>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500 block font-mono text-[9px] uppercase">PLAINTIFF DESCRIPTION</span>
                    <p className="text-slate-205 leading-relaxed mt-1 text-[11px] font-semibold">{activeDispute.reason}</p>
                  </div>
                </div>
              </div>

              {/* Admin decision triggers */}
              {activeDispute.status !== 'resolved' ? (
                userProfile.role === 'admin' ? (
                  <div className="border-t border-slate-850 pt-5 space-y-4">
                    <span className="text-[11px] font-mono text-slate-455 uppercase tracking-widest block font-bold">ADMINISTRATOR ARBITRATION ACTION</span>
                    
                    <div className="space-y-2">
                      <label className="block text-[11px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold">
                        Arbitration Ruling Decrees
                      </label>
                      <input
                        type="text"
                        value={resolutionText}
                        onChange={e => setResolutionText(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none"
                        placeholder="Resolution text..."
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleAdminResolve(true)}
                        className="w-full sm:w-1/2 py-2.5 bg-emerald-500 hover:bg-emerald-450 text-slate-950 font-extrabold rounded-xl text-xs transition-all outline-none cursor-pointer"
                      >
                        Refund Carrier (Pass Cargo Validation)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminResolve(false)}
                        className="w-full sm:w-1/2 py-2.5 bg-rose-550 hover:bg-rose-500 text-slate-200 font-extrabold rounded-xl text-xs transition-all outline-none cursor-pointer"
                      >
                        Refund Shipper (Pass Cargo Claim)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-slate-850 pt-5 flex items-center gap-2 bg-amber-500/5 text-amber-400 text-xs p-3.5 rounded-xl border border-amber-500/10">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500 animate-pulse" />
                    <span>This dispute is in the state active. System administrators are actively reviewing. Escrow funds remain secured.</span>
                  </div>
                )
              ) : (
                <div className="border-t border-slate-850 pt-5 bg-emerald-500/5 text-emerald-400 text-xs p-4 rounded-xl border border-emerald-500/20 space-y-2">
                  <span className="font-bold text-sm block flex items-center gap-1.5">
                    <ShieldCheck className="w-5 h-5" /> Verdict: Resolved
                  </span>
                  <p className="text-slate-300 leading-relaxed font-semibold">
                    Resolution: "{activeDispute.resolution}"
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-16 text-center text-slate-500 text-xs flex flex-col items-center justify-center space-y-3">
              <FileText className="w-10 h-10 text-slate-700 stroke-1 animate-pulse" />
              <div className="space-y-1">
                <p className="font-semibold text-slate-350 text-sm">Select a claim to review</p>
                <p className="max-w-xs leading-normal mx-auto">Click any active dispute card in the left menu to view detailed statements and admin rulings.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
