import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend,
  Cell
} from 'recharts';
import { 
  Award, 
  CheckCircle, 
  Clock, 
  ShieldAlert, 
  ShieldCheck, 
  Briefcase, 
  Truck, 
  BarChart3, 
  Compass, 
  User,
  Star
} from 'lucide-react';
import { UserProfile } from '../types';

interface CarrierAnalytics {
  id: string;
  name: string;
  company: string;
  avatar: string;
  overallScore: number;
  successfulDeliveries: number;
  onTimeRate: number; // percentage
  disputesResolved: number;
  totalTonsMoved: number;
  experienceYears: number;
  ratingsBreakdown: {
    subject: string;
    score: number;
    fullMark: number;
  }[];
}

const CARRIERS_ANALYTICS_DATA: CarrierAnalytics[] = [
  {
    id: 'user-seed-fleet1',
    name: 'Kagiso Tshiping',
    company: 'Sefalana Logistics',
    avatar: 'KT',
    overallScore: 98,
    successfulDeliveries: 142,
    onTimeRate: 97,
    disputesResolved: 8,
    totalTonsMoved: 4500,
    experienceYears: 12,
    ratingsBreakdown: [
      { subject: 'On-Time Speed', score: 97, fullMark: 100 },
      { subject: 'Cargo Handling', score: 99, fullMark: 100 },
      { subject: 'Escrow Trust', score: 95, fullMark: 100 },
      { subject: 'SADC Compliance', score: 98, fullMark: 100 },
      { subject: 'DRTS Safety', score: 96, fullMark: 100 },
    ]
  },
  {
    id: 'user-seed-driver1',
    name: 'Mpho Molosi',
    company: 'Molosi Trans & Logistics',
    avatar: 'MM',
    overallScore: 94,
    successfulDeliveries: 86,
    onTimeRate: 92,
    disputesResolved: 4,
    totalTonsMoved: 2100,
    experienceYears: 7,
    ratingsBreakdown: [
      { subject: 'On-Time Speed', score: 92, fullMark: 100 },
      { subject: 'Cargo Handling', score: 94, fullMark: 100 },
      { subject: 'Escrow Trust', score: 91, fullMark: 100 },
      { subject: 'SADC Compliance', score: 96, fullMark: 100 },
      { subject: 'DRTS Safety', score: 95, fullMark: 100 },
    ]
  },
  {
    id: 'user-seed-fleet2',
    name: 'Baboloki Segwagwa',
    company: 'BotsFleet Co.',
    avatar: 'BS',
    overallScore: 88,
    successfulDeliveries: 54,
    onTimeRate: 88,
    disputesResolved: 3,
    totalTonsMoved: 1200,
    experienceYears: 5,
    ratingsBreakdown: [
      { subject: 'On-Time Speed', score: 88, fullMark: 100 },
      { subject: 'Cargo Handling', score: 91, fullMark: 100 },
      { subject: 'Escrow Trust', score: 85, fullMark: 100 },
      { subject: 'SADC Compliance', score: 92, fullMark: 100 },
      { subject: 'DRTS Safety', score: 90, fullMark: 100 },
    ]
  },
  {
    id: 'current-user-demo',
    name: 'Kabo Letsholathebe',
    company: 'Le-Letsholathebe Heavy Haul',
    avatar: 'KL',
    overallScore: 96,
    successfulDeliveries: 110,
    onTimeRate: 95,
    disputesResolved: 6,
    totalTonsMoved: 3200,
    experienceYears: 9,
    ratingsBreakdown: [
      { subject: 'On-Time Speed', score: 95, fullMark: 100 },
      { subject: 'Cargo Handling', score: 97, fullMark: 100 },
      { subject: 'Escrow Trust', score: 96, fullMark: 100 },
      { subject: 'SADC Compliance', score: 94, fullMark: 100 },
      { subject: 'DRTS Safety', score: 98, fullMark: 100 },
    ]
  }
];

interface TrustAnalyticsProps {
  userProfile: UserProfile | null;
}

