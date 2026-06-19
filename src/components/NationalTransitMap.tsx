import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { 
  AlertCircle, 
  MapPin, 
  Settings, 
  HelpCircle, 
  Sparkles, 
  Eye, 
  Radio, 
  Flame, 
  Gauge, 
  RefreshCw 
} from 'lucide-react';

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

interface NationalTransitMapProps {
  trucks: SimulatedTruck[];
  selectedTruckId: string | null;
  onSelectTruck: (truckId: string | null) => void;
  heatmapIntensity: number;
  showHeatmap: boolean;
  showRoutes: boolean;
}

// Botswana Coordinate Bounds scaling (calculated natively to fit neatly inside 600x520 aspect ratio)
const mapWidth = 600;
const mapHeight = 520;

const getX = (lon: number) => {
  return ((lon - 19.5) / 10.2) * mapWidth;
};

const getY = (lat: number) => {
  return ((-lat - 17.0) / 10.2) * mapHeight;
};

// Precise SADC transit highways through Botswana
const HIGHWAYS = [
  {
    name: 'A1 Highway (Trans-SADC North-South Expressway)',
    id: 'A1',
    color: '#0abab5',
    points: [
      { name: 'Ramatlabama Border', lon: 25.64, lat: -25.64 },
      { name: 'Lobatse Hub', lon: 25.67, lat: -25.22 },
      { name: 'Gaborone HQ', lon: 25.91, lat: -24.65 },
      { name: 'Mahalapye Crossing', lon: 26.83, lat: -23.10 },
      { name: 'Palapye Intersection', lon: 27.13, lat: -22.55 },
      { name: 'Francistown Port', lon: 27.51, lat: -21.17 },
      { name: 'Ramokgwebana Border', lon: 27.75, lat: -20.58 }
    ]
  },
  {
    name: 'A2 Corridor (Trans-Kalahari Highway)',
    id: 'A2',
    color: '#f59e0b',
    points: [
      { name: 'Gaborone HQ', lon: 25.91, lat: -24.65 },
      { name: 'Jwaneng Mine Yard', lon: 24.73, lat: -24.60 },
      { name: 'Kang Centerpoint', lon: 22.79, lat: -23.67 },
      { name: 'Ghanzi Interlink', lon: 21.64, lat: -21.70 },
      { name: 'Mamuno Border Crossing', lon: 20.00, lat: -22.28 }
    ]
  },
  {
    name: 'A3 Corridor (Okavango Express-link)',
    id: 'A3',
    color: '#10b981',
    points: [
      { name: 'Francistown Port', lon: 27.51, lat: -21.17 },
      { name: 'Nata Hub', lon: 26.18, lat: -20.21 },
      { name: 'Maun Delta Gateway', lon: 23.42, lat: -19.98 },
      { name: 'Sehithwa Crossing', lon: 22.70, lat: -20.47 },
      { name: 'Ghanzi Interlink', lon: 21.64, lat: -21.70 }
    ]
  },
  {
    name: 'A33 Corridor (Zambesi Gateway Link)',
    id: 'A33',
    color: '#8b5cf6',
    points: [
      { name: 'Nata Hub', lon: 26.18, lat: -20.21 },
      { name: 'Pandamatenga Plains', lon: 25.63, lat: -18.53 },
      { name: 'Kasane Depot', lon: 25.15, lat: -17.80 },
      { name: 'Kazungula Tri-Bridge', lon: 25.26, lat: -17.79 }
    ]
  }
];

// Botswana Outer Border contour coordinates (accurate polygon vertices)
const BOTSWANA_BORDER_POINTS = [
  { lon: 20.00, lat: -22.28 }, // Mamuno
  { lon: 20.00, lat: -18.00 }, // NW Border Edge
  { lon: 21.00, lat: -18.00 }, // Caprivi Strip entry
  { lon: 25.00, lat: -17.80 }, // Caprivi line
  { lon: 25.26, lat: -17.79 }, // Kazungula corner
  { lon: 25.63, lat: -18.53 }, // Pandamatenga
  { lon: 27.84, lat: -21.43 }, // Ramokgwebana point
  { lon: 29.35, lat: -22.25 }, // Tuli corner
  { lon: 29.00, lat: -22.40 }, // Pont Drift
  { lon: 26.85, lat: -24.20 }, // Olifants Drift
  { lon: 26.20, lat: -24.62 }, // Gaborone East
  { lon: 25.64, lat: -25.64 }, // Lobatse/Ramatlabama
  { lon: 22.50, lat: -26.90 }, // Bokspits alignment
  { lon: 20.00, lat: -26.90 }, // Bokspits extreme corner
  { lon: 20.00, lat: -22.28 }  // back to Mamuno
];

