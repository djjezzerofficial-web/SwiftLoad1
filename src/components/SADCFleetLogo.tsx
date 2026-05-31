import React from 'react';

interface SADCFleetLogoProps {
  className?: string;
  size?: number;
}

export default function SADCFleetLogo({ className = '', size = 50 }: SADCFleetLogoProps) {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`} style={{ width: size, height: size }}>
      
      {/* Outer Luxury Cyber-Glow Circle */}
      <div className="absolute inset-0 rounded-full border border-zinc-800/80 bg-black/40 shadow-[0_0_15px_rgba(10,186,181,0.15)] animate-[pulse_6s_infinite] pointer-events-none" />
      
      <svg 
        viewBox="0 0 160 160" 
        className="w-full h-full text-white"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Tiffany Green & Platinum Gradients */}
          <linearGradient id="tiffanyGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#0abab5" />
          </linearGradient>
          
          <linearGradient id="platinumSilver" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>

          <linearGradient id="shadowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0.95)" />
          </linearGradient>

          <filter id="vectorGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. GLOBE & WORLD AXIS BACKDROP (Mirrors the uploaded image's globe grid background) */}
        {/* Globe Circular Frame */}
        <circle cx="80" cy="72" r="54" fill="#080808" stroke="#1c1c1c" strokeWidth="1.5" />
        
        {/* Outer Grid Latitudes */}
        <circle cx="80" cy="72" r="44" fill="none" stroke="#22252a" strokeWidth="1" strokeDasharray="3,3" />
        <circle cx="80" cy="72" r="28" fill="none" stroke="#2a2e35" strokeWidth="1" />
        
        {/* Longitude / Meridian arcs */}
        <path d="M 80,18 A 54,54 0 0,0 80,126" fill="none" stroke="#1f242c" strokeWidth="1.2" />
        <path d="M 80,18 A 27,51 0 0,0 80,126" fill="none" stroke="#2c323b" strokeWidth="1.2" />
        <path d="M 80,18 A 27,51 0 0,1 80,126" fill="none" stroke="#2c323b" strokeWidth="1.2" />
        
        {/* Equator & parallels */}
        <line x1="26" y1="72" x2="134" y2="72" stroke="#22252a" strokeWidth="1" />
        <line x1="32" y1="52" x2="128" y2="52" stroke="#1f242c" strokeWidth="0.8" strokeDasharray="2,2" />
        <line x1="32" y1="92" x2="128" y2="92" stroke="#1f242c" strokeWidth="0.8" strokeDasharray="2,2" />

        {/* Glowing Horizon Flare */}
        <ellipse cx="80" cy="80" rx="48" ry="8" fill="rgba(10, 186, 181, 0.12)" filter="url(#vectorGlow)" />

        {/* 2. THE THREE HEAVY FREIGHT TRUCKS ARRANGED SYMMETRICALLY */}
        
        {/* --- LEFT HAULER (Angled profile outward) --- */}
        <g transform="translate(24, 52) scale(0.48)">
          {/* Shadow */}
          <ellipse cx="40" cy="95" rx="25" ry="6" fill="black" opacity="0.8" />
          {/* Truck Box Trailer */}
          <rect x="5" y="5" width="45" height="75" rx="3" fill="url(#platinumSilver)" stroke="#475569" strokeWidth="2" />
          {/* Roof spoiler */}
          <path d="M 22,25 L 50,5 L 50,25 Z" fill="#1e1e1a" />
          {/* Cab Cabin */}
          <rect x="42" y="30" width="30" height="50" rx="4" fill="#18181b" stroke="#e2e8f0" strokeWidth="2" />
          {/* Windshield */}
          <path d="M 52,34 L 70,36 L 70,50 L 52,50 Z" fill="#0abab5" opacity="0.9" />
          {/* Chrome Sidelight */}
          <circle cx="48" cy="74" r="2.5" fill="#ffffff" />
          {/* Tires */}
          <rect x="15" y="78" width="8" height="18" rx="2" fill="#000000" />
          <rect x="25" y="78" width="8" height="18" rx="2" fill="#000000" />
          <rect x="52" y="78" width="8" height="18" rx="2" fill="#000000" />
          {/* Tiffany Hubcap Accents */}
          <circle cx="56" cy="87" r="2" fill="#0abab5" />
        </g>

        {/* --- RIGHT HAULER (Symmetrical counterpart, angled outward) --- */}
        <g transform="translate(136, 52) scale(-0.48, 0.48)">
          {/* Shadow */}
          <ellipse cx="40" cy="95" rx="25" ry="6" fill="black" opacity="0.8" />
          {/* Truck Box Trailer */}
          <rect x="5" y="5" width="45" height="75" rx="3" fill="url(#platinumSilver)" stroke="#475569" strokeWidth="2" />
          {/* Roof spoiler */}
          <path d="M 22,25 L 50,5 L 50,25 Z" fill="#1e1e1a" />
          {/* Cab Cabin */}
          <rect x="42" y="30" width="30" height="50" rx="4" fill="#18181b" stroke="#e2e8f0" strokeWidth="2" />
          {/* Windshield */}
          <path d="M 52,34 L 70,36 L 70,50 L 52,50 Z" fill="#0abab5" opacity="0.9" />
          {/* Chrome Sidelight */}
          <circle cx="48" cy="74" r="2.5" fill="#ffffff" />
          {/* Tires */}
          <rect x="15" y="78" width="8" height="18" rx="2" fill="#000000" />
          <rect x="25" y="78" width="8" height="18" rx="2" fill="#000000" />
          <rect x="52" y="78" width="8" height="18" rx="2" fill="#000000" />
          {/* Tiffany Hubcap Accents */}
          <circle cx="56" cy="87" r="2" fill="#0abab5" />
        </g>

        {/* --- CENTER MASTER PREMIUM HAULER (Pointing direct center, dominating the badge) --- */}
        <g transform="translate(54, 46) scale(0.65)">
          {/* Ground shadow under cabin */}
          <ellipse cx="40" cy="95" rx="35" ry="8" fill="#000" filter="url(#vectorGlow)" opacity="0.9" />

          {/* Master Box Trailer behind */}
          <rect x="10" y="2" width="60" height="65" rx="4" fill="url(#platinumSilver)" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Cargo design stripes */}
          <line x1="20" y1="10" x2="20" y2="55" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="60" y1="10" x2="60" y2="55" stroke="#94a3b8" strokeWidth="1.5" />
          
          {/* Cabin Sleeping Pod */}
          <rect x="12" y="30" width="56" height="58" rx="5" fill="#0a0a0a" stroke="#cbd5e1" strokeWidth="2" />
          
          {/* Top Aerodynamic Air Deflector */}
          <path d="M 16,30 L 26,14 L 54,14 L 64,30 Z" fill="#1c1c1e" stroke="#e2e8f0" strokeWidth="1" />
          <line x1="30" y1="20" x2="50" y2="20" stroke="#0abab5" strokeWidth="1.5" />

          {/* Large Windshield */}
          <path d="M 16,35 L 64,35 L 60,54 L 20,54 Z" fill="#121212" stroke="#e2e8f0" strokeWidth="1.8" />
          {/* Symmetrical Glare on windhshield */}
          <path d="M 22,38 L 38,38 L 28,51 L 19,51 Z" fill="rgba(10, 186, 181, 0.35)" />
          <path d="M 44,38 L 54,38 L 48,51 L 40,51 Z" fill="rgba(255, 255, 255, 0.15)" />

          {/* Massive Chrome Front Grill */}
          <rect x="22" y="58" width="36" height="26" rx="2" fill="#121212" stroke="#e2e8f0" strokeWidth="1.8" />
          {/* Vertical Chrome Slats */}
          <line x1="28" y1="62" x2="28" y2="80" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="34" y1="62" x2="34" y2="80" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="40" y1="62" x2="40" y2="80" stroke="url(#tiffanyGlow)" strokeWidth="2" />
          <line x1="46" y1="62" x2="46" y2="80" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="52" y1="62" x2="52" y2="80" stroke="#cbd5e1" strokeWidth="1.5" />

          {/* High-End SADC Badge Emblazoned on center hood */}
          <circle cx="40" cy="56" r="3.5" fill="#0abab5" />
          <circle cx="40" cy="56" r="1.5" fill="#ffffff" />

          {/* Symmetrical High-beam Headlights with LED Tiffany glow effects */}
          <rect x="15" y="70" width="6" height="12" rx="1.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
          <rect x="59" y="70" width="6" height="12" rx="1.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
          <circle cx="18" cy="76" r="1.5" fill="#0abab5" filter="url(#vectorGlow)" />
          <circle cx="62" cy="76" r="1.5" fill="#0abab5" filter="url(#vectorGlow)" />

          {/* SADC Plate on heavy bumper */}
          <rect x="30" y="85" width="20" height="4.5" fill="#1e1e1a" stroke="#cbd5e1" strokeWidth="0.8" />
          <text x="40" y="89" fill="#0abab5" fontSize="3.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">SADC-1</text>

          {/* Massive Heavy Duty Under-Cabin Wheels */}
          <rect x="13" y="88" width="8" height="10" rx="2.5" fill="#050505" />
          <rect x="59" y="88" width="8" height="10" rx="2.5" fill="#050505" />
        </g>

        {/* Tiffany Green Decorative Ring Overlays */}
        <circle cx="80" cy="72" r="54" fill="none" stroke="url(#tiffanyGlow)" strokeWidth="1.5" opacity="0.4" />
        <path d="M 68,18 A 54,54 0 0,0 68,126" fill="none" stroke="#0abab5" strokeWidth="1" opacity="0.15" />
        <path d="M 92,18 A 54,54 0 0,1 92,126" fill="none" stroke="#0abab5" strokeWidth="1" opacity="0.15" />

        {/* Outer Silver Protection Shield Rim */}
        <path d="M 12,50 A 68,68 0 0,0 148,50 L 148,80 A 68,68 0 0,1 12,80 Z" fill="none" stroke="url(#platinumSilver)" strokeWidth="1.5" opacity="0.25" />
      </svg>
    </div>
  );
}
