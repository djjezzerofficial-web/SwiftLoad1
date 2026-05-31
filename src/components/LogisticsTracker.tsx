import React, { useState, useEffect } from 'react';
import { FreightLoad, UserProfile } from '../types';
import { Map, MessageSquare, Truck, CheckCircle2, ChevronRight, Camera, RefreshCw, AlertTriangle, Send, User } from 'lucide-react';

interface LogisticsTrackerProps {
  loads: FreightLoad[];
  userProfile: UserProfile;
  onUpdateStatus: (loadId: string, status: FreightLoad['status'], additional?: Partial<FreightLoad>) => void;
}

export default function LogisticsTracker({ loads, userProfile, onUpdateStatus }: LogisticsTrackerProps) {
  const [selectedLoadId, setSelectedLoadId] = useState<string | null>(null);
  
  // Chat stream states
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System AI Support', text: 'Dumela! Welcome to LoadMate live SADC tracking. You can message drivers or converse in English/Setswana with our AI bot.', time: '10:14' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  // PoD file simulation
  const [podUploading, setPodUploading] = useState(false);
  const [podPhoto, setPodPhoto] = useState<string | null>(null);

  // Filter loads relevant to the current user (either shipper or carrier)
  const activeTrackerLoads = loads.filter(l => {
    // Only loads in active logistics pipeline (escrow_locked, collected, delivered)
    if (l.status !== 'escrow_locked' && l.status !== 'collected' && l.status !== 'delivered') return false;

    if (userProfile.role.includes('shipper')) {
      return l.shipperId === userProfile.userId;
    } else {
      return l.carrierId === userProfile.userId;
    }
  });

  const activeLoad = loads.find(l => l.loadId === selectedLoadId);

  // Custom GPS Simulator on tick
  const [simulatedProgress, setSimulatedProgress] = useState(35);
  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedProgress(prev => {
        if (prev >= 100) return 100;
        return prev + 1.2;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [selectedLoadId]);

  // Reset simulated progress when active load changes
  useEffect(() => {
    setSimulatedProgress(activeLoad?.status === 'collected' ? 45 : activeLoad?.status === 'delivered' ? 100 : 10);
  }, [selectedLoadId, activeLoad?.status]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim()) return;

    const userMessage = {
      sender: userProfile.fullName,
      text: newMsg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    const inputMsg = newMsg.toLowerCase();
    setNewMsg('');

    // NLP Bot translation / conversational auto-reply (PDF NLP support bot)
    setTimeout(() => {
      let botResponse = "Our automated Smart Match is monitoring this shipment. Fuel and geofence triggers are in sync.";
      
      // Keywords translation check
      if (inputMsg.includes('dumela') || inputMsg.includes('le kae') || inputMsg.includes('re a go amogela')) {
        botResponse = "Dumela rra/mma! Ke nna NLP bot ya LoadMate. Ke ka go thusa ka eng gompieno? (Hello! How can I assist you with your freight today?)";
      } else if (inputMsg.includes('where') || inputMsg.includes('tracking') || inputMsg.includes('kwa kae')) {
        botResponse = `The truck GPS reports active coordinates near Mahalapye. ETA is approximately ${Math.round((100 - simulatedProgress) / 8) + 1} hours remaining. Check the map HUD.`;
      } else if (inputMsg.includes('payout') || inputMsg.includes('escrow') || inputMsg.includes('madi')) {
        botResponse = "Madi a bolokesegile mo polokelong ya ex-ante escrow. Release will trigger instantly once Proof of Delivery (PoD) is confirmed.";
      } else if (inputMsg.includes('dispute') || inputMsg.includes('problem') || inputMsg.includes('thata')) {
        botResponse = "If you are experiencing cargo issues or SADC customs delays, please initiate a formal dispute in the Dispute Centre tab for compliance review.";
      }

      setMessages(prev => [
        ...prev, 
        { sender: 'System AI Support', text: botResponse, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
    }, 1100);
  };

  const handleSimulatePoDUpload = () => {
    setPodUploading(true);
    setTimeout(() => {
      // Simulate random PoD photo from Unsplash
      const demoPhotoUrl = 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=400';
      setPodPhoto(demoPhotoUrl);
      setPodUploading(false);
      
      // Update load status to 'delivered' with photo attached
      if (activeLoad) {
        onUpdateStatus(activeLoad.loadId, 'delivered', {
          podPhotoUrl: demoPhotoUrl,
          podVerifiedAt: new Date().toISOString()
        });
        setSimulatedProgress(100);
      }
    }, 1800);
  };

  return (
    <div className="space-y-6 text-slate-100">
      <div className="space-y-1 text-left">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-100 font-sans">Live Logistics & Escrow Tracking</h2>
        <p className="text-xs text-slate-450 font-mono">
          Real-time SADC GPS mapping, automated cargo photo validations, and interactive shipper-carrier chat.
        </p>
      </div>

      {activeTrackerLoads.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col items-center justify-center space-y-4">
          <Map className="w-12 h-12 text-slate-705 stroke-1 animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-400 font-sans">No live active transits</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              {userProfile.role.includes('shipper') 
                ? "Once you accept a carrier proposal and secure your ex-ante escrow funds, tracking will wake up here." 
                : "Your bids must be accepted and escrowed by shippers for transits to live track."
              }
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* LEFT LIST PANEL */}
          <div className="md:col-span-4 space-y-3">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold text-left">Active shipments</span>
            <div className="space-y-2.5">
              {activeTrackerLoads.map(load => {
                const isSelected = selectedLoadId === load.loadId;
                return (
                  <button
                    key={load.loadId}
                    type="button"
                    onClick={() => setSelectedLoadId(load.loadId)}
                    className={`w-full p-4 rounded-xl border text-left flex flex-col transition-all outline-none cursor-pointer ${
                      isSelected 
                        ? 'border-amber-500 bg-amber-500/10' 
                        : 'border-slate-850 bg-slate-900 hover:border-slate-750'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-[9px] font-mono font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full uppercase">
                        {load.status.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">P{load.agreedPrice}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-205 mt-2.5 truncate w-full">{load.cargoType}</h4>
                    <span className="text-[10px] text-slate-500 mt-1 truncate block">{load.pickupLocation} → {load.deliveryLocation}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT DETAILED GPS TRACKER & CHAT PANEL */}
          <div className="md:col-span-8">
            {activeLoad ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                {/* INTERACTIVE SIMULATED MAP */}
                <div className="md:col-span-6 bg-slate-900 border border-slate-850 rounded-2xl shadow-xs overflow-hidden p-5 flex flex-col justify-between space-y-4 text-left">
                  <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold text-slate-100 font-sans uppercase tracking-wider">Active Ship HUD Map</h3>
                      <span className="text-[9px] text-slate-550 font-mono">ID: {activeLoad.loadId}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border font-mono px-2 py-0.5 rounded-md">
                      Ref: {activeLoad.escrowReference}
                    </span>
                  </div>

                  {/* MAP CANVAS GRID */}
                  <div className="bg-slate-950 rounded-xl relative p-4 h-48 flex flex-col justify-between overflow-hidden border border-slate-850">
                    {/* Grid design effects */}
                    <div className="absolute inset-0 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03]" />

                    {/* Fake route line */}
                    <div className="absolute top-[50%] left-[10%] right-[10%] h-[1px] bg-slate-800" />
                    <div 
                      className="absolute top-[50%] left-[10%] h-[1.5px] bg-amber-500 transition-all duration-1000"
                      style={{ width: `${Math.min(simulatedProgress, 80)}%` }}
                    />

                    {/* Source Point */}
                    <div className="absolute top-[50%] left-[10%] -translate-y-[50%] -translate-x-[50%] text-center">
                      <div className="w-2.5 h-2.5 bg-amber-500 rounded-full ring-4 ring-amber-500/20" />
                      <span className="text-[9px] text-slate-500 font-mono absolute mt-2 whitespace-nowrap leading-none truncate max-w-[80px]">Origin</span>
                    </div>

                    {/* Moving Truck icon */}
                    <div 
                      className="absolute top-[50%] -translate-y-[50%] -translate-x-[50%] transition-all duration-1000 flex flex-col items-center"
                      style={{ left: `${10 + Math.min(simulatedProgress, 100) * 0.8}%` }}
                    >
                      <div className="p-1.5 bg-amber-500 rounded-full shadow-lg text-slate-950 ring-4 ring-amber-500/30">
                        <Truck className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span className="text-[8px] text-slate-950 font-bold bg-amber-400 px-1 py-0.5 rounded-md mt-1.5 whitespace-nowrap">
                        {simulatedProgress >= 100 ? 'Arrived' : `${Math.round(simulatedProgress)}% Progress`}
                      </span>
                    </div>

                    {/* Destination Point */}
                    <div className="absolute top-[50%] left-[90%] -translate-y-[50%] -translate-x-[50%] text-center">
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full ring-4 ring-emerald-500/20" />
                      <span className="text-[9px] text-slate-500 font-mono absolute mt-2 whitespace-nowrap leading-none right-0">Target</span>
                    </div>

                    {/* Dynamic weather warnings */}
                    <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[9px] bg-slate-900/95 backdrop-blur-xs text-amber-400 px-2 py-1 rounded border border-amber-500/10">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Road Check: Mahalapye checkpoint smooth.</span>
                    </div>
                  </div>

                  {/* Operational Status Workflow Controls */}
                  <div className="space-y-3 pt-2">
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block font-bold">Logistics progress</span>
                    
                    {activeLoad.status === 'escrow_locked' && (
                      <div className="space-y-2">
                        <p className="text-xs text-slate-400 leading-normal">Shipper payments secured in escrow. Transporter can now proceed to collection point.</p>
                        {userProfile.role.includes('carrier') ? (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(activeLoad.loadId, 'collected')}
                            className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-all outline-none"
                          >
                            <span>Mark 'Load Collected'</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="text-center p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-500 font-mono">
                            Awaiting driver pickup confirmation...
                          </div>
                        )}
                      </div>
                    )}

                    {activeLoad.status === 'collected' && (
                      <div className="space-y-2">
                        <p className="text-xs text-slate-400 leading-normal">Transporter actively moving product. On delivery arrival, upload Proof of Delivery for instant settlement release.</p>
                        {userProfile.role.includes('carrier') ? (
                          <button
                            type="button"
                            onClick={handleSimulatePoDUpload}
                            disabled={podUploading}
                            className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50 outline-none"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>{podUploading ? 'AI Analyzing POD Photo...' : 'Upload PoD Photo'}</span>
                          </button>
                        ) : (
                          <div className="text-center p-2.5 bg-amber-500/5 border border-amber-500/10 rounded-xl text-xs text-amber-500 font-mono">
                            Truck in transit... Awaiting collection or delivery arrival photo.
                          </div>
                        )}
                      </div>
                    )}

                    {activeLoad.status === 'delivered' && (
                      <div className="space-y-2">
                        <div className="bg-emerald-500/5 border border-emerald-500/20 px-3.5 py-3 rounded-xl space-y-1.5 mb-1.5">
                          <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" /> AI Photo verification green-lit!
                          </span>
                          <span className="text-slate-450 text-[11px] block leading-normal">
                            Our proprietary computer vision models evaluated the uploaded cargo picture. GPS coordinates match, quantity is compliant: <strong className="text-emerald-400">Passed Checklist</strong>.
                          </span>
                        </div>

                        {userProfile.role.includes('shipper') ? (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(activeLoad.loadId, 'confirmed')}
                            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-450 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm outline-none cursor-pointer duration-305"
                          >
                            <span>Release Locked Pula</span>
                          </button>
                        ) : (
                          <div className="text-center p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-500 font-mono">
                            Awaiting shipper final billing release... (Settlement is guaranteed).
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* DUAL PORTAL INTEGRATIVE CHAT STREAM */}
                <div className="md:col-span-6 bg-slate-900 border border-slate-850 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between h-[420px]">
                  {/* Chat header */}
                  <div className="bg-slate-950 p-4 border-b border-slate-855 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide font-mono">Shipment Inter-com</h4>
                        <span className="text-[10px] text-slate-500 block leading-none">Setswana bots active</span>
                      </div>
                    </div>
                  </div>

                  {/* Messages Feed */}
                  <div className="p-4 flex-1 overflow-y-auto space-y-3.5 max-h-[290px]">
                    {messages.map((m, idx) => (
                      <div 
                        key={idx}
                        className={`flex flex-col max-w-[85%] ${
                          m.sender === userProfile.fullName ? 'ml-auto items-end animate-in slide-in-from-right-1 duration-200' : 'mr-auto items-start animate-in slide-in-from-left-1 duration-200'
                        }`}
                      >
                        <span className="text-[9px] font-mono text-slate-500 mb-0.5">{m.sender}</span>
                        <div className={`p-2.5 rounded-xl text-xs leading-relaxed text-left ${
                          m.sender === userProfile.fullName
                            ? 'bg-amber-500 text-slate-950 font-bold rounded-tr-none'
                            : 'bg-slate-950 text-slate-205 rounded-tl-none border border-slate-855'
                        }`}>
                          {m.text}
                        </div>
                        <span className="text-[9px] font-mono text-slate-600 mt-0.5">{m.time}</span>
                      </div>
                    ))}
                  </div>

                  {/* Enter Message input */}
                  <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-850 flex gap-2 bg-slate-950/60">
                    <input
                      type="text"
                      value={newMsg}
                      onChange={e => setNewMsg(e.target.value)}
                      placeholder="Type Dumela or Ask status in Setswana..."
                      className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded-xl text-xs px-3.5 py-2.5 outline-none focus:border-amber-500"
                    />
                    <button 
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 p-2.5 rounded-xl transition-all cursor-pointer outline-none"
                    >
                      <Send className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-850 rounded-2xl p-16 text-center text-slate-500 text-xs flex flex-col items-center justify-center space-y-3.5">
                <Map className="w-10 h-10 text-slate-700 stroke-1" />
                <div className="space-y-1">
                  <p className="font-semibold text-slate-350 text-sm">Select an active load</p>
                  <p className="max-w-xs leading-normal mx-auto">Click any active shipment in the left navigation panel to focus live tracking, telemetry and driver chat.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