// Major hub cities
const HUB_CITIES = [
  { name: 'Gaborone', lon: 25.91, lat: -24.65, pop: 'National HQ' },
  { name: 'Francistown', lon: 27.51, lat: -21.17, pop: 'North Port' },
  { name: 'Maun', lon: 23.42, lat: -19.98, pop: 'North-West Gateway' },
  { name: 'Kasane', lon: 25.15, lat: -17.80, pop: 'Chobe Junction' },
  { name: 'Kang', lon: 22.79, lat: -23.67, pop: 'Kalahari Hub' },
  { name: 'Ghanzi', lon: 21.64, lat: -21.70, pop: 'Livestock Center' },
  { name: 'Nata', lon: 26.18, lat: -20.21, pop: 'Central Pan Crossing' },
  { name: 'Kazungula', lon: 25.26, lat: -17.79, pop: 'Tripartite Bridge' }
];

// Static Heatmap Centroids representing core bottleneck junctions
const HEAT_CENTROIDS = [
  { name: 'Gaborone Tlokweng Toll Gate', lon: 25.96, lat: -24.67, weight: 0.95, details: 'Heavy regional distribution bottleneck' },
  { name: 'Kazungula Bridge Terminal', lon: 25.26, lat: -17.79, weight: 0.88, details: 'Tripartite border queue clearance' },
  { name: 'Francistown Blue Jacket Port', lon: 27.51, lat: -21.17, weight: 0.78, details: 'Axle scale diagnostics & custom checks' },
  { name: 'Palapye / A1 Junction', lon: 27.13, lat: -22.55, weight: 0.65, details: 'Mahalapye-Palapye route construction delays' },
  { name: 'Mamuno Border Crossing Post', lon: 20.00, lat: -22.28, weight: 0.52, details: 'Trans-Kalahari corridor customs transit' },
  { name: 'Nata Hub intersection', lon: 26.18, lat: -20.21, weight: 0.45, details: 'Salt pan dust storm precaution area' }
];

