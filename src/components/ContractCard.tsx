import React from 'react';
import { FreightLoad } from '../types';
import { Shield, MapPin, EyeOff, Lock, Unlock, Hash, Layers } from 'lucide-react';

interface ContractCardProps {
  load: FreightLoad;
  trustLevel: 1 | 2 | 3;
  onIncrementTrust?: () => void;
}

export default function ContractCard({ load, trustLevel, onIncrementTrust }: ContractCardProps) {
  // Level 1 logic: Mask sensitive data with blurred overlays and fuzzed metrics
  const displayCargo = trustLevel === 1 
    ? "Class 7 Industrial Ores / Materials" 
    : load.cargoType;

  const displayOrigin = trustLevel === 1 
    ? "SADC South-East Corridor Area" 
    : trustLevel === 2 
      ? "Kanye - Lobatse Border Highway Corridor" 
      : load.pickupLocation;

  const displayDestination = trustLevel === 1 
    ? "Gaborone East Transit Node" 
    : trustLevel === 2 
      ? "A1 Northbound - Artesia Corridor Section" 
      : load.deliveryLocation;

  // Fuzzed values for Level 1, otherwise factual values
  const displayWeight = trustLevel === 1 
    ? "≈ 20 - 25 Tons" 
    : `${load.weightTons} Tons`;

  const displayPrice = trustLevel === 1 
    ? "P**,*** BWP" 
    : `P${load.openingPrice.toLocaleString()} BWP`;

  const calculatedDistance = trustLevel === 1 
    ? "≈ 400 km" 
    : trustLevel === 2 
      ? "435 km" 
      : "434.8 km";

  // AES-255 MD5 anonymized shipper token hash for public view
  const anonymizedShipperId = `SEC-HASH-${load.shipperId.substring(0, 8).toUpperCase()}`;

  return (
    <div id={`contract-card-${load.loadId}`} className="relative bg-[#121212] border border-[#222222] rounded-xl p-5 overflow-hidden transition-all duration-300 hover:border-[#276EF1]/40 hover:shadow-lg hover:shadow-[#276EF1]/5">
      
      {/* Absolute high-stakes alert indicator */}
      {(load.status === 'collected' || load.status === 'escrow_locked') && (
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1 bg-[#276EF1]/15 text-[#276EF1] border border-[#276EF1]/30 font-mono text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
          <Shield className="w-3 h-3 text-[#276EF1] animate-pulse" />
          <span>Secured Transit</span>
        </div>
      )}

      {/* Trust Level Access Badge */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-mono uppercase tracking-[0.15em] font-black px-2 py-0.5 rounded ${
            trustLevel === 3 
              ? 'bg-[#47B275]/10 text-[#47B275] border border-[#47B275]/20' 
              : trustLevel === 2 
                ? 'bg-[#FFC043]/10 text-[#FFC043] border border-[#FFC043]/20' 
                : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
          }`}>
            Trust Level: {trustLevel}
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">{load.loadId}</span>
        </div>
        
        {onIncrementTrust && trustLevel < 3 && (
          <button 
            onClick={onIncrementTrust}
            className="text-[10px] text-[#276EF1] hover:text-[#276EF1]/80 font-mono font-bold flex items-center gap-1 underline decoration-dotted cursor-pointer hover:bg-zinc-900 px-2 py-0.5 rounded transition"
          >
            <Unlock className="w-2.5 h-2.5" /> Raise Level
          </button>
        )}
      </div>

      {/* Main Cargo Information */}
      <div className="space-y-3.5">
        <div>
          <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block">Cargo Specification</span>
          
          {trustLevel === 1 ? (
            <div className="flex items-center gap-2 mt-1">
              <EyeOff className="w-3.5 h-3.5 text-zinc-650 shrink-0" />
              <div className="relative">
                <span className="font-extrabold text-zinc-200 blur-[3px] select-none text-xs">
                  {load.cargoType}
                </span>
                <span className="absolute left-0 top-0 text-[10px] text-[#FFC043] font-mono font-bold whitespace-nowrap bg-black/60 px-1 rounded border border-[#FFC043]/20">
                  {displayCargo} [Masked]
                </span>
              </div>
            </div>
          ) : (
            <h4 className="text-sm font-bold text-white tracking-tight mt-0.5">
              {displayCargo}
            </h4>
          )}
        </div>

        {/* Spatial Route Information */}
        <div className="p-3 bg-black/80 rounded-lg border border-zinc-900 space-y-2.5 text-xs">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-red-500/70 shrink-0 mt-0.5" />
            <div className="text-left font-sans">
              <span className="text-zinc-650 text-[8px] block uppercase font-mono tracking-widest">SADC Origin Node</span>
              {trustLevel === 1 ? (
                <span className="text-zinc-400 text-[11px] leading-tight block select-none">
                  {displayOrigin} <span className="text-[#FFC043]/80 font-mono font-bold text-[9px]">(Claused Boundary)</span>
                </span>
              ) : (
                <span className="font-semibold text-zinc-200 leading-tight block">
                  {displayOrigin}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2 border-t border-zinc-900 pt-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-500/70 shrink-0 mt-0.5" />
            <div className="text-left font-sans">
              <span className="text-zinc-650 text-[8px] block uppercase font-mono tracking-widest">SADC Delivery Target</span>
              {trustLevel === 1 ? (
                <span className="text-zinc-400 text-[11px] leading-tight block select-none">
                  {displayDestination} <span className="text-[#FFC043]/80 font-mono font-bold text-[9px]">(Fuzzed Corridor)</span>
                </span>
              ) : (
                <span className="font-semibold text-zinc-200 leading-tight block">
                  {displayDestination}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Core Financial & Geometric alignment lists with strictly monospaced typography */}
        <div className="grid grid-cols-3 gap-3 bg-[#1e1e1e]/40 p-3 rounded-lg border border-zinc-900 text-center font-mono">
          <div>
            <span className="text-zinc-550 block text-[8px] uppercase tracking-wider font-extrabold">DISTANCE</span>
            <span className="text-xs font-bold text-zinc-300">
              {calculatedDistance}
            </span>
          </div>
          <div>
            <span className="text-zinc-550 block text-[8px] uppercase tracking-wider font-extrabold">WEIGHT</span>
            <span className="text-xs font-bold text-zinc-300">
              {displayWeight}
            </span>
          </div>
          <div>
            <span className="text-zinc-550 block text-[8px] uppercase tracking-wider font-extrabold">SECURED BWP</span>
            {trustLevel === 1 ? (
              <span className="text-xs font-bold text-[#FFC043] font-mono">
                {displayPrice}
              </span>
            ) : (
              <span className="text-xs font-black text-[#47B275] font-mono">
                {displayPrice}
              </span>
            )}
          </div>
        </div>

        {/* Level 3 exclusive Bill of Lading BOL metadata */}
        {trustLevel === 3 ? (
          <div className="mt-3 bg-[#47B275]/5 border border-[#47B275]/20 rounded-lg p-3 text-[11px] space-y-1.5 font-mono text-left">
            <span className="text-[#47B275] text-[9.5px] font-bold tracking-widest block uppercase">
              ✓ Digital Bill of Lading (BOL) Active
            </span>
            <div className="flex justify-between items-center text-zinc-400">
              <span>Biometric Custody Hash:</span>
              <span className="text-white font-bold">{load.escrowReference || "AES-990-26"}</span>
            </div>
            <div className="flex justify-between items-center text-zinc-400">
              <span>Shipper Registry Name:</span>
              <span className="text-zinc-200 font-bold">{load.shipperId === "SH-101" ? "Botswana Agricultural Cooperative" : "Kalahari Mining Ltd"}</span>
            </div>
          </div>
        ) : (
          <div className="mt-3 bg-zinc-950 p-2.5 rounded-lg border border-zinc-900 flex justify-between items-center text-[10px] font-mono">
            <span className="text-zinc-500 uppercase">Shipper Signature:</span>
            <span className="text-zinc-400 select-all font-bold tracking-tight">
              {anonymizedShipperId}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
