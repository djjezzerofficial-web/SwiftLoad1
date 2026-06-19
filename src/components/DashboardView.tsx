import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/apiService';
import { TransportTask } from '../types';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Clock, 
  MapPin, 
  Box, 
  ChevronRight,
  Plus,
  Fuel,
  Gauge,
  Compass,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Area 
} from 'recharts';

const PREDEFINED_HUBS = [
  { id: 'hub-gabs', name: 'Gaborone Control Gate', lat: -24.6580, lng: 25.9120, radius: 0.0006 },
  { id: 'hub-palapye', name: 'Palapye Hub Zone', lat: -22.4124, lng: 26.9812, radius: 0.0006 }
];

export default function DashboardView() {
  const [tasks, setTasks] = useState<TransportTask[]>([]);
  const [loading, setLoading] = useState(true);

  // Track geofence crossed state to prevent multiple triggers
  const geofenceStatesRef = useRef<{ [taskId: string]: { [hubId: string]: boolean } }>({
    'TX-902': { 'hub-gabs': true, 'hub-palapye': false },
    'TX-344': { 'hub-gabs': false, 'hub-palapye': true }
  });

  // Simulated GPS Telemetry data that increments slowly over time
  const [gpsData, setGpsData] = useState<{
    [id: string]: { percent: number; etaHours: number; lat: number; lng: number; speed: number }
  }>({
    'TX-902': { percent: 58.4, etaHours: 3.4, lat: -24.6581, lng: 25.9120, speed: 85 },
    'TX-344': { percent: 12.0, etaHours: 8.2, lat: -22.4124, lng: 26.9812, speed: 78 }
  });

  useEffect(() => {
    loadTasks();
  }, []);

  // Monitor gpsData for geofencing triggers safely inside a useEffect
  useEffect(() => {
    Object.keys(gpsData).forEach(id => {
      const item = gpsData[id];
      const currentLat = item.lat;
      const currentLng = item.lng;

      PREDEFINED_HUBS.forEach(hub => {
        const distance = Math.sqrt((currentLat - hub.lat)**2 + (currentLng - hub.lng)**2);
        const isInside = distance <= hub.radius;
        const wasInside = !geofenceStatesRef.current[id] ? false : !!geofenceStatesRef.current[id][hub.id];

        if (isInside && !wasInside) {
          if (!geofenceStatesRef.current[id]) geofenceStatesRef.current[id] = {};
          geofenceStatesRef.current[id][hub.id] = true;

          // Fire event entered
          const event = new CustomEvent('app-toast', {
            detail: {
              message: `Geofence Entrance Detected`,
              type: 'warning',
              description: `Consignment ${id} enters ${hub.name} corridor checkpoint zone.`
            }
          });
          window.dispatchEvent(event);
        } else if (!isInside && wasInside) {
          if (!geofenceStatesRef.current[id]) geofenceStatesRef.current[id] = {};
          geofenceStatesRef.current[id][hub.id] = false;

          // Fire event exited
          const event = new CustomEvent('app-toast', {
            detail: {
              message: `Geofence Clearance Verified`,
              type: 'success',
              description: `Consignment ${id} cleared ${hub.name} geofenced boundaries.`
            }
          });
          window.dispatchEvent(event);
        }
      });
    });
  }, [gpsData]);

  useEffect(() => {
    const interval = setInterval(() => {
      setGpsData(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(id => {
          const item = next[id];
          if (item.percent < 100) {
            const deltaPercent = Math.random() * 0.15 + 0.05;
            const newPercent = Math.min(100, item.percent + deltaPercent);
            const speedDelta = Math.floor(Math.random() * 5) - 2;
            const newSpeed = Math.max(65, Math.min(95, item.speed + speedDelta));
            const latDelta = (Math.random() * 0.0003) - 0.00015;
            const lngDelta = (Math.random() * 0.0003) - 0.00015;
            const newEta = Math.max(0.1, item.etaHours - (deltaPercent / 100) * 10);

            const nextLat = Number((item.lat + latDelta).toFixed(4));
            const nextLng = Number((item.lng + lngDelta).toFixed(4));

            next[id] = {
              percent: Number(newPercent.toFixed(2)),
              etaHours: Number(newEta.toFixed(1)),
              lat: nextLat,
              lng: nextLng,
              speed: newSpeed
            };
          }
        });
        return next;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const loadTasks = async () => {
    const data = await apiService.getTasks();
    setTasks(data);
    setLoading(false);
  };

  const getStatusColor = (status: TransportTask['status']) => {
    switch (status) {
      case 'TRANSIT': return 'text-[#276EF1] bg-[#276EF1]/10';
      case 'REQUEST': return 'text-[#FFC043] bg-[#FFC043]/10';
      case 'COMPLETED': return 'text-[#47B275] bg-[#47B275]/10';
      default: return 'text-zinc-500 bg-zinc-900';
    }
  };

  if (loading) return <div className="p-10 text-center text-zinc-500 font-mono animate-pulse">Syncing consignment board...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome & Stats Row */}
      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 p-8 rounded-[2.5rem] shadow-xl">
          <h2 className="text-3xl font-black text-white tracking-tight leading-tight">
            Consignment Board <br/> 
            <span className="text-[#FFC043]">Live Oversight</span>
          </h2>
          <p className="text-zinc-500 mt-3 max-w-md">Real-time telemetry and state management for active SADC transit nodes.</p>
          
          <div className="flex flex-wrap gap-4 mt-8">
            <button className="bg-[#276EF1] text-white px-6 py-3 rounded-2xl text-sm font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-[#276EF1]/20 hover:bg-[#276EF1]/90 transition cursor-pointer">
              <Plus className="w-4 h-4" />
              New Freight Post
            </button>
            <button className="bg-white/5 border border-white/10 text-white px-6 py-3 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-white/10 transition cursor-pointer">
              Export Manifests
            </button>
          </div>
        </div>

        <div className="xl:w-72 grid grid-cols-2 xl:grid-cols-1 gap-4">
          <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-[2rem] flex flex-col justify-between">
            <TrendingUp className="w-6 h-6 text-[#47B275] mb-4" />
            <div>
              <span className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.2em] block mb-1">Success Rate</span>
              <span className="text-2xl font-black text-white font-mono">99.2%</span>
            </div>
          </div>
          <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-[2rem] flex flex-col justify-between">
            <Clock className="w-6 h-6 text-[#FFC043] mb-4" />
            <div>
              <span className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.2em] block mb-1">Active MT</span>
              <span className="text-2xl font-black text-white font-mono">1,450.8</span>
            </div>
          </div>
        </div>
      </div>

      {/* SADC Corridor Efficiency & Route Deviation Auditor Widget */}
      <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] overflow-hidden p-8 shadow-2xl flex flex-col lg:flex-row gap-8 text-left">
        
        {/* Left Side: Recharts planned speed profile vs actual speed profile */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-left">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#276EF1] flex items-center gap-2">
                <Gauge size={14} />
                SADC Corridor Velocity Audit Profile
              </h3>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-1 font-semibold">Optimum path profile vs Actual tracking telemetry</p>
            </div>
            <div className="flex items-center gap-4 text-[9px] font-mono uppercase font-bold tracking-wider">
              <span className="flex items-center gap-1.5"><span className="w-2 h-0.5 bg-zinc-650 inline-block border-t border-dashed" /> Target 80km/h</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#276EF1] inline-block" /> Actual GPS Path</span>
            </div>
          </div>

          <div className="h-56 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={[
                { distance: '0 km', plannedSpeed: 80, actualSpeed: 80, deviation: 0 },
                { distance: '150 km', plannedSpeed: 80, actualSpeed: 78, deviation: 2 },
                { distance: '300 km', plannedSpeed: 80, actualSpeed: 45, deviation: 35 },
                { distance: '450 km', plannedSpeed: 85, actualSpeed: 82, deviation: 3 },
                { distance: '600 km', plannedSpeed: 85, actualSpeed: 92, deviation: -7 },
                { distance: '750 km', plannedSpeed: 80, actualSpeed: 80, deviation: 0 },
                { distance: '900 km', plannedSpeed: 80, actualSpeed: 10, deviation: 70 },
                { distance: '1050 km', plannedSpeed: 80, actualSpeed: 80, deviation: 0 }
              ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#111" />
                <XAxis dataKey="distance" stroke="#333" fontSize={9} fontFamily="JetBrains Mono" />
                <YAxis stroke="#333" fontSize={9} fontFamily="JetBrains Mono" unit="km" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-black border border-zinc-850 p-3 rounded-xl font-mono text-[10px] space-y-1 shadow-2xl text-left">
                          <p className="font-bold text-white uppercase mb-1">{payload[0].payload.distance} checkpoint</p>
                          <p className="text-zinc-500">Planned Velocity: <span className="text-white font-bold">{payload[0].payload.plannedSpeed} km/h</span></p>
                          <p className="text-[#276EF1]">Actual GPS Velocity: <span className="text-[#276EF1] font-bold">{payload[1]?.value || payload[0]?.value} km/h</span></p>
                          <p className="text-[#FFC043]">Corridor Deviation: <span className="text-[#FFC043] font-bold">{payload[0].payload.deviation} min delay</span></p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="actualSpeed" fill="url(#colorActual)" stroke="#276EF1" strokeWidth={2.5} />
                <Line type="monotone" dataKey="plannedSpeed" stroke="#52525b" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#276EF1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#276EF1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side: Fuel & Deviation computations + Geofencing HUD */}
        <div className="lg:w-96 flex flex-col justify-between gap-6">
          <div className="text-left border-b border-zinc-900 pb-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-[#FFC043] flex items-center gap-1.5 mb-1">
              <Fuel size={14} />
              Corridor Audit Computations
            </h4>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">Dynamic fuel usage & transit deviations</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 text-left">
              <span className="text-[9px] text-zinc-650 font-black uppercase tracking-widest block mb-1">Fuel Burn Factor</span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black text-rose-500 font-mono">+11.4%</span>
                <span className="text-[9px] text-zinc-600 font-mono uppercase">Penalty</span>
              </div>
              <p className="text-[9px] text-zinc-500 mt-1 leading-tight font-sans">Excess consumption due to idle gate queues.</p>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 text-left">
              <span className="text-[9px] text-zinc-650 font-black uppercase tracking-widest block mb-1">Transit Time Gap</span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black text-[#FFC043] font-mono">+1.8 hrs</span>
                <span className="text-[9px] text-zinc-600 font-mono uppercase">Delay</span>
              </div>
              <p className="text-[9px] text-zinc-500 mt-1 leading-tight font-sans">Congestion queue at Gabs-Control-Gate.</p>
            </div>
          </div>

          {/* Quick Hub Geofencing Status Monitor */}
          <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 text-left space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-900/50">
              <span className="text-[9px] text-white font-black uppercase tracking-wide flex items-center gap-1.5">
                <Compass size={11} className="text-[#276EF1]" />
                Geofence Corridor Monitors
              </span>
              <span className="text-[8px] font-mono text-emerald-500 font-black tracking-widest">LIVE SADC TRACE</span>
            </div>

            <div className="space-y-2 font-mono text-[10px]">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Gaborone Control Gate:</span>
                <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  TX-902 Inside
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Palapye Corridor Hub:</span>
                <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-[#276EF1]/10 text-[#276EF1] border border-[#276EF1]/20 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#276EF1] animate-pulse" />
                  TX-344 Inside
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Visual Progress Tracker of Active Loads & Milestones */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4 text-left">
          <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#276EF1]" />
            Active Corridor Transit Milestones
          </h3>
          <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 uppercase tracking-widest">
            Telemetry Feed Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tasks.filter(t => t.status === 'TRANSIT' || gpsData[t.id]).map(task => {
            const telemetry = gpsData[task.id] || { percent: 0, etaHours: 0, lat: 0, lng: 0, speed: 0 };
            
            // Define segment milestones
            const milestones = [
              { name: 'Loading', requiredPct: 0, desc: 'Sua Pan Yard' },
              { name: 'Corridor', requiredPct: 35, desc: 'Palapye Junction' },
              { name: 'Customs', requiredPct: 70, desc: 'Border Control' },
              { name: 'Discharge', requiredPct: 100, desc: task.destination.split(' ')[0] || 'Terminal' }
            ];

            return (
              <div 
                key={`milestones-${task.id}`} 
                className="bg-[#070707] border border-zinc-900 rounded-[2rem] p-6 text-left relative overflow-hidden flex flex-col justify-between hover:border-zinc-800 transition duration-300"
              >
                {/* Subtle light pulse background */}
                <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping m-6" />

                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-[9px] font-mono font-black text-[#276EF1] uppercase tracking-widest bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full">
                        {task.id}
                      </span>
                      <h4 className="text-sm font-black text-white uppercase tracking-tight mt-2">{task.cargo}</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-zinc-600 font-mono font-bold uppercase tracking-wider">Estimated Time of Arrival</p>
                      <p className="text-sm font-mono font-bold text-[#FFC043]">{telemetry.etaHours} hrs ({Math.round(telemetry.percent)}% done)</p>
                    </div>
                  </div>

                  {/* Visual Timeline Track */}
                  <div className="relative py-6 mx-2">
                    {/* Background Progress Track */}
                    <div className="h-1 bg-zinc-900 rounded-full w-full relative">
                      {/* Active Color Filler */}
                      <div 
                        className="h-full bg-gradient-to-r from-[#276EF1] via-[#FFC043] to-[#47B275] rounded-full transition-all duration-1000" 
                        style={{ width: `${telemetry.percent}%` }}
                      />
                    </div>

                    {/* Sliding Vehicle Marker Indicator */}
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 -mt-0.5 w-6 h-6 bg-[#070707] border border-zinc-700/80 rounded-full shadow-lg flex items-center justify-center transition-all duration-1000 ease-out z-10"
                      style={{ left: `calc(${telemetry.percent}% - 12px)` }}
                    >
                      <span className="text-xs">🚛</span>
                    </div>

                    {/* Milestones Node Bubbles */}
                    <div className="absolute inset-0 flex justify-between items-center pointer-events-none mt-1">
                      {milestones.map((m, idx) => {
                        const isReached = telemetry.percent >= m.requiredPct;
                        return (
                          <div key={idx} className="flex flex-col items-center">
                            <div className={`w-3 h-3 rounded-full border-2 transition-all duration-500 ${
                              isReached 
                                ? 'bg-[#070707] border-[#47B275]' 
                                : 'bg-zinc-950 border-zinc-900'
                            }`} />
                            <span className={`text-[8px] font-bold uppercase tracking-wider mt-1.5 ${
                              isReached ? 'text-zinc-300' : 'text-zinc-700'
                            }`}>
                              {m.name}
                            </span>
                            <span className="text-[7px] text-zinc-600 font-mono font-semibold">
                              {m.desc}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-3 rounded-2xl border border-zinc-900/60 text-[9px] font-mono mt-4 text-zinc-500">
                  <div>
                    <span className="text-zinc-700 uppercase font-black">Speed Feed:</span>
                    <p className="text-white font-bold">{telemetry.speed} km/h</p>
                  </div>
                  <div>
                    <span className="text-zinc-700 uppercase font-black">Co-ordinates:</span>
                    <p className="text-white font-bold">{telemetry.lat}°S, {telemetry.lng}°E</p>
                  </div>
                  <div>
                    <span className="text-zinc-700 uppercase font-black">Gateway:</span>
                    <p className="text-emerald-500 font-bold uppercase tracking-tighter">Approved</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Tasks Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
            <Box className="w-4 h-4 text-zinc-600" />
            Live Freight Stream
          </h3>
          <span className="text-[10px] font-mono text-zinc-700 bg-zinc-950 px-3 py-1 rounded-full border border-zinc-900">
            Node Refresh: 4s
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {tasks.map((task) => (
            <motion.div 
              key={task.id}
              whileHover={{ x: 4, borderColor: '#333' }}
              className="bg-[#070707] border border-zinc-900 p-6 rounded-[2rem] flex flex-col justify-between gap-4 hover:shadow-2xl transition-all duration-300 group cursor-pointer"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-lg ${getStatusColor(task.status)} group-hover:scale-110 transition-transform`}>
                    {task.status === 'TRANSIT' ? '🚛' : task.status === 'COMPLETED' ? '✓' : '📦'}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-[10px] font-mono text-zinc-700 font-black uppercase tracking-widest bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900">{task.id}</span>
                      <h4 className="text-base font-bold text-white group-hover:text-[#276EF1] transition-colors">{task.cargo}</h4>
                    </div>
                    <div className="flex flex-wrap items-center gap-y-2 gap-x-6">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="text-xs font-sans">{task.origin}</span>
                        <ChevronRight className="w-3 h-3 mx-1" />
                        <span className="text-xs font-sans text-zinc-300 font-bold">{task.destination}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-700 uppercase font-black tracking-widest">Weight:</span>
                        <span className="text-xs font-black text-zinc-400 font-mono">{task.weight}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 lg:justify-end">
                  <div className="text-left lg:text-right">
                    <p className="text-[9px] text-zinc-700 uppercase font-bold tracking-[0.2em] mb-1">State Log</p>
                    <p className="text-xs font-mono text-zinc-400">{task.timestamp}</p>
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.14em] border border-zinc-900 ${getStatusColor(task.status)}`}>
                    {task.status}
                  </div>
                  <button className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-600 group-hover:text-white transition-colors duration-300">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Dynamic Progress Bar based on Simulated GPS Data */}
              {task.status === 'TRANSIT' && gpsData[task.id] && (
                <div className="pt-4 border-t border-zinc-900/60 w-full animate-in fade-in duration-300 text-left">
                  <div className="flex flex-wrap justify-between items-center text-[10px] font-mono text-zinc-500 gap-2 mb-2">
                    <span className="flex items-center gap-1.5 font-bold text-emerald-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      LIVE TELEMETRY ACTIVE
                    </span>
                    <span>SPEED: <span className="text-white font-bold">{gpsData[task.id].speed} km/h</span></span>
                    <span>COORDS: <span className="text-[#276EF1] font-bold">{gpsData[task.id].lat}°S, {gpsData[task.id].lng}°E</span></span>
                    <span className="text-[#FFC043] font-bold">ETA: {gpsData[task.id].etaHours} HRS ({gpsData[task.id].percent}% COMPLETED)</span>
                  </div>
                  <div className="relative">
                    <div className="bg-zinc-950 h-2 w-full rounded-full border border-zinc-900 overflow-hidden relative">
                      <div 
                        className="h-full bg-gradient-to-r from-[#276EF1] via-[#FFC043] to-[#47B275] rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${gpsData[task.id].percent}%` }} 
                      />
                    </div>
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-[#276EF1] rounded-full border-2 border-black flex items-center justify-center shadow-lg shadow-[#276EF1]/50 transition-all duration-1000 ease-out"
                      style={{ left: `calc(${gpsData[task.id].percent}% - 8px)` }}
                    >
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
