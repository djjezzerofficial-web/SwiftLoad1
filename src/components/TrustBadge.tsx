import React from 'react';
import { Shield, Sparkles, AlertCircle, Award } from 'lucide-react';

interface TrustBadgeProps {
  score: number;
}

export default function TrustBadge({ score }: TrustBadgeProps) {
  // Determine badge styling and copy dynamically
  let title = "SADC Standard Carrier";
  let tierStyle = "bg-zinc-950 border-zinc-800 text-zinc-400";
  let icon = <Shield className="w-3 h-3 text-zinc-500" />;
  
  if (score >= 96) {
    title = "SADC Apex Elite";
    tierStyle = "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold animate-pulse";
    icon = <Award className="w-3.5 h-3.5 text-emerald-400" />;
  } else if (score >= 92) {
    title = "Secured Prime";
    tierStyle = "bg-amber-500/10 border-amber-500/30 text-amber-400 font-bold";
    icon = <Sparkles className="w-3.5 h-3.5 text-amber-400" />;
  } else if (score >= 85) {
    title = "Compliance Verified";
    tierStyle = "bg-[#276EF1]/10 border-[#276EF1]/30 text-[#276EF1] font-bold";
    icon = <Shield className="w-3.5 h-3.5 text-[#276EF1]" />;
  }

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 border rounded-lg text-[9px] font-mono uppercase tracking-wider ${tierStyle}`}>
      {icon}
      <span>{title}</span>
      <span className="opacity-40">|</span>
      <span className="font-sans font-black tracking-normal">{score}%</span>
    </div>
  );
}