export default function TrustAnalytics({ userProfile }: TrustAnalyticsProps) {
  const [selectedCarrierId, setSelectedCarrierId] = useState<string>(CARRIERS_ANALYTICS_DATA[0].id);
  const [chartType, setChartType] = useState<'radar' | 'bar'>('radar');

  const selectedCarrier = CARRIERS_ANALYTICS_DATA.find(c => c.id === selectedCarrierId) || CARRIERS_ANALYTICS_DATA[0];

  // Prepare Bar Chart comparison data for all carriers
  const comparisonData = CARRIERS_ANALYTICS_DATA.map(c => ({
    name: c.name.split(' ')[0], // Only first name for clean label
    fullName: c.name,
    'Successful Deliveries': c.successfulDeliveries,
    'On-Time Rate (%)': c.onTimeRate,
    'Disputes Resolved': c.disputesResolved,
  }));

  // Custom tooltip for styled dark UI
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0b0b0c] border border-zinc-800 p-3 rounded-2xl shadow-xl max-w-sm text-left">
          <p className="font-mono text-xs text-[#0abab5] font-bold uppercase mb-1.5">{label}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <p key={index} className="text-[11px] text-zinc-300 font-sans flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name}:
                </span>
                <span className="font-mono font-bold text-white">{entry.value}</span>
              </p>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-5 sm:p-6 text-left space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-zinc-850 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#0abab5]" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400">
              Biometric SADC Ledger
            </span>
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight font-serif mt-1">
            Carrier Trust Performance Analytics
          </h3>
          <p className="text-xs text-zinc-500 font-sans leading-relaxed mt-0.5">
            Transparent compliance registry rendering verified DRTS safety records, delivery checklists, and payment dispute clearing states.
          </p>
        </div>

        {/* Chart type Toggle */}
        <div className="bg-black/50 p-1 border border-zinc-800/60 rounded-xl flex items-center self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setChartType('radar')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-wider transition-all uppercase outline-none cursor-pointer flex items-center gap-1 font-bold ${
              chartType === 'radar' 
                ? 'bg-[#0abab5]/15 text-[#0abab5] border border-[#0abab5]/30' 
                : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Radar competency</span>
          </button>
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-wider transition-all uppercase outline-none cursor-pointer flex items-center gap-1 font-bold ${
              chartType === 'bar' 
                ? 'bg-[#0abab5]/15 text-[#0abab5] border border-[#0abab5]/30' 
                : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Benchmarks</span>
          </button>
        </div>
      </div>

      {/* CORE BENTO GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* CARRIER SELECTOR & CARD (col-span 5) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          
          <div className="space-y-4">
            {/* CARRIER SELECTOR */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">
                Select SADC Carrier Register
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CARRIERS_ANALYTICS_DATA.map((carrier) => {
                  const isCurMatch = carrier.id === selectedCarrierId;
                  const isLoggedUser = userProfile && userProfile.fullName === carrier.name;
                  
                  return (
                    <button
                      key={carrier.id}
                      type="button"
                      onClick={() => setSelectedCarrierId(carrier.id)}
                      className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all outline-none duration-150 cursor-pointer ${
                        isCurMatch 
                          ? 'border-[#0abab5] bg-[#0abab5]/5 text-white' 
                          : 'border-zinc-850 bg-zinc-950/40 text-zinc-400 hover:border-zinc-800 hover:bg-zinc-950'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-lg text-[10px] font-extrabold flex items-center justify-center border font-mono ${
                          isCurMatch ? 'bg-[#0abab5] text-black border-transparent' : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                        }`}>
                          {carrier.avatar}
                        </div>
                        <div className="leading-tight truncate">
                          <span className="block text-xs font-bold truncate">{carrier.name.split(' ')[0]} {carrier.name.split(' ')[1] || ''}</span>
                          <span className="block text-[8.5px] text-zinc-500 truncate">{carrier.company}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-zinc-850/40">
                        <span className="text-[8px] font-mono text-zinc-550">Trust Score</span>
                        <span className={`text-[10px] font-mono font-bold ${
                          carrier.overallScore >= 95 ? 'text-emerald-400' : 'text-amber-500'
                        }`}>
                          {carrier.overallScore}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EXPANDED STATS DETAILED VISTA */}
            <div className="bg-zinc-950 border border-zinc-850/60 rounded-3xl p-4 space-y-3.5">
              
              <div className="flex items-start justify-between">
                <div className="leading-normal">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">Active Registry</span>
                  <h4 className="text-sm font-black text-white">{selectedCarrier.name}</h4>
                  <span className="text-[10px] text-[#0abab5] font-semibold">{selectedCarrier.company}</span>
                </div>

                <div className="px-2.5 py-1 text-center bg-gradient-to-b from-[#0abab5]/10 to-transparent border border-[#0abab5]/20 rounded-xl">
                  <span className="block text-[8px] text-zinc-550 font-mono font-semibold uppercase leading-none">Trust Index</span>
                  <span className="block text-base font-black text-[#0abab5] mt-0.5 leading-none">{selectedCarrier.overallScore}%</span>
                </div>
              </div>

              {/* Stats Indicators Rows */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                
                <div className="bg-[#121212] p-2.5 rounded-xl border border-zinc-850 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[8.5px] font-mono text-zinc-500 uppercase leading-none">Deliveries</span>
                    <strong className="block text-xs font-bold text-white mt-1 leading-none">{selectedCarrier.successfulDeliveries} Successful</strong>
                  </div>
                </div>

                <div className="bg-[#121212] p-2.5 rounded-xl border border-zinc-850 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[8.5px] font-mono text-zinc-500 uppercase leading-none">Punctuality</span>
                    <strong className="block text-xs font-bold text-white mt-1 leading-none">{selectedCarrier.onTimeRate}% On-Time</strong>
                  </div>
                </div>

                <div className="bg-[#121212] p-2.5 rounded-xl border border-zinc-850 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[8.5px] font-mono text-zinc-500 uppercase leading-none">escrow dispute Resolves</span>
                    <strong className="block text-xs font-bold text-white mt-1 leading-none">{selectedCarrier.disputesResolved} Resolved</strong>
                  </div>
                </div>

                <div className="bg-[#121212] p-2.5 rounded-xl border border-zinc-850 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-[#0abab5]/10 text-[#0abab5] shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[8.5px] font-mono text-zinc-500 uppercase leading-none">Cargo Volume</span>
                    <strong className="block text-xs font-bold text-white mt-1 leading-none">{selectedCarrier.totalTonsMoved.toLocaleString()} Tons</strong>
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* SADC Seal footer row */}
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#0abab5]/5 border border-[#0abab5]/15 text-[10.5px] text-zinc-400 leading-normal">
            <span className="text-base text-cyan-400">🛡️</span>
            <span className="font-sans">
              Matches ex-ante telemetry and multi-sig wallet validations. Verified <strong className="text-cyan-400">{selectedCarrier.experienceYears} Years SADC heavy haul</strong> experience.
            </span>
          </div>

        </div>

        {/* RECHARTS CHART DISPLAY VIEWER (col-span 7) */}
        <div className="lg:col-span-7 bg-zinc-950/60 border border-zinc-900 rounded-3xl p-5 flex flex-col justify-between text-center min-h-[360px]">
          
          <div className="text-left mb-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block leading-none">Visual Analytics Engine</span>
            <h4 className="text-sm font-bold text-slate-100 mt-1.5 leading-none">
              {chartType === 'radar' 
                ? `${selectedCarrier.name} Competency Footprint` 
                : 'SADC Carrier Performance Benchmarking'
              }
            </h4>
          </div>

          <div className="flex-1 min-h-[280px] flex items-center justify-center w-full">
            {chartType === 'radar' ? (
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={selectedCarrier.ratingsBreakdown}>
                  <PolarGrid stroke="#27272a" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: '#a1a1aa', fontSize: 9, fontFamily: 'monospace' }} 
                  />
                  <PolarRadiusAxis 
                    angle={30} 
                    domain={[0, 100]} 
                    tick={{ fill: '#a1a1aa', fontSize: 8 }}
                    stroke="#27272a"
                  />
                  <Radar
                    name={selectedCarrier.name}
                    dataKey="score"
                    stroke="#0abab5"
                    fill="#0abab5"
                    fillOpacity={0.25}
                  />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={comparisonData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                >
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#71717a', fontSize: 9, fontFamily: 'monospace' }}
                    stroke="#27272a"
                  />
                  <YAxis 
                    tick={{ fill: '#71717a', fontSize: 9 }}
                    stroke="#27272a"
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    wrapperStyle={{ fontSize: 9, fontFamily: 'monospace', color: '#a1a1aa', paddingTop: 10 }}
                  />
                  
                  <Bar 
                    dataKey="Successful Deliveries" 
                    fill="#0abab5" 
                    radius={[4, 4, 0, 0]}
                  >
                    {comparisonData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.fullName === selectedCarrier.name ? '#0bd3c1' : '#0abab5'} 
                        opacity={entry.fullName === selectedCarrier.name ? 1 : 0.65}
                      />
                    ))}
                  </Bar>
                  
                  <Bar 
                    dataKey="On-Time Rate (%)" 
                    fill="#f59e0b" 
                    radius={[4, 4, 0, 0]}
                  >
                    {comparisonData.map((entry, index) => (
                      <Cell 
                        key={`cell2-${index}`} 
                        fill={entry.fullName === selectedCarrier.name ? '#fbbf24' : '#f59e0b'} 
                        opacity={entry.fullName === selectedCarrier.name ? 1 : 0.65}
                      />
                    ))}
                  </Bar>

                  <Bar 
                    dataKey="Disputes Resolved" 
                    fill="#a78bfa" 
                    radius={[4, 4, 0, 0]}
                  >
                    {comparisonData.map((entry, index) => (
                      <Cell 
                        key={`cell3-${index}`} 
                        fill={entry.fullName === selectedCarrier.name ? '#c084fc' : '#a78bfa'} 
                        opacity={entry.fullName === selectedCarrier.name ? 1 : 0.65}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
