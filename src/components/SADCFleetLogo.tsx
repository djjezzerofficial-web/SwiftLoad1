import React from 'react';

interface SADCFleetLogoProps {
  className?: string;
  size?: number;
  variant?: 'icon' | 'full' | 'auto';
}

export default function SADCFleetLogo({ className = '', size = 50, variant = 'auto' }: SADCFleetLogoProps) {
  // Determine if we should show the full logo lockup or just the emblem icon based on size
  const showFull = variant === 'full' || (variant === 'auto' && size > 40);

  if (showFull) {
    // Elegant horizontal brand logo with the truck emblem (left) and styled text (right)
    // Scale widths/heights according to size, keeping an aspect ratio of roughly 13:4 (3.25:1)
    // viewBox: 0 0 325 100
    // Width defaults to 100% of container or can be scaled, height proportional
    const scaledWidth = size * 3.25;
    
    return (
      <div 
        className={`flex items-center justify-start shrink-0 select-none ${className}`}
        style={{ width: scaledWidth, height: size }}
      >
        <svg
          viewBox="0 0 325 100"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Logo Mark: Orange Truck Emblem */}
          <g transform="translate(5, 5)">
            {/* Outer rounded chassis frame */}
            <rect 
              x="5" 
              y="15" 
              width="68" 
              height="48" 
              rx="8" 
              fill="none" 
              stroke="#ea904e" 
              strokeWidth="7" 
              strokeLinejoin="round"
            />
            {/* Internal divider line */}
            <line 
              x1="5" 
              y1="48" 
              x2="73" 
              y2="48" 
              stroke="#ea904e" 
              strokeWidth="5" 
            />
            {/* Left smaller block inside */}
            <rect x="15" y="53" width="7" height="5" fill="#ea904e" rx="1" />
            {/* Right smaller block inside */}
            <rect x="56" y="53" width="7" height="5" fill="#ea904e" rx="1" />
            {/* Center stand (Jack stand) */}
            <path d="M 39,63 L 39,81" stroke="#ea904e" strokeWidth="8" strokeLinecap="round" />
            <line x1="32" y1="81" x2="46" y2="81" stroke="#ea904e" strokeWidth="6" strokeLinecap="round" />
          </g>

          {/* Brand Name Text Lockup */}
          {/* "Swift" - deep charcoal/slate in light mode, clean white/silver in dark mode */}
          <text 
            x="94" 
            y="54" 
            className="font-sans font-black text-[42px] tracking-tight" 
            fill="#ffffff"
          >
            Swift<tspan fill="#769382" fontWeight="500">Load</tspan>
          </text>

          {/* Subtitle: Connecting Botswana's trucks and movers */}
          <text 
            x="94" 
            y="78" 
            className="font-sans font-bold text-[11px] tracking-wide" 
            fill="#a1a1aa" 
            opacity="0.85"
          >
            Connecting Botswana&apos;s trucks and movers
          </text>
        </svg>
      </div>
    );
  }

  // Icon Only (Emblem / Avatar mode)
  // Perfectly centered square viewBox: 0 0 100 100
  return (
    <div 
      className={`relative flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g transform="translate(11, 4)">
          {/* Outer rounded chassis frame */}
          <rect 
            x="5" 
            y="15" 
            width="68" 
            height="48" 
            rx="8" 
            fill="none" 
            stroke="#ea904e" 
            strokeWidth="7" 
            strokeLinejoin="round"
          />
          {/* Internal divider line */}
          <line 
            x1="5" 
            y1="48" 
            x2="73" 
            y2="48" 
            stroke="#ea904e" 
            strokeWidth="5" 
          />
          {/* Left smaller block inside */}
          <rect x="15" y="53" width="7" height="5" fill="#ea904e" rx="1" />
          {/* Right smaller block inside */}
          <rect x="56" y="53" width="7" height="5" fill="#ea904e" rx="1" />
          {/* Center stand (Jack stand) */}
          <path d="M 39,63 L 39,81" stroke="#ea904e" strokeWidth="8" strokeLinecap="round" />
          <line x1="32" y1="81" x2="46" y2="81" stroke="#ea904e" strokeWidth="6" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
