import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, PhoneCall, MessageCircle, Share2, Key, X } from 'lucide-react';

export default function SafetyShield() {
  const [isOpen, setIsOpen] = useState(false);

  const tools = [
    { label: 'Live Agent Tracking', icon: PhoneCall, desc: 'Asynchronous voice/text monitoring connection' },
    { label: 'Discreet Text SOS', icon: MessageCircle, desc: 'Pre-populated vehicle/GPS emergency data' },
    { label: 'Trip Status Sharing', icon: Share2, desc: 'Secure real-time path sharing with trusted contacts' },
    { label: 'Unique Verification PIN', icon: Key, desc: 'Required 4-digit code to initialize trip' },
  ];

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-[#276EF1] text-white rounded-full flex items-center justify-center shadow-[0_8px_30px_rgba(39,110,241,0.4)] border-2 border-white/10 active:scale-95 transition-transform cursor-pointer"
        whileHover={{ scale: 1.1 }}
      >
        <Shield className="w-7 h-7 fill-white/10" />
      </motion.button>

      {/* Toolkit Panel Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-[#121212] border border-[#276EF1]/30 w-full max-w-lg rounded-[2rem] overflow-hidden relative shadow-2xl"
            >
              <div className="bg-[#276EF1] p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Shield className="w-8 h-8" />
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Safety Toolkit</h2>
                    <p className="text-[10px] uppercase tracking-widest opacity-80 font-bold">Kalahari Secured Protocol</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 grid grid-cols-1 gap-3">
                {tools.map((tool, idx) => (
                  <button
                    key={idx}
                    className="flex items-center gap-4 p-4 bg-zinc-950/50 border border-zinc-900 rounded-2xl hover:border-[#276EF1]/40 transition text-left group cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#276EF1]/10 flex items-center justify-center text-[#276EF1] group-hover:scale-110 transition-transform">
                      <tool.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white mb-0.5">{tool.label}</h3>
                      <p className="text-[11px] text-zinc-500 font-sans leading-snug">{tool.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-6 border-t border-zinc-900 bg-zinc-950/30">
                <div className="flex items-center justify-between bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-red-500">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    <span className="text-sm font-bold">Emergency Silent Alarm</span>
                  </div>
                  <button className="bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-600 transition cursor-pointer">
                    Trigger
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