export default function NationalTransitMap({
  trucks,
  selectedTruckId,
  onSelectTruck,
  heatmapIntensity,
  showHeatmap,
  showRoutes
}: NationalTransitMapProps) {
  const d3ContainerRef = useRef<SVGSVGElement | null>(null);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [hoveredTruck, setHoveredTruck] = useState<SimulatedTruck | null>(null);

  useEffect(() => {
    if (!d3ContainerRef.current) return;

    // Clear previous D3 renders inside svg
    const svg = d3.select(d3ContainerRef.current);
    svg.selectAll('.d3-dynamic-group').remove();

    const d3Group = svg.append('g').attr('class', 'd3-dynamic-group');

    // Define line generator for highways
    const lineGenerator = d3.line<{ lon: number; lat: number }>()
      .x(d => getX(d.lon))
      .y(d => getY(d.lat))
      .curve(d3.curveCardinal.tension(0.15));

    // 1. Draw Highways (Dynamic Flowing Dash Line in background if turned on)
    if (showRoutes) {
      HIGHWAYS.forEach(highway => {
        // Neon Glow Path Backing
        d3Group.append('path')
          .datum(highway.points)
          .attr('d', lineGenerator)
          .attr('fill', 'none')
          .attr('stroke', highway.color)
          .attr('stroke-width', 2.5)
          .attr('stroke-opacity', 0.15)
          .attr('class', 'highway-trace-glow');

        // Dynamic flowing dash path
        d3Group.append('path')
          .datum(highway.points)
          .attr('d', lineGenerator)
          .attr('fill', 'none')
          .attr('stroke', highway.color)
          .attr('stroke-width', 1.5)
          .attr('stroke-opacity', 0.65)
          .attr('stroke-dasharray', '8, 8')
          .attr('class', 'highway-flow-line')
          .style('animation', 'dash-scroll 24s linear infinite');
      });
    }

    // 2. Draw Heat Map circles (Data bound)
    if (showHeatmap) {
      const heatCentroidGroup = d3Group.selectAll('.heat-centroid')
        .data(HEAT_CENTROIDS)
        .enter()
        .append('g')
        .attr('class', 'heat-centroid');

      // Outer ambient glowing circles with radial gradient fill
      heatCentroidGroup.append('circle')
        .attr('cx', d => getX(d.lon))
        .attr('cy', d => getY(d.lat))
        .attr('r', d => d.weight * 70 * heatmapIntensity)
        .attr('fill', d => d.weight > 0.8 ? 'url(#hotspot-grad-heavy)' : 'url(#hotspot-grad-medium)')
        .attr('opacity', d => d.weight * 0.7 * heatmapIntensity)
        .attr('class', 'heat-gradient-circle');

      // Small central heat-center markers
      heatCentroidGroup.append('circle')
        .attr('cx', d => getX(d.lon))
        .attr('cy', d => getY(d.lat))
        .attr('r', 4)
        .attr('fill', d => d.weight > 0.8 ? '#ef4444' : '#f59e0b')
        .attr('opacity', 0.6)
        .attr('stroke', '#000')
        .attr('stroke-width', 1);
    }

    // Create beaming indicator lines from selected truck, if present
    if (selectedTruckId) {
      const activeTruck = trucks.find(t => t.id === selectedTruckId);
      if (activeTruck) {
        const targetX = getX(activeTruck.currentGeo.lon);
        const targetY = getY(activeTruck.currentGeo.lat);

        // Drawing a target indicator pulse box or dynamic guide vector line to the truck
        d3Group.append('circle')
          .attr('cx', targetX)
          .attr('cy', targetY)
          .attr('r', 16)
          .attr('fill', 'none')
          .attr('stroke', '#0abab5')
          .attr('stroke-width', 1.5)
          .attr('stroke-opacity', 0.8)
          .style('animation', 'ping-animate 1.8s cubic-bezier(0, 0, 0.2, 1) infinite');
      }
    }

  }, [trucks, selectedTruckId, heatmapIntensity, showHeatmap, showRoutes]);

  // Handle building polygon points string
  const borderPointsString = BOTSWANA_BORDER_POINTS
    .map(p => `${getX(p.lon)},${getY(p.lat)}`)
    .join(' ');

  return (
    <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between text-left h-full group">
      
      {/* Background SVG Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:20px_20px] opacity-15 pointer-events-none" />

      {/* Floating Interactive Widget Header */}
      <div className="flex items-center justify-between border-b border-zinc-850 pb-3.5 mb-4 relative z-10">
        <div className="space-y-1">
          <span className="text-[10px] text-[#0abab5] font-mono tracking-widest block font-bold uppercase flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#0abab5] animate-pulse" />
            LIVE SADC ROUTE METRICS
          </span>
          <h3 className="text-sm font-bold text-white font-serif uppercase tracking-tight">
            Botswana Transit Heatmap
          </h3>
        </div>

        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-zinc-950 border border-zinc-855 rounded-lg text-[9px] font-mono text-zinc-400">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Real-time Interoperability (D3)</span>
        </div>
      </div>

      {/* RENDER CANVAS CONTAINER */}
      <div className="relative w-full aspect-[600/520] bg-black/40 border border-zinc-850/60 rounded-2xl overflow-hidden self-center select-none shadow-inner">
        
        {/* Absolute SVG for drawing background and overlays */}
        <svg
          ref={d3ContainerRef}
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
          className="w-full h-full relative z-10"
        >
          {/* Defined Radial Gradients for Heat Map Centroids */}
          <defs>
            <radialGradient id="hotspot-grad-heavy" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
              <stop offset="25%" stopColor="#ef4444" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#f97316" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </radialGradient>
            <radialGradient id="hotspot-grad-medium" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.65" />
              <stop offset="35%" stopColor="#f59e0b" stopOpacity="0.30" />
              <stop offset="75%" stopColor="#eab308" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#eab308" stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* SVG CSS Keyframes styles */}
          <style>{`
            @keyframes dash-scroll {
              to {
                stroke-dashoffset: -400px;
              }
            }
            @keyframes ping-animate {
              0% {
                r: 6px;
                opacity: 1;
              }
              100% {
                r: 22px;
                opacity: 0;
              }
            }
          `}</style>

          {/* BASE MAP: Botswana Outline Boundary Polygon */}
          <polygon
            points={borderPointsString}
            className="fill-zinc-950/60 stroke-zinc-800"
            strokeWidth={1.5}
            strokeDasharray="4, 4"
            style={{
              filter: 'drop-shadow(0px 0px 10px rgba(10, 186, 181, 0.04))'
            }}
          />

          {/* D3 dynamic group renders inside here via useEffect */}
        </svg>

        {/* HTML ABSOLUTE LAYER FOR STYLIZED CITIES */}
        <div className="absolute inset-0 pointer-events-none z-20">
          {HUB_CITIES.map(city => {
            const x = (getX(city.lon) / mapWidth) * 100;
            const y = (getY(city.lat) / mapHeight) * 100;
            const isHovered = hoveredCity === city.name;

            return (
              <div
                key={city.name}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="absolute -translate-x-[50%] -translate-y-[50%] pointer-events-auto cursor-help"
                onMouseEnter={() => setHoveredCity(city.name)}
                onMouseLeave={() => setHoveredCity(null)}
              >
                <div className={`w-2.5 h-2.5 rounded-full border-2 border-black transition-all ${
                  isHovered ? 'bg-[#0abab5] scale-125' : 'bg-zinc-500'
                }`} />

                {/* City name text label */}
                <span className={`absolute left-4.5 top-0 -translate-y-[50%] text-[9px] font-mono whitespace-nowrap px-1 rounded transition-colors ${
                  isHovered ? 'text-[#0abab5] bg-black/90 font-bold' : 'text-zinc-400 bg-black/40'
                }`}>
                  {city.name}
                </span>

                {/* Detailed Hub Popover on hover */}
                {isHovered && (
                  <div className="absolute bottom-5 left-0 translate-x-[10%] bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl space-y-1 text-left w-48 shadow-xl z-50 pointer-events-none">
                    <span className="text-[9px] font-semibold text-zinc-400 block uppercase font-mono">Botswana Hub Terminal</span>
                    <strong className="text-xs text-white block">{city.name}</strong>
                    <div className="flex items-center gap-1.5 text-[10px] text-[#0abab5] font-mono leading-tight">
                      <MapPin className="w-3 h-3" />
                      <span>{city.pop}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* HTML ABSOLUTE LAYER FOR FLEET ACTIVE TRUCKS */}
        <div className="absolute inset-0 pointer-events-none z-35">
          {trucks.map(truck => {
            const x = (getX(truck.currentGeo.lon) / mapWidth) * 100;
            const y = (getY(truck.currentGeo.lat) / mapHeight) * 100;
            const isSelected = truck.id === selectedTruckId;
            const isHovered = hoveredTruck?.id === truck.id;

            return (
              <div
                key={truck.id}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="absolute -translate-x-[50%] -translate-y-[50%] pointer-events-auto"
              >
                {/* Visual pulse glow for selected truck */}
                {isSelected && (
                  <div className="absolute inset-0 w-8 h-8 -translate-x-2 -translate-y-2 rounded-full border border-amber-500 animate-ping opacity-30" />
                )}

                <button
                  type="button"
                  onClick={() => onSelectTruck(isSelected ? null : truck.id)}
                  onMouseEnter={() => setHoveredTruck(truck)}
                  onMouseLeave={() => setHoveredTruck(null)}
                  className={`w-4 h-4 rounded-full flex items-center justify-center cursor-pointer transition-all border outline-none ${
                    isSelected 
                      ? 'bg-amber-500 text-black border-amber-400 scale-125 font-black ring-4 ring-amber-500/10' 
                      : isHovered
                      ? 'bg-[#0abab5] text-black border-white scale-110 shadow-lg'
                      : 'bg-zinc-900 text-zinc-300 border-zinc-700'
                  }`}
                >
                  <span className="text-[7.5px] font-mono leading-none font-bold">🚛</span>
                </button>

                {/* Truck tooltip label indicator */}
                <span className={`absolute left-5.5 top-0 -translate-y-[50%] text-[8px] font-mono bg-black/85 px-1 py-0.2 rounded border whitespace-nowrap block transition-colors ${
                  isSelected 
                    ? 'border-amber-500 text-amber-500 font-bold' 
                    : 'border-zinc-800 text-zinc-400'
                }`}>
                  {truck.id.split('-')[1]}
                </span>

                {/* Hover Diagnostic Detail Tooltip */}
                {isHovered && !isSelected && (
                  <div className="absolute bottom-5.5 left-0 translate-x-[5%] bg-zinc-950 border border-zinc-850 p-3 rounded-xl space-y-2 text-left w-56 shadow-2xl z-50 pointer-events-none">
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-1">
                      <span className="text-[10px] font-extrabold text-white font-mono">{truck.id}</span>
                      <span className="text-[8px] font-mono text-zinc-550">{truck.plate}</span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div>
                        <span className="text-[9px] text-zinc-500 uppercase font-mono block leading-none">Freight Operator</span>
                        <span className="font-semibold text-zinc-300 leading-normal">{truck.operator}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 uppercase font-mono block leading-none">Commodity Pipeline</span>
                        <span className="font-semibold text-amber-400 leading-normal">{truck.cargo}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-zinc-900 pt-1.5 text-center bg-black/40 p-1.5 rounded-lg">
                      <div className="space-y-0.5">
                        <span className="text-[7.5px] text-zinc-500 font-mono block">SPEED</span>
                        <span className="text-[10px] font-semibold text-white font-mono">{truck.speed}kmh</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[7.5px] text-zinc-500 font-mono block">REEFER</span>
                        <span className="text-[10px] font-semibold text-white font-mono">{truck.temp}°C</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[7.5px] text-zinc-500 font-mono block">FUEL</span>
                        <span className="text-[10px] font-semibold text-[#0abab5] font-mono">{truck.fuel}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Instructions/Alert Bar */}
      <div className="bg-[#050505] p-3 rounded-2xl border border-zinc-900 mt-4 flex items-start gap-2.5 relative z-10">
        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-zinc-400 font-mono leading-relaxed">
          <strong>Security Protocol:</strong> D3 spatial tracking links with verified in-transit Bluecards issued under Vision 2031. Hover cities to audit hub traffic, or click truck icons to bind telematics streams.
        </p>
      </div>
    </div>
  );
}
