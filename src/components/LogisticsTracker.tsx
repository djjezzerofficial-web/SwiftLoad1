import React, { useState, useEffect, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import { FreightLoad, UserProfile } from '../types';
import { 
  Map, 
  MessageSquare, 
  Truck, 
  CheckCircle2, 
  ChevronRight, 
  Camera, 
  RefreshCw, 
  AlertTriangle, 
  Send, 
  User,
  Sliders,
  Flame,
  Gauge,
  TrendingUp,
  Info,
  Layers,
  MapPin,
  Unlock,
  X,
  Download,
  Lock,
  CheckCircle
} from 'lucide-react';
import NationalTransitMap from './NationalTransitMap';

interface LogisticsTrackerProps {
  loads: FreightLoad[];
  userProfile: UserProfile;
  onUpdateStatus: (loadId: string, status: FreightLoad['status'], additional?: Partial<FreightLoad>) => void;
}

interface SimulatedTruck {
  id: string;
  plate: string;
  operator: string;
  cargo: string;
  routeId: string;
  speed: number;
  fuel: number;
  temp: number;
  status: 'Active' | 'Holding' | 'Border Clearance';
  progress: number;
  currentGeo: { lon: number; lat: number };
}

const HIGHWAY_COORDS: Record<string, { name: string; lon: number; lat: number }[]> = {
  A1: [
    { name: 'Ramatlabama Border', lon: 25.64, lat: -25.64 },
    { name: 'Lobatse Hub', lon: 25.67, lat: -25.22 },
    { name: 'Gaborone HQ', lon: 25.91, lat: -24.65 },
    { name: 'Mahalapye Crossing', lon: 26.83, lat: -23.10 },
    { name: 'Palapye Intersection', lon: 27.13, lat: -22.55 },
    { name: 'Francistown Port', lon: 27.51, lat: -21.17 },
    { name: 'Ramokgwebana Border', lon: 27.75, lat: -20.58 }
  ],
  A2: [
    { name: 'Gaborone HQ', lon: 25.91, lat: -24.65 },
    { name: 'Jwaneng Mine Yard', lon: 24.73, lat: -24.60 },
    { name: 'Kang Centerpoint', lon: 22.79, lat: -23.67 },
    { name: 'Ghanzi Interlink', lon: 21.64, lat: -21.70 },
    { name: 'Mamuno Border Crossing', lon: 20.00, lat: -22.28 }
  ],
  A3: [
    { name: 'Francistown Port', lon: 27.51, lat: -21.17 },
    { name: 'Nata Hub', lon: 26.18, lat: -20.21 },
    { name: 'Maun Delta Gateway', lon: 23.42, lat: -19.98 },
    { name: 'Sehithwa Crossing', lon: 22.70, lat: -20.47 },
    { name: 'Ghanzi Interlink', lon: 21.64, lat: -21.70 }
  ],
  A33: [
    { name: 'Nata Hub', lon: 26.18, lat: -20.21 },
    { name: 'Pandamatenga Plains', lon: 25.63, lat: -18.53 },
    { name: 'Kasane Depot', lon: 25.15, lat: -17.80 },
    { name: 'Kazungula Tri-Bridge', lon: 25.26, lat: -17.79 }
  ]
};

const interpolatePoints = (points: { lon: number; lat: number }[], progress: number) => {
  if (!points || points.length === 0) return { lon: 25.91, lat: -24.65 };
  if (points.length === 1) return points[0];
  
  const totalSegments = points.length - 1;
  const rawIndex = (progress / 100) * totalSegments;
  const segmentIdx = Math.min(Math.floor(rawIndex), totalSegments - 1);
  const segmentProgress = rawIndex - segmentIdx;
  
  const p1 = points[segmentIdx];
  const p2 = points[segmentIdx + 1];
  
  const lon = p1.lon + (p2.lon - p1.lon) * segmentProgress;
  const lat = p1.lat + (p2.lat - p1.lat) * segmentProgress;
  return { lon, lat };
};

// Compliant SADC PDF Summary & Billing Docket Generator (Item #5)
const downloadPDFReport = (load: FreightLoad) => {
  const doc = new jsPDF();
  
  // Outer borders
  doc.setDrawColor(30, 41, 59);
  doc.rect(5, 5, 200, 287);
  
  // Deep Blue Header Box
  doc.setFillColor(15, 23, 42); 
  doc.rect(5, 5, 200, 35, 'F');
  
  // Title text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SADC COMPLIANT FREIGHT BILLING DOCKET', 15, 17);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(245, 158, 11); // Amber accent
  doc.text('LOADMATE SECURE LEDGER PROTOCOL • OFFICIAL TRANSACTION CLEARANCE', 15, 24);
  
  doc.setTextColor(203, 213, 225);
  doc.text('Date Issued: ' + new Date().toLocaleDateString() + '  |  Docket Reference: LMS-' + load.loadId.substring(0, 8).toUpperCase(), 15, 31);
  
  // Participants Metadata Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.rect(15, 48, 180, 28, 'FD');
  
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('CONTRACT PARTICIPANTS & COMPLIANCE STAMP', 20, 54);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Shipper Client ID: ' + load.shipperId.toUpperCase(), 20, 61);
  doc.text('Assigned Transporter: Verified Peer-to-Peer Regional Carrier', 20, 67);
  doc.text('Escrow Reference Check: ' + (load.escrowReference || 'SECURE-ESCROW-POOL-LOCKED'), 20, 72);
  
  // Section separator
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('MANIFEST LOGISTICS SPECIFICATIONS', 15, 87);
  
  // Specs box
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 92, 180, 70, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(15, 92, 180, 70);
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  let y = 100;
  
  const specs = [
    { label: 'CARGO COMMODITY:', val: load.cargoType },
    { label: 'VEHICLE SPECIFICATION:', val: load.vehicleType + ' (' + load.bodyType + ')' },
    { label: 'PAYLOAD TONNAGE:', val: load.weightTons + ' Metric Tonnes (MT)' },
    { label: 'LOGISTICS ORIGIN (PICKUP):', val: load.pickupLocation },
    { label: 'LOGISTICS DESTINATION (DROP):', val: load.deliveryLocation },
    { label: 'SCHEDULING DISPATCH TIME:', val: load.earliestPickupDate },
    { label: 'Escrow Status:', val: load.status.toUpperCase() + ' (SETTLED)' }
  ];
  
  specs.forEach(spec => {
    doc.setFont('helvetica', 'bold');
    doc.text(spec.label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.text(String(spec.val), 80, y);
    y += 9;
  });
  
  // Finance Box
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('FINANCIAL SETTLEMENT SUMMARY', 15, 178);
  
  // Dark pricing band
  doc.setFillColor(15, 23, 42); 
  doc.rect(15, 184, 180, 24, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  doc.text('AGREED CONTRACT RATE (SETTLED escrow BWP):', 22, 198);
  
  doc.setFontSize(14);
  doc.setTextColor(245, 158, 11); 
  doc.text('P' + (load.agreedPrice || load.openingPrice).toLocaleString() + ' BWP', 135, 198);
  
  // Auditor compliance statement
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('DRTS COMPUTER VISION AND AUDITING CORRIDORS STATEMENT:', 15, 222);
  
  // Green box for confirmation
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.rect(15, 227, 180, 22, 'FD');
  
  doc.setTextColor(21, 128, 61);
  doc.setFont('helvetica', 'bold');
  doc.text('AI ANALYSIS CERTIFICATE - VERIFIED GREEN', 20, 233);
  doc.setFont('helvetica', 'normal');
  doc.text('Telemetry streams, seal logs, and computer-vision signing checks verified in total compliance with SADC', 20, 239);
  doc.text('Cross-Border transport corridors. BWP payment successfully transferred.', 20, 244);
  
  // Seal stamp look-and-feel
  doc.setDrawColor(21, 128, 61);
  doc.setFillColor(240, 253, 244);
  doc.circle(165, 264, 12, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.text('APPROVED', 155, 263);
  doc.text('COMPLIANCE', 152, 266);
  
  // Bottom summary lines
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7.5);
  doc.text('This is a computer system certified ledger generated instantly after digital proof and biometric sign-off clearance.', 15, 280);
  
  doc.save('LoadMate-SADC-Compliance-' + load.loadId.substring(0, 8).toUpperCase() + '.pdf');
};

export default function LogisticsTracker({ loads, userProfile, onUpdateStatus }: LogisticsTrackerProps) {
  // Navigation tabs inside the right info drawer
  const [activeRightTab, setActiveRightTab] = useState<'telematics' | 'consignments'>('telematics');
  
  // Selected load from personal transits list
  const [selectedLoadId, setSelectedLoadId] = useState<string | null>(null);
  
  // Selected truck from national list
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);

  // Heat map and routes controller states
  const [heatmapIntensity, setHeatmapIntensity] = useState<number>(0.8);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [showRoutes, setShowRoutes] = useState<boolean>(true);
  const [simulationSpeed, setSimulationSpeed] = useState<'standard' | 'fast' | 'eco'>('standard');

  // Chat/Support Bot State
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System AI Support', text: 'Dumela! Welcome to LoadMate live tracking. Ask the NLP driver support bot in Setswana or English about status delays.', time: '10:14' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  // Proof of Delivery Simulation States
  const [podUploading, setPodUploading] = useState(false);
  const [podPhoto, setPodPhoto] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ url: string; label: string; aiMetrics: string } | null>(null);

  // Simulated GPS Progress for MY ACTIVE LOADS
  const [myLoadProgress, setMyLoadProgress] = useState(35);

  // --- STATE 1: SEEDED NATIONAL FLEET TRUCKS ---
  const [nationalTrucks, setNationalTrucks] = useState<Omit<SimulatedTruck, 'currentGeo'>[]>([
    {
      id: 'TRK-A101',
      plate: 'B-291-ASH',
      operator: 'Sefalana Heavy Logistics',
      cargo: 'Soda Ash & Industrial Salt',
      routeId: 'A1',
      speed: 78,
      fuel: 85,
      temp: 26.5,
      status: 'Active',
      progress: 25
    },
    {
      id: 'TRK-A202',
      plate: 'B-812-BEE',
      operator: 'Kalahari Cold Chain',
      cargo: 'Fresh Primal Beef Export Cuts',
      routeId: 'A2',
      speed: 82,
      fuel: 72,
      temp: -18.2, // Cold Reefer temperature
      status: 'Active',
      progress: 42
    },
    {
      id: 'TRK-A303',
      plate: 'B-455-MIN',
      operator: 'Debswana Heavy Haulage',
      cargo: 'Excavator Spares & Drill Rig Rods',
      routeId: 'A3',
      speed: 68,
      fuel: 48,
      temp: 31.0,
      status: 'Active',
      progress: 68
    },
    {
      id: 'TRK-A334',
      plate: 'B-998-COP',
      operator: 'Zambesi Copper Transporters',
      cargo: 'Refined Copper Cathodes',
      routeId: 'A33',
      speed: 40,
      fuel: 54,
      temp: 28.5,
      status: 'Border Clearance',
      progress: 95
    },
    {
      id: 'TRK-A105',
      plate: 'B-333-GAB',
      operator: 'Gabs-Link Freight',
      cargo: 'Consumer FMGC Goods',
      routeId: 'A1',
      speed: 86,
      fuel: 91,
      temp: 22.4,
      status: 'Active',
      progress: 8
    }
  ]);

  // --- SIMULATION TICK LOOP ---
  useEffect(() => {
    const delay = simulationSpeed === 'fast' ? 1200 : simulationSpeed === 'eco' ? 4400 : 2500;
    const interval = setInterval(() => {
      // 1. Update National Fleet progress
      setNationalTrucks(prev => prev.map(t => {
        let step = 1.0;
        if (simulationSpeed === 'fast') step = 3.5;
        if (simulationSpeed === 'eco') step = 0.4;

        let nextProg = t.progress + step;
        let nextStatus = t.status;

        // If at the end of the route, reset back to origin to simulate perpetual motion
        if (nextProg >= 100) {
          nextProg = 0;
          nextStatus = 'Active';
        } else if (nextProg > 93 && t.routeId === 'A33') {
          nextStatus = 'Border Clearance'; // simulated Kazungula delay
        } else {
          nextStatus = 'Active';
        }

        return {
          ...t,
          progress: parseFloat(nextProg.toFixed(1)),
          status: nextStatus
        };
      }));

      // 2. Update my local load progress
      setMyLoadProgress(prev => {
        if (prev >= 100) return 100;
        let myStep = 0.8;
        if (simulationSpeed === 'fast') myStep = 2.5;
        return parseFloat((prev + myStep).toFixed(1));
      });

    }, delay);

    return () => clearInterval(interval);
  }, [simulationSpeed]);

  // Derived national truck list with active runtime coordinates
  const activeNationalTruckLocations = useMemo<SimulatedTruck[]>(() => {
    return nationalTrucks.map(t => {
      const coords = HIGHWAY_COORDS[t.routeId] || [];
      const currentGeo = interpolatePoints(coords, t.progress);
      return {
        ...t,
        currentGeo
      };
    });
  }, [nationalTrucks]);

  // Filter loads relevant to the current user (either shipper or carrier)
  const activeTrackerLoads = useMemo(() => {
    return loads.filter(l => {
      if (l.status !== 'escrow_locked' && l.status !== 'collected' && l.status !== 'delivered' && l.status !== 'confirmed') return false;
      if (userProfile.role.includes('shipper')) {
        return l.shipperId === userProfile.userId;
      } else {
        return l.carrierId === userProfile.userId;
      }
    });
  }, [loads, userProfile.userId, userProfile.role]);

  const activeLoad = useMemo(() => {
    return loads.find(l => l.loadId === selectedLoadId);
  }, [loads, selectedLoadId]);

  // Auto focus load initially if one exists
  useEffect(() => {
    if (activeTrackerLoads.length > 0 && !selectedLoadId) {
      setSelectedLoadId(activeTrackerLoads[0].loadId);
      setActiveRightTab('consignments');
    }
  }, [activeTrackerLoads, selectedLoadId]);

  // Reset simulated progress when active load changes
  useEffect(() => {
    setMyLoadProgress(
      activeLoad?.status === 'collected' 
        ? 45 
        : (activeLoad?.status === 'delivered' || activeLoad?.status === 'confirmed') 
        ? 100 
        : 10
    );
  }, [selectedLoadId, activeLoad?.status]);

  // Chat Support bot controller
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

    // NLP Auto Response
    setTimeout(() => {
      let botResponse = "Our automated Smart Match is monitoring this transport task. Fuel and geofence indicators are normal.";
      
      if (inputMsg.includes('dumela') || inputMsg.includes('le kae') || inputMsg.includes('re a go amogela')) {
        botResponse = "Dumela rra/mma! Ke nna NLP bot ya LoadMate. Ke ka go thusa ka eng gompieno? (Hello! How can I assist you with your freight today?)";
      } else if (inputMsg.includes('where') || inputMsg.includes('tracking') || inputMsg.includes('koridoro') || inputMsg.includes('kwa kae')) {
        botResponse = `The truck reports active coordinates near Mahalapye toll gates. ETA is approximately ${Math.round((100 - myLoadProgress) / 8) + 1} hours. Grid coordinates verified on the D3 hub system.`;
      } else if (inputMsg.includes('payout') || inputMsg.includes('escrow') || inputMsg.includes('madi')) {
        botResponse = "Locked BWP is escrowed securely. Immediate escrow release triggers the exact second that Proof of Delivery (PoD) is confirmed.";
      } else if (inputMsg.includes('dispute') || inputMsg.includes('problem') || inputMsg.includes('thata')) {
        botResponse = "If you have cargo damage or vehicle failure delays, proceed to the Disputes Centre tab to raise an hold ticket.";
      }

      setMessages(prev => [
        ...prev, 
        { sender: 'System AI Support', text: botResponse, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
    }, 1100);
  };

  // Proof of Delivery mock camera/upload trigger
  const handleSimulatePoDUpload = () => {
    setPodUploading(true);
    setTimeout(() => {
      const demoPhotoUrl = 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=400';
      setPodPhoto(demoPhotoUrl);
      setPodUploading(false);
      
      if (activeLoad) {
        onUpdateStatus(activeLoad.loadId, 'delivered', {
          podPhotoUrl: demoPhotoUrl,
          podVerifiedAt: new Date().toISOString()
        });
        setMyLoadProgress(100);
      }
    }, 1800);
  };

  // Get selected truck's detail description
  const selectedTruckDetails = useMemo(() => {
    if (!selectedTruckId) return null;
    return activeNationalTruckLocations.find(t => t.id === selectedTruckId);
  }, [activeNationalTruckLocations, selectedTruckId]);

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* 1. NATIONAL TRANSIT METRICS HUD HEADER */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold">National Congestion</span>
            <Flame className="w-4 h-4 text-amber-500 animate-pulse" />
          </div>
          <p className="text-2xl font-black font-mono text-white mt-2">64%</p>
          <span className="text-[10px] text-zinc-500 leading-none">Mahalapye A1 bottlenecks peak</span>
        </div>

        <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold">Flowing Fleet Units</span>
            <Truck className="w-4 h-4 text-[#0abab5]" />
          </div>
          <p className="text-2xl font-black font-mono text-white mt-2">43 <span className="text-xs font-normal text-zinc-500">active</span></p>
          <span className="text-[10px] text-zinc-500 leading-none">Registered SADC carriers tracking</span>
        </div>

        <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold">Secured Escrow Pool</span>
            <Unlock className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black font-mono text-white mt-2">P1,480K <span className="text-xs font-normal text-zinc-500">BWP</span></p>
          <span className="text-[10px] text-zinc-500 leading-none">Ex-ante guaranteed delivery values</span>
        </div>

        <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold">Clearance SLA Avg</span>
            <Gauge className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black font-mono text-white mt-2">1.8 <span className="text-xs font-normal text-zinc-500">hrs</span></p>
          <span className="text-[10px] text-zinc-500 leading-none">Kazungula Bridge customs gate</span>
        </div>
      </div>

      {/* 2. DYNAMIC WORKSPACE SPLIT: MAP + CONTROLLERS + DRILL DOWN PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: D3 SPATIAL TRANSIT HEATMAP (col-span 7) */}
        <div className="lg:col-span-7 space-y-4">
          
          <NationalTransitMap
            trucks={activeNationalTruckLocations}
            selectedTruckId={selectedTruckId}
            onSelectTruck={setSelectedTruckId}
            heatmapIntensity={heatmapIntensity}
            showHeatmap={showHeatmap}
            showRoutes={showRoutes}
          />

          {/* Map Controls Drawer */}
          <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 text-left space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
              <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#0abab5]" />
                Spatial Calibration Dash
              </span>
              <span className="text-[8px] text-zinc-550 font-mono">VISION 2031 SYSTEM DIAGNOSTICS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Heat Map Layer control */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                  <span className="uppercase">Heatmap Overlay</span>
                  <input
                    type="checkbox"
                    checked={showHeatmap}
                    onChange={e => setShowHeatmap(e.target.checked)}
                    className="accent-[#0abab5]"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="range"
                    min="0.2"
                    max="1.8"
                    step="0.1"
                    disabled={!showHeatmap}
                    value={heatmapIntensity}
                    onChange={e => setHeatmapIntensity(parseFloat(e.target.value))}
                    className="w-full accent-[#0abab5] cursor-pointer"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-zinc-500">
                    <span>Low density</span>
                    <span>High bottleneck</span>
                  </div>
                </div>
              </div>

              {/* Transit corridors toggle */}
              <div className="space-y-1.5 border-l border-zinc-900 pl-4">
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Transit Corridors</label>
                <button
                  type="button"
                  onClick={() => setShowRoutes(!showRoutes)}
                  className={`w-full py-1.5 rounded-lg text-xs font-mono font-bold transition-all border outline-none cursor-pointer ${
                    showRoutes 
                      ? 'bg-[#0abab5]/10 text-[#0abab5] border-[#0abab5]/30' 
                      : 'bg-black text-zinc-500 border-zinc-900'
                  }`}
                >
                  {showRoutes ? '● Rendering On' : '○ Disabled'}
                </button>
                <span className="text-[8px] text-zinc-550 font-mono block">Dynamic dashed current scrolling</span>
              </div>

              {/* Simulation speed control */}
              <div className="space-y-1.5 border-l border-zinc-900 pl-4">
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">Telematics Sync Speed</label>
                <div className="grid grid-cols-3 gap-1">
                  {(['eco', 'standard', 'fast'] as const).map(speed => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => setSimulationSpeed(speed)}
                      className={`py-1.5 rounded text-[9px] font-mono font-bold capitalize cursor-pointer outline-none ${
                        simulationSpeed === speed
                          ? 'bg-amber-500 text-black'
                          : 'bg-black text-zinc-500 border border-zinc-900'
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
                <span className="text-[8px] text-zinc-550 font-mono block">SADC GPS ticker updates per interval</span>
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: CONTROL CONSOLE DRAWER (col-span 5) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Tabs header: browse fleets vs focused transits */}
          <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-1.5 flex gap-2">
            <button
              type="button"
              onClick={() => setActiveRightTab('telematics')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none flex items-center justify-center gap-1.5 ${
                activeRightTab === 'telematics'
                  ? 'bg-[#0abab5] text-black font-extrabold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>National Fleets ({activeNationalTruckLocations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRightTab('consignments')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none flex items-center justify-center gap-1.5 relative ${
                activeRightTab === 'consignments'
                  ? 'bg-[#0abab5] text-black font-extrabold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Active Consignments ({activeTrackerLoads.length})</span>
              {activeTrackerLoads.length > 0 && (
                <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-500" />
              )}
            </button>
          </div>

          {/* TAB CONTENT: NATIONAL OMNI FLEET DIAGNOSTICS */}
          {activeRightTab === 'telematics' && (
            <div className="space-y-4">
              
              {/* Highlight Selected Truck Diagnostics */}
              {selectedTruckDetails ? (
                <div className="bg-[#121212] border border-amber-500/30 rounded-2xl p-4 text-left space-y-3 relative overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full filter blur-xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between border-b border-zinc-850 pb-2.5">
                    <div>
                      <span className="text-[9px] font-mono text-amber-500 font-bold block leading-none">ACTIVE TELEMETRY HOVERED</span>
                      <h4 className="text-sm font-black text-white font-mono mt-1 flex items-center gap-1.5">
                        {selectedTruckDetails.id}
                        <span className="text-[10px] font-normal text-zinc-500">[{selectedTruckDetails.plate}]</span>
                      </h4>
                    </div>
                    <button
                      onClick={() => setSelectedTruckId(null)}
                      className="text-xs font-bold text-zinc-550 hover:text-white outline-none cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs leading-normal">
                    <div className="bg-black/40 p-2 rounded-xl">
                      <span className="text-[8px] text-zinc-500 uppercase font-mono block leading-none">Freight Operator</span>
                      <span className="font-bold text-zinc-300 block mt-1 truncate">{selectedTruckDetails.operator}</span>
                    </div>
                    <div className="bg-black/40 p-2 rounded-xl">
                      <span className="text-[8px] text-zinc-500 uppercase font-mono block leading-none">Shipment Logistics cargo</span>
                      <span className="font-bold text-zinc-300 block mt-1 truncate">{selectedTruckDetails.cargo}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-1">
                    <div className="bg-zinc-950 p-2 rounded-xl text-center">
                      <span className="text-[8px] text-zinc-550 uppercase font-mono block">GPS position</span>
                      <span className="text-xs font-black text-zinc-300 font-mono mt-1 block">
                        {selectedTruckDetails.currentGeo.lon.toFixed(2)}°E, {selectedTruckDetails.currentGeo.lat.toFixed(2)}°S
                      </span>
                    </div>
                    <div className="bg-zinc-950 p-2 rounded-xl text-center">
                      <span className="text-[8px] text-zinc-550 uppercase font-mono block">Route Corridor</span>
                      <span className="text-xs font-black text-amber-500 font-mono mt-1 block">
                        {selectedTruckDetails.routeId} Corridor
                      </span>
                    </div>
                    <div className="bg-zinc-950 p-2 rounded-xl text-center">
                      <span className="text-[8px] text-zinc-550 uppercase font-mono block">SADC Status</span>
                      <span className={`text-[10px] font-black font-mono mt-1 block uppercase ${
                        selectedTruckDetails.status === 'Border Clearance' ? 'text-red-400' : 'text-emerald-400'
                      }`}>
                        {selectedTruckDetails.status}
                      </span>
                    </div>
                  </div>

                  {/* Operational diagnostics checks progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500">
                      <span>ROUTE COMPLETION PIPELINE</span>
                      <span>{selectedTruckDetails.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-amber-500 transition-all duration-500" 
                        style={{ width: `${selectedTruckDetails.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 py-8 text-center text-zinc-500 text-xs flex flex-col justify-center items-center space-y-2">
                  <Info className="w-5 h-5 text-zinc-700" />
                  <p className="font-semibold text-zinc-400 font-sans">Focus Fleet Unit Diagnostics</p>
                  <p className="max-w-[210px] text-[10px] text-zinc-500 leading-normal mx-auto">
                    Click any truck icon (🚛) on the Botswana map to link live satellite health diagnostics.
                  </p>
                </div>
              )}

              {/* National Fleet interactive table list */}
              <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-3 text-left space-y-2.5">
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold pl-1 block">Active satellite carrier list</span>
                
                <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                  {activeNationalTruckLocations.map(truck => {
                    const isSelected = selectedTruckId === truck.id;
                    return (
                      <button
                        key={truck.id}
                        type="button"
                        onClick={() => setSelectedTruckId(isSelected ? null : truck.id)}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer outline-none ${
                          isSelected 
                            ? 'border-amber-500 bg-amber-500/10' 
                            : 'border-zinc-90 w bg-zinc-950/40 hover:bg-zinc-950'
                        }`}
                      >
                        <div className="flex items-center gap-2 max-w-[70%]">
                          <span className="text-lg">🚛</span>
                          <div className="truncate text-xs">
                            <strong className="text-white block font-mono">{truck.id}</strong>
                            <span className="text-[9px] text-zinc-500 truncate block">{truck.operator}</span>
                          </div>
                        </div>

                        <div className="text-right flex flex-col items-end">
                          <span className="text-[10px] font-mono text-zinc-300 font-bold">{truck.speed} km/h</span>
                          <span className={`text-[8px] font-mono uppercase font-bold py-0.5 px-1.5 rounded mt-0.5 ${
                            truck.status === 'Border Clearance' 
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {truck.status}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* TAB CONTENT: USER'S PERSONAL ACTIVE CONSIGNMENTS */}
          {activeRightTab === 'consignments' && (
            <div className="space-y-4">
              {activeTrackerLoads.length === 0 ? (
                <div className="bg-[#121212] border border-zinc-900 rounded-2xl py-12 px-6 text-center text-zinc-500 space-y-3">
                  <Map className="w-8 h-8 text-zinc-750 mx-auto stroke-1" />
                  <p className="text-xs font-semibold text-zinc-400 font-sans">No live active shipments</p>
                  <p className="text-[10px] text-zinc-550 max-w-sm mx-auto leading-relaxed">
                    Once you accept carrier bids and secure escrow, your personal active loads will spawn diagnostic channels right here!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Select interactive personal lists */}
                  <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-3 text-left space-y-2">
                    <span className="text-[9px] font-mono text-zinc-550 uppercase tracking-widest block font-bold pl-1">Allocated Consignments</span>
                    
                    <div className="flex gap-2 overflow-x-auto pb-1.5">
                      {activeTrackerLoads.map(load => {
                        const isChosen = selectedLoadId === load.loadId;
                        return (
                          <button
                            key={load.loadId}
                            type="button"
                            onClick={() => setSelectedLoadId(load.loadId)}
                            className={`px-3 py-2 rounded-xl text-left text-xs border shrink-0 transition-all cursor-pointer outline-none ${
                              isChosen 
                                ? 'border-amber-550 bg-amber-500/10 text-amber-500 font-bold' 
                                : 'border-zinc-850 bg-zinc-950/50 text-zinc-400 hover:border-zinc-700'
                            }`}
                          >
                            <span className="block font-mono text-[9px] text-zinc-500">{load.loadId}</span>
                            <span className="block max-w-[120px] truncate">{load.cargoType}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* If selected consignment - Render detailed transit tools */}
                  {activeLoad ? (
                    <div className="space-y-4">
                      
                      {/* Interactive Route status HUD panel */}
                      <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 text-left space-y-4">
                        <div className="flex justify-between items-center border-b border-zinc-900 pb-2.5">
                          <div>
                            <span className="text-[9px] font-mono text-amber-500 font-bold block uppercase leading-none">Consignment Details</span>
                            <h4 className="text-sm font-black text-white mt-1 leading-none">{activeLoad.cargoType}</h4>
                          </div>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 border font-mono px-2 py-0.5 rounded-md">
                            Ref: {activeLoad.escrowReference}
                          </span>
                        </div>

                        {/* Interactive progress mapping HUD */}
                        <div className="space-y-3 bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-zinc-550">Corridor</span>
                            <span className="text-zinc-300 font-bold">Standard A1</span>
                          </div>
                          
                          {/* Progress mapping route nodes */}
                          <div className="relative py-2 px-1 flex justify-between items-center bg-black/40 rounded-lg p-2">
                            {/* Route dash array */}
                            <div className="absolute top-1/2 left-[10%] right-[10%] h-[1.5px] bg-zinc-900 -translate-y-1/2" />
                            <div 
                              className="absolute top-1/2 left-[10%] h-[1.5px] bg-amber-500 -translate-y-1/2 transition-all duration-1000"
                              style={{ width: `${Math.min(myLoadProgress, 80)}%` }}
                            />

                            <div className="flex flex-col items-center relative z-10">
                              <div className="w-2 h-2 rounded-full bg-amber-500 ring-4 ring-amber-500/20" />
                              <span className="text-[7.5px] text-zinc-500 font-mono mt-1">{activeLoad.pickupLocation.split(',')[0]}</span>
                            </div>

                            <div className="flex flex-col items-center relative z-10">
                              <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border shadow ${
                                myLoadProgress >= 100 ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-amber-500 text-black border-amber-400'
                              }`}>
                                <span className="text-[8px]">🚚</span>
                              </div>
                              <span className="text-[8px] text-white font-mono mt-1 font-bold">
                                {myLoadProgress >= 100 ? 'Delivered' : `${Math.round(myLoadProgress)}%`}
                              </span>
                            </div>

                            <div className="flex flex-col items-center relative z-10">
                              <div className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                              <span className="text-[7.5px] text-zinc-500 font-mono mt-1">{activeLoad.deliveryLocation.split(',')[0]}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] font-mono border-t border-zinc-900/60 pt-2 text-zinc-500">
                            <span>GPS STATUS</span>
                            <span className="text-amber-400 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 animate-pulse" />
                              Active Satellite Lock
                            </span>
                          </div>
                        </div>

                        {/* Interactive Milestone Vertical Stepper Component (Item #2) */}
                        <div className="bg-zinc-950 p-4.5 rounded-xl border border-zinc-900 text-left space-y-4">
                          <span className="text-[10px] font-mono text-zinc-550 uppercase tracking-widest block font-bold pl-0.5">Consignment Progression</span>
                          
                          <div className="relative pl-7 space-y-6">
                            {/* Connector line background */}
                            <div className="absolute left-[9px] top-1.5 bottom-1.5 w-[2px] bg-zinc-900" />
                            
                            {/* Dynamic Highlight Connectors */}
                            {(() => {
                              const levels: Record<string, number> = {
                                'escrow_locked': 1,
                                'collected': 2,
                                'delivered': 3,
                                'confirmed': 4,
                              };
                              const lvl = levels[activeLoad.status] || 1;
                              const h1 = lvl >= 2 ? 'bg-amber-500' : 'bg-zinc-900';
                              const h2 = lvl >= 3 ? 'bg-amber-500' : 'bg-zinc-900';
                              const h3 = lvl >= 4 ? 'bg-emerald-500' : 'bg-zinc-900';
                              return (
                                <>
                                  <div className={`absolute left-[9px] top-4 h-6 w-[2px] transition-all duration-300 ${h1}`} />
                                  <div className={`absolute left-[9px] top-16 h-7 w-[2px] transition-all duration-300 ${h2}`} />
                                  <div className={`absolute left-[9px] top-28 h-8 w-[2px] transition-all duration-300 ${h3}`} />
                                </>
                              );
                            })()}

                            {/* Milestone 1: Accepted */}
                            {(() => {
                              const isCompleted = true; // escrow_locked is the base state
                              return (
                                <div className="relative flex items-start gap-3">
                                  {/* Icon circle indicator */}
                                  <div className={`absolute -left-9 w-5 h-5 rounded-full flex items-center justify-center border text-[10px] transition-all duration-300 z-10 ${
                                    isCompleted 
                                      ? 'bg-amber-500/20 border-amber-505 text-amber-550' 
                                      : 'bg-zinc-950 border-zinc-805 text-zinc-600'
                                  }`}>
                                    <Lock className="w-2.5 h-2.5" />
                                  </div>
                                  <div className="text-xs pl-1">
                                    <h5 className="font-mono font-bold text-slate-200">1. Accepted</h5>
                                    <p className="text-[10px] text-zinc-500 leading-snug mt-0.5">SADC agreement signed, ex-ante escrow pool locked.</p>
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Milestone 2: In Transit */}
                            {(() => {
                              const levels: Record<string, number> = {
                                'escrow_locked': 1,
                                'collected': 2,
                                'delivered': 3,
                                'confirmed': 4,
                              };
                              const isCompleted = (levels[activeLoad.status] || 1) >= 2;
                              return (
                                <div className="relative flex items-start gap-3">
                                  {/* Icon circle indicator */}
                                  <div className={`absolute -left-9 w-5 h-5 rounded-full flex items-center justify-center border text-[10px] transition-all duration-300 z-10 ${
                                    isCompleted 
                                      ? 'bg-amber-500/10 border-amber-505 text-amber-550' 
                                      : 'bg-[#151515] border-zinc-900 text-zinc-700'
                                  }`}>
                                    <Truck className="w-2.5 h-2.5" />
                                  </div>
                                  <div className="text-xs pl-1">
                                    <h5 className={`font-mono font-bold ${isCompleted ? 'text-slate-200' : 'text-zinc-650'}`}>2. In Transit</h5>
                                    <p className="text-[10px] text-zinc-550 leading-snug mt-0.5">Fleet vehicle is loaded; telemetry streams active.</p>
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Milestone 3: Arrived */}
                            {(() => {
                              const levels: Record<string, number> = {
                                'escrow_locked': 1,
                                'collected': 2,
                                'delivered': 3,
                                'confirmed': 4,
                              };
                              const isCompleted = (levels[activeLoad.status] || 1) >= 3;
                              return (
                                <div className="relative flex items-start gap-3">
                                  {/* Icon circle indicator */}
                                  <div className={`absolute -left-9 w-5 h-5 rounded-full flex items-center justify-center border text-[10px] transition-all duration-300 z-10 ${
                                    isCompleted 
                                      ? 'bg-amber-500/10 border-amber-505 text-amber-555' 
                                      : 'bg-[#151515] border-zinc-900 text-zinc-700'
                                  }`}>
                                    <MapPin className="w-2.5 h-2.5" />
                                  </div>
                                  <div className="text-xs pl-1">
                                    <h5 className={`font-mono font-bold ${isCompleted ? 'text-slate-200' : 'text-zinc-650'}`}>3. Arrived</h5>
                                    <p className="text-[10px] text-zinc-550 leading-snug mt-0.5">Arrived at destination; Computer Vision POD cleared.</p>
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Milestone 4: Completed */}
                            {(() => {
                              const isCompleted = activeLoad.status === 'confirmed';
                              return (
                                <div className="relative flex items-start gap-3">
                                  {/* Icon circle indicator */}
                                  <div className={`absolute -left-9 w-5 h-5 rounded-full flex items-center justify-center border text-[10px] transition-all duration-300 z-10 ${
                                    isCompleted 
                                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold' 
                                      : 'bg-[#151515] border-zinc-900 text-zinc-700'
                                  }`}>
                                    <CheckCircle className="w-2.5 h-2.5" />
                                  </div>
                                  <div className="text-xs pl-1">
                                    <h5 className={`font-mono font-bold ${isCompleted ? 'text-emerald-400' : 'text-zinc-650'}`}>4. Completed</h5>
                                    <p className="text-[10px] text-zinc-550 leading-snug mt-0.5">Payout released to wallet; digital docket generated.</p>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>

                        {/* Status workflow controls action trigger */}
                        <div className="space-y-3 pt-1">
                          {activeLoad.status === 'escrow_locked' && (
                            <div className="space-y-2">
                              <p className="text-[11px] text-zinc-400 leading-normal">
                                Shipper payments secured in ex-ante escrow. Transporter can now proceed to the pickup collection yard.
                              </p>
                              {userProfile.role.includes('carrier') ? (
                                <button
                                  type="button"
                                  onClick={() => onUpdateStatus(activeLoad.loadId, 'collected')}
                                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-all outline-none"
                                >
                                  <span>Mark 'Cargo Collected'</span>
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              ) : (
                                <div className="text-center p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl text-xs text-zinc-550 font-mono">
                                  Awaiting driver GPS departure stamp...
                                </div>
                              )}
                            </div>
                          )}

                          {activeLoad.status === 'collected' && (
                            <div className="space-y-2">
                              <p className="text-[11px] text-zinc-400 leading-normal">
                                Transporter actively moving cargo. On delivery arrival, upload Proof of Delivery for computer vision ex-ante clearance.
                              </p>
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
                                  Truck in transit... Awaiting delivery coordinates and photo.
                                </div>
                              )}
                            </div>
                          )}

                          {activeLoad.status === 'delivered' && (
                            <div className="space-y-2">
                              <div className="bg-emerald-500/5 border border-emerald-500/20 px-3.5 py-3 rounded-xl space-y-1.5 mb-1.5">
                                <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5 font-mono">
                                  <CheckCircle2 className="w-4 h-4" /> COMPLIANCE PASSED
                                </span>
                                <span className="text-zinc-450 text-[11px] block leading-normal">
                                  Computer vision checked cargo unloading signatures against dispatch sheets: <strong className="text-emerald-400">Trust Index Green</strong>.
                                </span>
                              </div>

                              {userProfile.role.includes('shipper') ? (
                                <button
                                  type="button"
                                  onClick={() => onUpdateStatus(activeLoad.loadId, 'confirmed')}
                                  className="w-full py-2.5 bg-emerald-550 hover:bg-emerald-600 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm outline-none cursor-pointer duration-200"
                                >
                                  <span>Release Locked Pula Escrow</span>
                                </button>
                              ) : (
                                <div className="text-center p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl text-xs text-zinc-550 font-mono">
                                  Awaiting shipper billing authorization... (Settlement remains guaranteed).
                                </div>
                              )}
                            </div>
                          )}

                          {activeLoad.status === 'confirmed' && (
                            <div className="space-y-4">
                              <div className="bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-3 rounded-xl space-y-1.5 mb-1.5">
                                <span className="text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 font-mono uppercase">
                                  <CheckCircle2 className="w-4 h-4" /> Transaction Settled
                                </span>
                                <span className="text-zinc-400 text-[11px] block leading-normal text-center">
                                  Shipper approved delivery checking parameters. BWP Escrow payment successfully cleared to carrier.
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => downloadPDFReport(activeLoad)}
                                className="w-full py-2.5 bg-slate-950 hover:bg-slate-850 hover:border-amber-500/30 text-slate-200 border border-slate-800 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer duration-200 transition-all outline-none uppercase tracking-wider"
                              >
                                <Download className="w-3.5 h-3.5 text-amber-500" />
                                <span>Download Compliance Invoice PDF</span>
                              </button>
                            </div>
                          )}
                        </div>

                      </div>

                      {/* SMART LEDGER SYSTEM: PROOF OF DELIVERY (PoD) PHOTO GALLERY */}
                      {(activeLoad.status === 'delivered' || activeLoad.status === 'confirmed') && (
                        <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 text-left space-y-3.5">
                          <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
                            <div>
                              <span className="text-[9px] font-mono text-emerald-400 font-bold block uppercase leading-none">Smart Ledger Files</span>
                              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono mt-1">PoD Photo Gallery</h4>
                            </div>
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-md font-mono font-bold animate-pulse">
                              AI-Verified (3 Files)
                            </span>
                          </div>

                          <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                            These images were captured at arrival and instantly certified by centralized DRTS computer-vision models. Click any image to launch high-res visual audit.
                          </p>

                          {/* Image grid */}
                          <div className="grid grid-cols-3 gap-2.5">
                            {[
                              {
                                id: 'sig-docket',
                                url: activeLoad.podPhotoUrl || 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=400',
                                label: 'Signed Delivery Docket',
                                desc: 'Computer signature check',
                                aiMetrics: 'Docket Signature Match Verification Score: 99.8% | OCR Plate Match: PASS | Seal Lock: MATCH'
                              },
                              {
                                id: 'cargo-unload',
                                url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400',
                                label: 'Discharge Cargo Unload',
                                desc: 'Volumetric depth scan',
                                aiMetrics: 'Volumetric Cargo Bulk Integrity Check: 100% | Empty Bed Verified; Zero Residual Cargo Left: PASS'
                              },
                              {
                                id: 'seal-check',
                                url: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=400',
                                label: 'Tamper lock seal check',
                                desc: 'Hardware seal lock index',
                                aiMetrics: 'Physical Bolt Seal Serial [B-991-AXY] matches dispatch record exactly: SEAL VERIFIED INTACT'
                              }
                            ].map((img) => (
                              <button
                                key={img.id}
                                type="button"
                                onClick={() => setZoomedImage({ url: img.url, label: img.label, aiMetrics: img.aiMetrics })}
                                className="group relative bg-[#050505] border border-zinc-850 rounded-xl overflow-hidden aspect-[4/3] focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-zoom-in transition-all hover:border-zinc-750 duration-200 flex flex-col justify-end text-left"
                              >
                                <img
                                  src={img.url}
                                  alt={img.label}
                                  className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-85 duration-300"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-transparent shadow-inner" />
                                
                                <div className="relative p-2 space-y-0.5 z-10">
                                  <span className="block text-[8.5px] font-bold text-white leading-tight truncate group-hover:text-emerald-300 transition-colors">
                                    {img.label}
                                  </span>
                                  <span className="block text-[7.5px] text-emerald-400 font-mono tracking-wide leading-none truncate font-bold">
                                    ✓ AI CLEAR
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* INTEGRATED DRIVER SUPPORT INTER-COM CHANNEL */}
                      <div className="bg-[#121212] border border-zinc-900 rounded-2xl h-[340px] flex flex-col justify-between overflow-hidden">
                        
                        <div className="bg-zinc-950 p-3 border-b border-zinc-90 w flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                          <div className="text-left">
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Consignment Inter-com</h4>
                            <span className="text-[10px] text-zinc-500 block">Ask delays in Setswana or English</span>
                          </div>
                        </div>

                        {/* Interactive support stream messages */}
                        <div className="p-3.5 flex-1 overflow-y-auto space-y-3.5 max-h-[220px]">
                          {messages.map((m, idx) => {
                            const isMe = m.sender === userProfile.fullName;
                            return (
                              <div 
                                key={idx}
                                className={`flex flex-col max-w-[85%] ${
                                  isMe ? 'ml-auto items-end' : 'mr-auto items-start'
                                }`}
                              >
                                <span className="text-[9px] font-mono text-zinc-550 mb-0.5">{m.sender}</span>
                                <div className={`p-2 py-1.5 rounded-xl text-xs text-left leading-relaxed ${
                                  isMe 
                                    ? 'bg-amber-500 text-[#0c0c0c] font-bold rounded-tr-none'
                                    : 'bg-zinc-950 text-zinc-200 border border-zinc-850 rounded-tl-none'
                                }`}>
                                  {m.text}
                                </div>
                                <span className="text-[8px] font-mono text-zinc-650 mt-0.5">{m.time}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Interactive message composer */}
                        <form onSubmit={handleSendMessage} className="p-2 border-t border-zinc-900 flex gap-2 bg-zinc-950/60">
                          <input
                            type="text"
                            value={newMsg}
                            onChange={e => setNewMsg(e.target.value)}
                            placeholder="Type 'Dumela' or ask route status..."
                            className="w-full bg-zinc-950 text-xs text-white border border-zinc-850 rounded-xl px-3.5 py-2 outline-none focus:border-amber-500"
                          />
                          <button 
                            type="submit"
                            className="bg-amber-500 hover:bg-amber-400 text-[#0c0c0c] p-2.5 rounded-xl transition-all cursor-pointer outline-none"
                          >
                            <Send className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                        </form>
                      </div>

                    </div>
                  ) : (
                    <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-8 text-center text-zinc-500 text-xs">
                      Focus on a consignment listing above to launch interactive tracking features.
                    </div>
                  )}

                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* PHOTO GALLERY LIGHT-BOX ZOOM INSPECTOR OVERLAY */}
      {zoomedImage && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-[#121212] border border-zinc-850 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl p-5 space-y-4 relative text-left">
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-black/60 text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-750 cursor-pointer outline-none transition-all duration-150"
              type="button"
              title="Close audit modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#0abab5] font-bold tracking-wider block uppercase">AI-Verified Document Lens</span>
              <h4 className="text-sm font-bold text-white pr-8 font-mono">{zoomedImage.label}</h4>
            </div>

            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-zinc-950 border border-zinc-900 shadow-inner">
              <img 
                src={zoomedImage.url} 
                alt={zoomedImage.label} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="bg-emerald-500/5 border border-emerald-500/25 p-3 rounded-2xl space-y-1">
              <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase block tracking-wider">
                COMPUTER VISION TELEMETRY INDICES
              </span>
              <p className="text-[10px] text-zinc-300 font-mono leading-relaxed font-semibold">
                {zoomedImage.aiMetrics}
              </p>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-bold rounded-xl text-xs flex items-center justify-center cursor-pointer transition-all border border-zinc-800"
              >
                Dismiss Lens
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
