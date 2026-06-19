import React, { useState, useRef, useEffect } from 'react';
import { Send, Lock, ShieldCheck, User, Search, MoreVertical, Paperclip, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function MessagingView() {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'Central Freight Dispatcher', text: 'The Ramatlabama border checks are slow today. Approx 4.5 hrs delay on cross-border nodes.', time: '16:15', isFromUser: false, isEncrypted: true },
    { id: 2, sender: 'Owner Driver (You)', text: 'Acknowledged. Sealed GPS tracker payload is locked with the ex-ante biometric escrow keys.', time: '16:18', isFromUser: true, isEncrypted: true }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: 'Owner Driver (You)',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isFromUser: true,
      isEncrypted: true
    };

    setMessages([...messages, newMsg]);
    setInputText('');
    
    // Simulate dispatcher response
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const reply = {
        id: Date.now() + 1,
        sender: 'Central Freight Dispatcher',
        text: 'Encrypted packet received and parsed. Tracking token active, escrow ledger locks maintained.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isFromUser: false,
        isEncrypted: true
      };
      setMessages(prev => [...prev, reply]);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in zoom-in-95 duration-500 overflow-hidden bg-[#070707] border border-zinc-900 rounded-[2.5rem] shadow-2xl">
      
      {/* Messaging Header */}
      <div className="p-6 border-b border-zinc-900 bg-zinc-950/50 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#276EF1]/10 flex items-center justify-center text-[#276EF1] border border-[#276EF1]/20">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-white tracking-tight flex items-center gap-2">
              Secured Channel Directory
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </h2>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">AES-256 EX-ANTE ENCRYPTION ACTIVE</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2.5 rounded-xl bg-zinc-900 text-zinc-500 hover:text-white transition cursor-pointer">
            <Search className="w-4 h-4" />
          </button>
          <button className="p-2.5 rounded-xl bg-zinc-900 text-zinc-500 hover:text-white transition cursor-pointer">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.isFromUser ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] flex flex-col ${msg.isFromUser ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[9px] font-black text-zinc-650 uppercase tracking-[0.1em]">{msg.sender}</span>
                <span className="text-[8px] font-mono text-zinc-700">{msg.time}</span>
              </div>
              
              <div className={`p-4 rounded-3xl relative ${
                msg.isFromUser 
                  ? 'bg-[#276EF1] text-white rounded-tr-none shadow-lg shadow-[#276EF1]/20' 
                  : 'bg-zinc-950 border border-zinc-900 text-zinc-300 rounded-tl-none'
              }`}>
                {msg.isEncrypted && (
                  <div className={`absolute -top-2 ${msg.isFromUser ? '-left-2' : '-right-2'} w-5 h-5 bg-black rounded-full border border-zinc-800 flex items-center justify-center`}>
                    <ShieldCheck className={`w-3 h-3 ${msg.isFromUser ? 'text-[#276EF1]' : 'text-emerald-500'}`} />
                  </div>
                )}
                <p className="text-sm font-sans tracking-tight leading-relaxed">{msg.text}</p>
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-zinc-950 border border-zinc-900 p-3 rounded-2xl flex gap-1">
              <div className="w-1.5 h-1.5 bg-[#276EF1] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-[#276EF1] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-[#276EF1] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </motion.div>
        )}
      </div>

      {/* Message Input Container */}
      <div className="p-6 bg-zinc-950/30 border-t border-zinc-900 shrink-0">
        <form onSubmit={handleSend} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-2 pl-4 flex items-center gap-3">
          <button type="button" className="text-zinc-650 hover:text-zinc-400 transition outline-none border-none cursor-pointer">
            <Paperclip className="w-5 h-5" />
          </button>
          
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your encrypted message here..." 
            className="flex-1 bg-transparent border-none text-zinc-300 text-sm py-2 focus:ring-0 outline-none"
          />
          
          <button type="button" className="text-zinc-650 hover:text-zinc-400 transition hidden sm:block outline-none border-none cursor-pointer">
            <Smile className="w-5 h-5" />
          </button>
          
          <button 
            type="submit"
            className="bg-[#276EF1] text-white w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#276EF1]/90 shadow-lg shadow-[#276EF1]/20 transition active:scale-90 outline-none border-none cursor-pointer"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
        
        <div className="mt-3 flex items-center justify-center gap-2 text-zinc-700">
          <ShieldCheck className="w-3 h-3" />
          <span className="text-[8px] font-black uppercase tracking-[0.3em]">End-to-End Encrypted Tunnel Active</span>
        </div>
      </div>
    </div>
  );
}
