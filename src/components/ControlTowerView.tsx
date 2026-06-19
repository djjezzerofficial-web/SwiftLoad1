import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Sliders, 
  Truck, 
  Grid, 
  Database, 
  FileText, 
  Map, 
  Activity, 
  ChevronRight, 
  Layers, 
  Copy, 
  Code, 
  Zap, 
  HelpCircle,
  TrendingUp,
  Scale,
  Flame,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Define structures for GPS Corridor tracking
interface CorridorVehicle {
  id: string;
  regNum: string;
  driver: string;
  corridor: string;
  coords: string;
  speed: number;
  status: 'In-Transit' | 'Border Gate' | 'Delayed' | 'Dispatched';
  eta: string;
}

interface TransitHub {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  historicalDelays: number;
  trafficVolume: number;
  cargo: string;
  trend: 'increasing' | 'stable' | 'decreasing';
}

// Define mock data for shortlisting
interface ContractCarrier {
  id: string;
  name: string;
  vehicleType: string;
  onTimeDelivery: number; // e.g. 98.4%
  avgBorderDelay: string; // e.g. "1.8 hrs"
  ratedTiers: string;
  claimsRatio: string; // e.g. "0.1%"
  trustScore: number;
}

export default function ControlTowerView() {
  const [activeTab, setActiveTab] = useState<'corridors' | 'warehouse' | 'physics' | 'spec'>('corridors');

  // --- TAB 1 Custom State: Dynamic Geofencing & Historical Heatmap Overlay ---
  const [hubs, setHubs] = useState<TransitHub[]>([
    { id: 'hub-gabs', name: 'Gaborone Control Gate', x: 260, y: 340, radius: 45, color: '#276EF1', historicalDelays: 4.2, trafficVolume: 320, cargo: 'Dry Bulk, Agri', trend: 'increasing' },
    { id: 'hub-palapye', name: 'Palapye Hub Zone', x: 380, y: 250, radius: 32, color: '#f59e0b', historicalDelays: 1.8, trafficVolume: 150, cargo: 'Coal, Machinery', trend: 'stable' },
    { id: 'hub-francistown', name: 'Francistown Port', x: 420, y: 170, radius: 40, color: '#FFC043', historicalDelays: 3.1, trafficVolume: 240, cargo: 'Minerals, Copper', trend: 'increasing' },
    { id: 'hub-kazungula', name: 'Kazungula Tri-Bridge', x: 230, y: 60, radius: 52, color: '#8b5cf6', historicalDelays: 5.6, trafficVolume: 410, cargo: 'Fuel, Citrus, Copper', trend: 'increasing' },
    { id: 'hub-mamuno', name: 'Mamuno Border Crossing', x: 80, y: 230, radius: 30, color: '#eab308', historicalDelays: 2.4, trafficVolume: 90, cargo: 'Livestock, Cold Chain', trend: 'decreasing' }
  ]);

  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [heatmapCargoFilter, setHeatmapCargoFilter] = useState<'All' | 'Agri' | 'Minerals' | 'Fuel'>('All');
  const [showHistoricalHeatmap, setShowHistoricalHeatmap] = useState<boolean>(true);
  const [activeDraggingHubId, setActiveDraggingHubId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveDraggingHubId(id);
  };

  useEffect(() => {
    if (!activeDraggingHubId) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const scaleX = 500 / rect.width;
      const localX = (e.clientX - rect.left) * scaleX;
      
      const targetHub = hubs.find(h => h.id === activeDraggingHubId);
      if (!targetHub) return;

      const dx = Math.abs(localX - targetHub.x);
      const calculatedRadius = Math.max(15, Math.min(100, dx));

      setHubs(prev => prev.map(h => 
        h.id === activeDraggingHubId 
          ? { ...h, radius: Math.round(calculatedRadius) }
          : h
      ));
    };

    const handleMouseUp = () => {
      const adjustedHub = hubs.find(h => h.id === activeDraggingHubId);
      if (adjustedHub) {
        const event = new CustomEvent('app-toast', {
          detail: {
            message: 'Geofence Calibrated',
            type: 'info',
            description: `${adjustedHub.name} boundary radius calibrated to ${adjustedHub.radius} km.`
          }
        });
        window.dispatchEvent(event);
      }
      setActiveDraggingHubId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [activeDraggingHubId, hubs]);

  // --- TAB 1: Corridors & Compliance State ---
  const [vehicles, setVehicles] = useState<CorridorVehicle[]>([
    { id: 'V-101', regNum: 'B 442 AGP', driver: 'T. Mokgosi', corridor: 'N-S Durban to Gabs', coords: '-24.658, 25.912', speed: 82, status: 'In-Transit', eta: '4.5 hrs' },
    { id: 'V-102', regNum: 'ND 881-224', driver: 'S. Khumalo', corridor: 'Maputo Corridor', coords: '-25.965, 32.589', speed: 0, status: 'Border Gate', eta: '1.2 hrs delay' },
    { id: 'V-103', regNum: 'BX 12 LOB', driver: 'A. Phiri', corridor: 'Trans-Kalahari Highway', coords: '-22.421, 18.968', speed: 95, status: 'In-Transit', eta: '6.0 hrs' },
    { id: 'V-104', regNum: 'Z-889-GP', driver: 'L. Banda', corridor: 'Beira Bypass', coords: '-19.827, 34.838', speed: 0, status: 'Delayed', eta: 'Border Hold-up' }
  ]);

  // Documentation support state
  const [docsChecklist, setDocsChecklist] = useState([
    { id: 'doc-1', code: 'SADC-CoO', name: 'SADC Certificate of Origin', status: 'Approved', info: 'Exempt of customs duties' },
    { id: 'doc-2', code: 'CE-101', name: 'Customs Declaration CE 101', status: 'Approved', info: 'Registered at Ramatlabama' },
    { id: 'doc-3', code: 'CD-1', name: 'CD1 Foreign Exchange Form', status: 'Pending Approval', info: 'Awaiting Bank of Botswana stamp' },
    { id: 'doc-4', code: 'INS-09', name: 'Transit Insurance Manifest', status: 'Approved', info: 'Covers Durban-Gaborone' },
    { id: 'doc-5', code: 'SPS-Cert', name: 'Phytosanitary Clearance', status: 'Flagged/Refused', info: 'Incomplete chemical seal stamp' }
  ]);

  // Transit insurance dynamic state
  const [cargoValuation, setCargoValuation] = useState<number>(350000); // 350k BWP
  const [corridorRisk, setCorridorRisk] = useState<number>(1.2); // Factor of risk
  const [insuranceRate, setInsuranceRate] = useState<number>(0.154); // Base rate %
  const [coverOption, setCoverOption] = useState<'Basic' | 'Comprehensive' | 'Hostile Terrain'>('Comprehensive');

  const computedPremium = (cargoValuation * (insuranceRate / 100) * corridorRisk * (coverOption === 'Basic' ? 0.8 : coverOption === 'Comprehensive' ? 1.2 : 2.5)).toFixed(2);

  // Shortlisting state
  const [carriers, setCarriers] = useState<ContractCarrier[]>([
    { id: 'C-01', name: 'Kalahari Haulers (Pty)', vehicleType: 'Tri-Axle Flatbed', onTimeDelivery: 98.7, avgBorderDelay: '1.4 hrs', ratedTiers: 'Class A Tier-1', claimsRatio: '0.04%', trustScore: 98 },
    { id: 'C-02', name: 'Limpopo Interlink Ltd', vehicleType: 'Refrigerated Superlink', onTimeDelivery: 95.2, avgBorderDelay: '2.5 hrs', ratedTiers: 'Class B Tier-1', claimsRatio: '0.12%', trustScore: 92 },
    { id: 'C-03', name: 'Okavango Bulk Carriers', vehicleType: 'Heavy Tippers', onTimeDelivery: 91.8, avgBorderDelay: '3.1 hrs', ratedTiers: 'Class A Tier-2', claimsRatio: '0.18%', trustScore: 88 }
  ]);
  const [selectedCarrier, setSelectedCarrier] = useState<string | null>(null);

  // Nearby drivers fleet match radius select
  const [searchRadius, setSearchRadius] = useState<number>(15); // km

  // --- TAB 2: Warehouse Dispatch & Bingo Sheet Matrix ---
  const [bingoGrid, setBingoGrid] = useState<Record<string, boolean>>({
    'A1': true, 'A2': true, 'A3': true, 'A4': false,
    'B1': true, 'B2': false, 'B3': true, 'B4': true,
    'C1': true, 'C2': true, 'C3': false, 'C4': true,
    'D1': false, 'D2': true, 'D3': true, 'D4': true,
  });

  const [warehouseCondition, setWarehouseCondition] = useState({
    structural: false,
    moisture: false,
    tearing: false,
    tempDeviation: false,
    sealIntact: true
  });

  const toggleBingoCell = (cellId: string) => {
    setBingoGrid(prev => ({
      ...prev,
      [cellId]: !prev[cellId]
    }));
  };

  const loadedPalletsCount = Object.values(bingoGrid).filter(Boolean).length;
  const loadingRatio = Math.round((loadedPalletsCount / Object.keys(bingoGrid).length) * 100);

  // --- TAB 3: Driver Portal & Towing Safety spreadsheet ---
  // Driver Performance metrics
  const [driverMetrics] = useState({
    otd: 97.4,
    slaFulfillment: 98.8,
    claimsFreeRatio: 99.85,
    avgSpeed: 78.4 // km/h
  });

  // Fuel Efficiency Calculator
  const [litersBurned, setLitersBurned] = useState<number>(310);
  const [kilometersTraveled, setKilometersTraveled] = useState<number>(850);
  const [massModifier, setMassModifier] = useState<number>(1.25); // 1.25x fully loaded

  const computedFuelEconomy = kilometersTraveled > 0 
    ? ((litersBurned / kilometersTraveled) * 100 * massModifier).toFixed(2)
    : '0.00';

  // Towing Safety Spreadsheet variables
  const [gvm, setGvm] = useState<number>(3500); // Gross Vehicle Mass limit
  const [actualVehicleMass, setActualVehicleMass] = useState<number>(2950); 
  const [atm, setAtm] = useState<number>(2800); // Trailer mass fully loaded loaded
  const [tbm, setTbm] = useState<number>(350); // Tow Ball Mass
  const [ratedGcm, setRatedGcm] = useState<number>(6500); // Manufacturer Max limits

  // Dynamic Towing Math
  const computedGtm = atm - tbm; // GTM = ATM - TBM
  const actualGcm = actualVehicleMass + atm; // Actual GCM = Vehicle Mass + Trailer Mas

  // Validation ratios
  const tbmPercentOfAtm = atm > 0 ? (tbm / atm) * 100 : 0;
  const isTbmSafe = tbmPercentOfAtm >= 10 && tbmPercentOfAtm <= 15;
  const isGcmSafe = actualGcm <= ratedGcm;
  const isVehicleMassSafe = actualVehicleMass <= gvm;

  const hasTowingViolation = !isTbmSafe || !isGcmSafe || !isVehicleMassSafe;

  // --- TAB 4: Kotlin & Jetpack Compose Exporter Code ---
  const [selectedSpec, setSelectedSpec] = useState<'ui' | 'vm' | 'math'>('ui');
  const [copiedState, setCopiedState] = useState(false);

  const composeUiCode = `// ------------------------------------------------------------------------
// SADC REGIONAL LOGISTICS - COMPOSABLE LAYOUT LAYER
// High-Density Industrial Terminal layout with strict padding-bloat restrictions
// ------------------------------------------------------------------------
package com.sadc.gateway.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sadc.gateway.presentation.towing.TowingState
import com.sadc.gateway.presentation.towing.TowingViewModel

@Composable
fun TowingSafetyCalculatorSheet(
    viewModel: TowingViewModel,
    modifier: Modifier = Modifier
) {
    val state = viewModel.uiState.collectAsState().value
    val isViolated = !state.isTbmSafe || !state.isGcmSafe || !state.isVehicleMassSafe

    Column(
        modifier = modifier
            .fillMaxWidth()
            .border(
                width = 1.dp,
                color = if (isViolated) Color(0xFFEF4444) else Color(0xFF27272A),
                shape = RoundedCornerShape(16.dp)
            )
            .background(Color(0xFF09090B), RoundedCornerShape(16.dp))
            .padding(16.dp)
    ) {
        // High-density spreadsheet-style header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "TOWING PHYSICS & COUPLING SAFETY",
                fontSize = 12.sp,
                fontWeight = FontWeight.Black,
                color = Color.White,
                letterSpacing = 1.sp
            )
            Box(
                modifier = Modifier
                    .background(
                        color = if (isViolated) Color(0x22EF4444) else Color(0x2210B981),
                        shape = RoundedCornerShape(4.dp)
                    )
                    .padding(horizontal = 8.dp, vertical = 2.dp)
            ) {
                Text(
                    text = if (isViolated) "CRITICAL WARNING" else "COUPLING COMPLIANT",
                    color = if (isViolated) Color(0xFFEF4444) else Color(0xFF10B981),
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Technical Readout Spreadsheet Rows
        Row(modifier = Modifier.fillMaxWidth()) {
            Box(modifier = Modifier.weight(1f)) {
                MetricInputCell("Aggregate Trailer Mass (ATM)", state.atm.toString()) {
                    viewModel.onAtmChanged(it.toDoubleOrNull() ?: 0.0)
                }
            }
            Spacer(modifier = Modifier.width(8.dp))
            Box(modifier = Modifier.weight(1f)) {
                MetricInputCell("Tow Ball Mass (TBM)", state.tbm.toString()) {
                    viewModel.onTbmChanged(it.toDoubleOrNull() ?: 0.0)
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        Row(modifier = Modifier.fillMaxWidth()) {
            Box(modifier = Modifier.weight(1f)) {
                MetricDisplayCell("Gross Trailer Mass (GTM)", "\${state.gtm} kg", "ATM - TBM")
            }
            Spacer(modifier = Modifier.width(8.dp))
            Box(modifier = Modifier.weight(1f)) {
                MetricDisplayCell("TBM Leverage Ratio", String.format("%.1f%%", state.tbmRatio), "Goal: 10% - 15%")
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Warnings pane
        if (isViolated) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0x11EF4444))
                    .border(1.dp, Color(0x33EF4444), RoundedCornerShape(8.dp))
                    .padding(8.dp)
            ) {
                if (!state.isTbmSafe) {
                    Text("• TBM out of range: High risk of high-speed sway or light steering", color = Color(0xFFEF4444), fontSize = 10.sp)
                }
                if (!state.isGcmSafe) {
                    Text("• GCM Exceeded: Combined rig exceeds hardware rated limits - Braking failure risk!", color = Color(0xFFEF4444), fontSize = 10.sp)
                }
            }
        }
    }
}`;

  const composeViewModelCode = `// ------------------------------------------------------------------------
// SADC REGIONAL LOGISTICS - VIEWMODEL STATE MACHINE
// Decouples Domain Towing and Fuel Physics from Android UI Layer
// ------------------------------------------------------------------------
package com.sadc.gateway.presentation.towing

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

data class TowingState(
    val gvm: Double = 3500.0,
    val actualVehicleMass: Double = 2950.0,
    val atm: Double = 2800.0,
    val tbm: Double = 350.0,
    val ratedGcm: Double = 6500.0,
    val gtm: Double = 2450.0,
    val actualGcm: Double = 5750.0,
    val tbmRatio: Double = 12.5,
    val isTbmSafe: Boolean = true,
    val isGcmSafe: Boolean = true,
    val isVehicleMassSafe: Boolean = true
)

class TowingViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(TowingState())
    val uiState: StateFlow<TowingState> = _uiState.asStateFlow()

    fun onAtmChanged(newAtm: Double) {
        _uiState.update { current ->
            val updated = current.copy(atm = newAtm)
            recalculatePhysics(updated)
        }
    }

    fun onTbmChanged(newTbm: Double) {
        _uiState.update { current ->
            val updated = current.copy(tbm = newTbm)
            recalculatePhysics(updated)
        }
    }

    private fun recalculatePhysics(state: TowingState): TowingState {
        val calculatedGtm = state.atm - state.tbm
        val calculatedGcm = state.actualVehicleMass + state.atm
        val tbmLeverageRatio = if (state.atm > 0) (state.tbm / state.atm) * 100.0 else 0.0

        return state.copy(
            gtm = calculatedGtm,
            actualGcm = calculatedGcm,
            tbmRatio = tbmLeverageRatio,
            isTbmSafe = tbmLeverageRatio in 10.0..15.0,
            isGcmSafe = calculatedGcm <= state.ratedGcm,
            isVehicleMassSafe = state.actualVehicleMass <= state.gvm
        )
    }
}`;

  const mathValidationCode = `// ------------------------------------------------------------------------
// PURE MATHEMATICAL VERIFICATION ENGINES
// Standard vehicle coupling trailer metrics and fuel mass calculations
// ------------------------------------------------------------------------

/**
 * Validates aggregate limits for a vehicle/trailer combination.
 * Enforces ATM, TBM ratios and Gross Combination Mass bounds.
 */
fun validateTowingRig(
    actualVehicleMass: Double,
    atm: Double,
    tbm: Double,
    ratedGcm: Double
): RigValidationResult {
    val tbmRatio = if (atm > 0.0) tbm / atm else 0.0
    val actualGcm = actualVehicleMass + atm
    val errors = mutableListOf<String>()

    if (tbmRatio < 0.10) {
        errors.add("TBM Leverage unstable: Tow Ball Mass must be at least 10% of Trailer ATM to avoid vehicle sway.")
    } else if (tbmRatio > 0.15) {
        errors.add("Hitch Overloaded: Tow Ball Mass exceeds 15% of Trailer ATM, causing traction loss on front steering wheels.")
    }

    if (actualGcm > ratedGcm) {
        errors.add("Gross Combination Overload: Rig weight of \${actualGcm}kg exceeds legal vehicle tolerance limit of \${ratedGcm}kg.")
    }

    return RigValidationResult(
        isValid = errors.isEmpty(),
        tbmPercentage = tbmRatio * 100.0,
        actualGtm = atm - tbm,
        actualGcm = actualGcm,
        violationReports = errors
    )
}

/**
 * Computes SADC regional corridor fuel consumption economy metrics with mass scaling factor.
 * Formula: Liters / (KM / 100) * modifier
 */
fun calculateFuelEconomy(
    litersBurned: Double,
    kilometersTraveled: Double,
    scaleFactor: Double
): Double {
    if (kilometersTraveled <= 0.0) return 0.0
    return (litersBurned / kilometersTraveled) * 100.0 * scaleFactor
}`;

  const handleCopySpec = () => {
    let textToCopy = '';
    if (selectedSpec === 'ui') textToCopy = composeUiCode;
    else if (selectedSpec === 'vm') textToCopy = composeViewModelCode;
    else textToCopy = mathValidationCode;

    navigator.clipboard.writeText(textToCopy);
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Upper Control Bar */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 p-6 bg-[#070707] border border-zinc-900 rounded-[2rem]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#276EF1]/10 rounded-2xl flex items-center justify-center text-[#276EF1] border border-[#276EF1]/20">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-white uppercase">Control Tower Workspace</h2>
            <p className="text-[11px] text-zinc-500 font-mono uppercase tracking-[0.05em] mt-0.5">SADC Regional Logistics & Dynamic Physics validation Hub</p>
          </div>
        </div>

        {/* Tab Selection buttons */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'corridors', label: 'Corridors & Brokerage', icon: Compass },
            { id: 'warehouse', label: 'Warehouse & Condition', icon: Grid },
            { id: 'physics', label: 'Towing Physics Lab', icon: Scale },
            { id: 'spec', label: 'Android Exporter (Compose)', icon: Code }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                activeTab === tab.id 
                  ? 'bg-[#276EF1] text-white shadow-lg shadow-[#276EF1]/10' 
                  : 'bg-zinc-950 text-zinc-400 border border-zinc-900 hover:bg-zinc-900'
              } cursor-pointer`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main active panels view switching */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* TAB 1: Corridors, Doc Compliance, Shortlists & Nearby Trucks */}
        {activeTab === 'corridors' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Live Corridor Vehicles GPS Feed */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* SADC Regional Interactive Map: Drag and drop geofencing + delay heatmap */}
              <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-8 relative overflow-hidden text-left shadow-xl">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#141414_1px,transparent_1px),linear-gradient(to_bottom,#141414_1px,transparent_1px)] bg-[size:16px_16px] opacity-10 pointer-events-none" />
                
                <style>{`
                  @keyframes dash-scroll {
                    to {
                      stroke-dashoffset: -40px;
                    }
                  }
                `}</style>
                
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-zinc-900 pb-5 mb-6 relative z-10">
                  <div>
                    <span className="text-[10px] text-[#276EF1] font-mono tracking-widest block font-bold uppercase mb-1">
                      SADC INTEGRATED HUB SECTOR
                    </span>
                    <h3 className="text-base font-black text-white uppercase tracking-tight">
                      Interactive Corridor Map & Geofences
                    </h3>
                    <p className="text-[11px] text-zinc-550 mt-1">
                      Click the outer circle handle (white dot) and drag horizontally to calibrate transit hub geofence boundaries.
                    </p>
                  </div>

                  {/* Map toggles & filters */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setShowHistoricalHeatmap(prev => !prev)}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition cursor-pointer flex items-center gap-1.5 ${
                        showHistoricalHeatmap 
                          ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/10' 
                          : 'bg-zinc-950 border border-zinc-900 text-zinc-500 hover:text-white'
                      }`}
                    >
                      <Flame className="w-3 h-3" />
                      <span>Heatmap ({showHistoricalHeatmap ? 'ON' : 'OFF'})</span>
                    </button>

                    {showHistoricalHeatmap && (
                      <select
                        value={heatmapCargoFilter}
                        onChange={(e: any) => setHeatmapCargoFilter(e.target.value)}
                        className="bg-zinc-950 border border-zinc-905 text-zinc-350 rounded-xl py-1.5 px-2.5 text-[9px] font-mono font-bold uppercase tracking-widest outline-none focus:border-[#276EF1]"
                      >
                        <option value="All">All Cargo</option>
                        <option value="Agri">Agri (Perishables)</option>
                        <option value="Minerals">Minerals & Copper</option>
                        <option value="Fuel">Fuel & Coal</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 relative z-10">
                  {/* SVG viewport */}
                  <div className="xl:col-span-8 bg-zinc-950/80 border border-zinc-900/40 rounded-3xl p-4 flex items-center justify-center relative overscroll-none min-h-[340px]">
                    <svg
                      ref={svgRef}
                      viewBox="0 0 500 400"
                      className="w-full h-auto select-none overflow-visible max-w-[500px]"
                    >
                      {/* Gradients */}
                      <defs>
                        <radialGradient id="sadc-heat-red" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
                          <stop offset="35%" stopColor="#ef4444" stopOpacity="0.40" />
                          <stop offset="70%" stopColor="#f97316" stopOpacity="0.10" />
                          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                        </radialGradient>
                        <radialGradient id="sadc-heat-gold" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.65" />
                          <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.30" />
                          <stop offset="75%" stopColor="#eab308" stopOpacity="0.08" />
                          <stop offset="100%" stopColor="#eab308" stopOpacity="0.0" />
                        </radialGradient>
                      </defs>

                      {/* Map Grid backing dots */}
                      <g stroke="#1a1a1a" strokeWidth="0.5">
                        {Array.from({ length: 14 }).map((_, i) => (
                          <line key={`lh-${i}`} x1={0} y1={i * 30} x2={500} y2={i * 30} strokeDasharray="1,4" />
                        ))}
                        {Array.from({ length: 17 }).map((_, i) => (
                          <line key={`lv-${i}`} x1={i * 30} y1={0} x2={i * 30} y2={400} strokeDasharray="1,4" />
                        ))}
                      </g>

                      {/* Country sketch polygon (Botswana outline scaled) */}
                      <polygon
                        points="80,180 180,60 410,40 450,180 430,340 320,380 120,380 70,300"
                        fill="#060606"
                        fillOpacity="0.5"
                        stroke="#151515"
                        strokeWidth="1.5"
                        strokeDasharray="4,4"
                      />

                      {/* Highway routes connecting hubs */}
                      <g stroke="#1e1e1e" strokeWidth="1.5" fill="none">
                        <line x1={260} y1={340} x2={380} y2={250} />
                        <line x1={380} y1={250} x2={420} y2={170} />
                        <line x1={380} y1={250} x2={80} y2={230} />
                        <line x1={420} y1={170} x2={230} y2={60} />
                        <line x1={260} y1={340} x2={80} y2={230} />
                      </g>

                      {/* Dynamic flowing traffic dashes */}
                      <g strokeWidth="1.5" strokeOpacity="0.65" strokeDasharray="6,15" fill="none">
                        <line x1={260} y1={340} x2={380} y2={250} stroke="#276EF1" style={{ animation: 'dash-scroll 18s linear infinite' }} />
                        <line x1={380} y1={250} x2={420} y2={170} stroke="#276EF1" style={{ animation: 'dash-scroll 18s linear infinite' }} />
                        <line x1={420} y1={170} x2={230} y2={60} stroke="#8b5cf6" style={{ animation: 'dash-scroll 18s linear infinite' }} />
                        <line x1={260} y1={340} x2={80} y2={230} stroke="#eab308" style={{ animation: 'dash-scroll 18s linear infinite' }} />
                      </g>

                      {/* 1. HEATMAP OVERLAY LAYER */}
                      {showHistoricalHeatmap && (
                        <g>
                          {hubs.map(hub => {
                            let scaleFactor = 1.0;
                            if (heatmapCargoFilter === 'Agri' && hub.cargo.includes('Agri')) scaleFactor = 1.4;
                            if (heatmapCargoFilter === 'Minerals' && hub.cargo.includes('Minerals')) scaleFactor = 1.5;
                            if (heatmapCargoFilter === 'Fuel' && hub.cargo.includes('Fuel')) scaleFactor = 1.6;

                            const heatRadius = hub.historicalDelays * 9 * scaleFactor;
                            return (
                              <circle
                                key={`heat-${hub.id}`}
                                cx={hub.x}
                                cy={hub.y}
                                r={heatRadius}
                                fill={hub.historicalDelays > 3.0 ? 'url(#sadc-heat-red)' : 'url(#sadc-heat-gold)'}
                                className="pointer-events-none transition-all duration-300"
                              />
                            );
                          })}
                        </g>
                      )}

                      {/* 2. GEOFENCES (Circles and drag resizing handles) */}
                      {hubs.map(hub => {
                        const isSelected = selectedHubId === hub.id;
                        return (
                          <g key={`geofence-${hub.id}`}>
                            <circle
                              cx={hub.x}
                              cy={hub.y}
                              r={hub.radius}
                              fill="none"
                              stroke={isSelected ? '#fff' : hub.color}
                              strokeWidth={isSelected ? 1.5 : 1.0}
                              strokeDasharray="4,3"
                              className={`transition-colors duration-200 ${activeDraggingHubId === hub.id ? 'opacity-90' : 'opacity-40'}`}
                            />

                            <circle
                              cx={hub.x}
                              cy={hub.y}
                              r={hub.radius}
                              fill={hub.color}
                              fillOpacity="0.03"
                              className="pointer-events-none"
                            />

                            {/* Resize Handle Circle (White interactable dot on bounding edge) */}
                            <circle
                              cx={hub.x + hub.radius}
                              cy={hub.y}
                              r={activeDraggingHubId === hub.id ? 8 : 4.5}
                              fill="#ffffff"
                              stroke={hub.color}
                              strokeWidth={2}
                              className="cursor-ew-resize hover:scale-130 transition-transform"
                              style={{ filter: 'drop-shadow(0px 1px 3px rgba(0,0,0,0.5))' }}
                              onMouseDown={(e) => handleMouseDown(e, hub.id)}
                            />
                          </g>
                        );
                      })}

                      {/* 3. TRANSIT HUB CENTRES */}
                      {hubs.map(hub => {
                        const isSelected = selectedHubId === hub.id;
                        return (
                          <g
                            key={`hub-${hub.id}`}
                            onClick={() => setSelectedHubId(prev => prev === hub.id ? null : hub.id)}
                            className="cursor-pointer group"
                          >
                            <circle cx={hub.x} cy={hub.y} r={12} fill="transparent" />

                            <circle
                              cx={hub.x}
                              cy={hub.y}
                              r={6}
                              fill={hub.color}
                              fillOpacity="0.25"
                              stroke={hub.color}
                              strokeWidth="1"
                              className="group-hover:scale-125 transition-transform"
                            />

                            <circle
                              cx={hub.x}
                              cy={hub.y}
                              r={3.5}
                              fill={isSelected ? '#fff' : hub.color}
                              stroke="#000"
                              strokeWidth="1"
                              className="group-hover:fill-white transition-colors"
                            />

                            <text
                              x={hub.x}
                              y={hub.y - 10}
                              textAnchor="middle"
                              className="font-mono text-[8px] fill-zinc-400 uppercase tracking-widest font-black pointer-events-none select-none"
                              style={{ paintOrder: 'stroke', stroke: '#000000', strokeWidth: 1.5, strokeLinejoin: 'round' }}
                            >
                              {hub.name.split(' ')[0]}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Sidebar stats panel */}
                  <div className="xl:col-span-4">
                    <div className="bg-zinc-950/80 border p-5 rounded-3xl border-zinc-900/60 h-full flex flex-col justify-between text-left">
                      {selectedHubId ? (
                        (() => {
                          const selectedHub = hubs.find(h => h.id === selectedHubId)!;
                          return (
                            <div className="space-y-4">
                              <div className="flex justify-between items-start border-b border-zinc-900 pb-3">
                                <div>
                                  <h4 className="text-xs font-serif font-bold text-white uppercase">{selectedHub.name}</h4>
                                  <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-wider block mt-0.5">SADC Customs Cluster</span>
                                </div>
                                <button
                                  onClick={() => setSelectedHubId(null)}
                                  className="p-1 text-zinc-500 hover:text-white transition"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-left">
                                <div className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-900">
                                  <span className="text-[8px] text-zinc-500 uppercase font-mono tracking-widest block mb-0.5">Bound radius</span>
                                  <span className="text-xs font-black font-mono text-[#276EF1]">{selectedHub.radius} km</span>
                                </div>
                                <div className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-900">
                                  <span className="text-[8px] text-zinc-550 uppercase font-mono tracking-widest block mb-0.5">Delay average</span>
                                  <span className="text-xs font-black font-mono text-amber-500">{selectedHub.historicalDelays} hrs</span>
                                </div>
                              </div>

                              {/* Manual slider calibrator */}
                              <div className="space-y-2 bg-zinc-900/20 p-4 rounded-2xl border border-zinc-900">
                                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-455">
                                  <span>Bound Calibrator</span>
                                  <span className="font-bold text-white">{selectedHub.radius} km</span>
                                </div>
                                <input
                                  type="range"
                                  min={15}
                                  max={100}
                                  value={selectedHub.radius}
                                  onChange={(e: any) => {
                                    const val = parseInt(e.target.value);
                                    setHubs(prev => prev.map(h => h.id === selectedHub.id ? { ...h, radius: val } : h));
                                  }}
                                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#276EF1]"
                                />
                                <span className="text-[7.5px] text-zinc-600 font-mono text-center block">Or click and drag the white handle directly.</span>
                              </div>

                              {/* Historical shipment metadata */}
                              <div className="space-y-2">
                                <h5 className="text-[8px] font-black uppercase tracking-widest text-zinc-500 font-mono">Historical Metadata</h5>
                                <div className="text-[10px] bg-zinc-900/30 p-3 rounded-2xl border border-zinc-930 text-zinc-400 space-y-1.5 font-mono">
                                  <div className="flex justify-between">
                                    <span>Crossings:</span>
                                    <strong className="text-white">{selectedHub.trafficVolume * 4} trucks</strong>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Main Cargo Type:</span>
                                    <strong className="text-white text-[9px]">{selectedHub.cargo}</strong>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Regional Trend:</span>
                                    <strong className={`uppercase text-[9px] ${selectedHub.trend === 'increasing' ? 'text-red-400' : 'text-emerald-400'}`}>
                                      {selectedHub.trend} Delays
                                    </strong>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="space-y-3 my-auto py-8 text-center">
                          <Map className="w-8 h-8 text-zinc-700 mx-auto animate-pulse" />
                          <div className="space-y-1 gap-1 flex flex-col">
                            <h4 className="text-[11px] font-black text-zinc-400 uppercase tracking-wide">Audit Node Hub</h4>
                            <p className="text-[9.5px] text-zinc-550 leading-relaxed max-w-[180px] mx-auto">
                              Click any hub node on the map to display historical delay data and boundary geofences.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="border-t border-zinc-900 pt-3 mt-4 text-[9px] text-zinc-500 font-mono flex justify-between">
                        <span>Corridor Status:</span>
                        <strong className="text-[#276EF1]">SECURED IN REALTIME</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Corridor Vehicles GPS Feed Container */}
              <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-8 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <h3 className="text-sm font-black text-white uppercase tracking-widest">Live GPS Telemetry (Corridors)</h3>
                    </div>
                    <span className="text-[10px] text-zinc-600 font-mono">DURBAN - CORRIDOR NODE-6</span>
                  </div>

                  {/* Tracking Corridor Telemetry */}
                <div className="space-y-3 mb-6">
                  {vehicles.map((v) => (
                    <div key={v.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-black text-xs">{v.regNum}</span>
                          <span className="text-[10px] text-[#276EF1] font-bold">[{v.id}]</span>
                          <span className="text-zinc-650">•</span>
                          <span className="text-xs text-zinc-400">{v.driver}</span>
                        </div>
                        <p className="text-[10px] text-zinc-550 mt-1">{v.corridor} ({v.coords})</p>
                      </div>

                      <div className="flex items-center gap-4 text-right">
                        <div>
                          <p className="text-[10px] text-zinc-600 uppercase">GPS Speed</p>
                          <span className="text-xs font-bold text-white">{v.speed} km/h</span>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-600 uppercase">Status & ETA</p>
                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                            v.status === 'Delayed' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                            v.status === 'Border Gate' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' :
                            'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                          }`}>
                            {v.status} - {v.eta}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transit Insurance calculator inline */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-black text-[#276EF1] uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#276EF1]" />
                    Transit Insurance Manifest Calculator
                  </h4>
                  <div className="flex gap-2">
                    {['Basic', 'Comprehensive', 'Hostile Terrain'].map(opt => (
                      <button
                        key={opt}
                        onClick={() => setCoverOption(opt as any)}
                        className={`text-[9px] font-black uppercase px-2 py-1 rounded transition ${
                          coverOption === opt 
                            ? 'bg-[#276EF1]/20 text-[#276EF1] border border-[#276EF1]/30' 
                            : 'bg-zinc-900 text-zinc-650 border border-zinc-950 hover:text-white'
                        } cursor-pointer`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] text-zinc-600 font-mono uppercase tracking-widest block mb-2">
                      Cargo Payload Valuation: P{cargoValuation.toLocaleString()}
                    </label>
                    <input 
                      type="range" 
                      min="50000" 
                      max="1000000" 
                      step="25000" 
                      value={cargoValuation}
                      onChange={(e) => setCargoValuation(Number(e.target.value))}
                      className="w-full accent-[#276EF1] bg-zinc-900 border-none outline-none h-1.5 rounded-full cursor-pointer"
                    />
                    <span className="text-[9px] text-zinc-650 font-mono block mt-1">SADC corridor threshold max liability: P1,000,000</span>
                  </div>

                  <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-900 flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-zinc-500 uppercase font-bold tracking-widest">Est. Premium</p>
                      <p className="text-xl font-black text-white font-mono mt-0.5">P{computedPremium} <span className="text-[10px] text-zinc-600">/Leg</span></p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-zinc-600 uppercase">Base Rate</p>
                      <p className="text-[10px] font-bold text-emerald-400 font-mono">{insuranceRate}%</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

            {/* Document Compliance Support Checklist */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-6">
                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-6">Customs Compliance (SADC Gates)</h3>
                <div className="space-y-3">
                  {docsChecklist.map((doc) => (
                    <div key={doc.id} className="p-3 bg-zinc-950 rounded-xl border border-zinc-900 flex items-start gap-3">
                      <div className="mt-1">
                        <CheckCircle className={`w-4 h-4 ${
                          doc.status === 'Approved' ? 'text-emerald-500' :
                          doc.status === 'Pending Approval' ? 'text-amber-500 animate-pulse' :
                          'text-red-500'
                        }`} />
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-white">{doc.code}</span>
                          <span className={`text-[9px] font-bold uppercase tracking-tight px-1.5 py-0.2 rounded ${
                            doc.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                            doc.status === 'Pending Approval' ? 'bg-amber-500/10 text-amber-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {doc.status}
                          </span>
                        </div>
                        <h4 className="text-[11px] font-bold text-zinc-300 mt-0.5">{doc.name}</h4>
                        <p className="text-[10px] text-zinc-650 truncate mt-1">{doc.info}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Carrier Shortlisting & Near Trucks */}
              <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-6">
                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-4">Carrier Selector (AI Shortlist)</h3>
                
                {/* Contract Carriers List */}
                <div className="space-y-2 mb-4">
                  {carriers.map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => setSelectedCarrier(c.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                        selectedCarrier === c.id 
                          ? 'bg-[#276EF1]/5 border-[#276EF1]/40' 
                          : 'bg-zinc-950 border-zinc-900 hover:border-zinc-800'
                      }`}
                    >
                      <div>
                        <h4 className="text-[11px] font-black text-white">{c.name}</h4>
                        <p className="text-[9px] text-[#276EF1] font-mono mt-0.5">{c.vehicleType} • SLA: {c.onTimeDelivery}%</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] text-zinc-600 block">Border lag</span>
                        <span className="text-[11px] font-bold text-white font-mono">{c.avgBorderDelay}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-zinc-900 pt-4">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-zinc-500 uppercase font-mono">Nearby match radius</span>
                    <span className="font-bold text-[#276EF1] font-mono">{searchRadius} KM</span>
                  </div>
                  <input 
                    type="range" 
                    min="5" 
                    max="100" 
                    value={searchRadius} 
                    onChange={(e) => setSearchRadius(Number(e.target.value))}
                    className="w-full accent-[#276EF1] bg-zinc-950 border-none outline-none h-1.5 rounded-full mt-2 cursor-pointer"
                  />
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: Warehouse Dispatch & Bingo Sheet Matrix */}
        {activeTab === 'warehouse' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Bingo Matrix Panel */}
            <div className="lg:col-span-8 bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">Warehouse container "Bingo Sheet"</h3>
                  <p className="text-[11px] text-zinc-500 uppercase tracking-tight mt-0.5">Check off loaded pallet lot numbers inside Shipping Containers</p>
                </div>
                <div className="bg-zinc-950 px-3 py-1 rounded-xl border border-zinc-900 flex items-center gap-2">
                  <span className="text-[10px] text-zinc-550 uppercase">Loaded Payload</span>
                  <span className="text-xs font-black text-emerald-500 font-mono">{loadingRatio}%</span>
                </div>
              </div>

              {/* Dense grid pattern */}
              <div className="grid grid-cols-4 gap-3 bg-zinc-950 p-6 rounded-3xl border border-zinc-900 mb-6">
                {Object.entries(bingoGrid).map(([cellId, isChecked]) => (
                  <div 
                    key={cellId}
                    onClick={() => toggleBingoCell(cellId)}
                    className={`h-20 rounded-2xl border flex flex-col items-center justify-center cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-[#276EF1]/10 border-[#276EF1]/40 text-white'
                        : 'bg-zinc-900/40 border-zinc-900/50 text-zinc-700 hover:border-zinc-800'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase font-mono tracking-widest">{cellId}</span>
                    <span className="text-[9px] font-mono mt-1 opacity-60">
                      {isChecked ? 'LOT-OK' : 'EMPTY'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-[#276EF1]/5 border border-[#276EF1]/10 p-4 rounded-2xl flex items-center gap-3">
                <Database className="w-5 h-5 text-[#276EF1]" />
                <p className="text-[10px] text-zinc-500 leading-relaxed font-sans">
                  The container summary updates local stateflow records, triggering compliance ex-ante insurance validation. Gaborone Central Hub (C3) telemetry auto-syncs this manifest when sealed.
                </p>
              </div>
            </div>

            {/* Warehouse Dispatch condition control panel */}
            <div className="lg:col-span-4 bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-8">
              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">Item Condition (Damage Tracker)</h3>
              
              <div className="space-y-4 mb-8">
                {[
                  { key: 'structural', label: 'Structural / Crushing Degradation', desc: 'Slight compression on corner pallets' },
                  { key: 'moisture', label: 'Moisture / Water Ingress', desc: 'Checks internal relative box humidity' },
                  { key: 'tearing', label: 'Tearing or Outer Seal Rupture', desc: 'Outer shrink wrap integrity checked' },
                  { key: 'tempDeviation', label: 'Temp Deviation (Cold Chains)', desc: 'Sensor threshold trigger > 4°C' },
                ].map(item => (
                  <div 
                    key={item.key} 
                    onClick={() => setWarehouseCondition(prev => ({ ...prev, [item.key]: !prev[item.key] as any }))}
                    className={`p-3 bg-zinc-950 rounded-xl border cursor-pointer transition ${
                      (warehouseCondition as any)[item.key] 
                        ? 'border-red-500/40 bg-red-500/5' 
                        : 'border-zinc-900 hover:border-zinc-850'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-white">{item.label}</span>
                      <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                        (warehouseCondition as any)[item.key] ? 'bg-red-500 border-red-500' : 'border-zinc-800'
                      }`}>
                        {(warehouseCondition as any)[item.key] && <span className="text-[8px] text-white">✓</span>}
                      </span>
                    </div>
                    <p className="text-[9px] text-zinc-600 mt-0.5">{item.desc}</p>
                  </div>
                ))}

                <button 
                  onClick={() => setWarehouseCondition(prev => ({ ...prev, sealIntact: !prev.sealIntact }))}
                  className={`w-full p-3.5 rounded-xl border flex items-center justify-between transition text-xs font-black uppercase tracking-wider ${
                    warehouseCondition.sealIntact 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' 
                      : 'bg-red-500/10 border-red-500/30 text-red-500'
                  } cursor-pointer`}
                >
                  <span>Dispatch Seal state</span>
                  <span>{warehouseCondition.sealIntact ? 'SECURED SEAL' : 'TAMPER BREACH'}</span>
                </button>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900">
                <p className="text-[9px] text-zinc-650 font-mono uppercase">DISPATCH STATE</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    !warehouseCondition.structural && !warehouseCondition.moisture && !warehouseCondition.tearing && !warehouseCondition.tempDeviation && warehouseCondition.sealIntact
                      ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'
                  }`} />
                  <span className="text-[11px] font-black text-white">
                    {!warehouseCondition.structural && !warehouseCondition.moisture && !warehouseCondition.tearing && !warehouseCondition.tempDeviation && warehouseCondition.sealIntact
                      ? 'CLEAR FOR DISPATCH' : 'DISPATCH HALTED - RE-INSPECT'}
                  </span>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 3: Driver Portal & Towing Safety spreadsheet */}
        {activeTab === 'physics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Towing Rig validation spreadsheet */}
            <div className="lg:col-span-8 bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-8">
              <div className="flex sm:items-center justify-between flex-col sm:flex-row gap-4 mb-6">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">Towing Safety & Coupling physics</h3>
                  <p className="text-[11px] text-zinc-500 uppercase tracking-tight mt-0.5">Spreadsheet coupling calculations validator (ATM, TBM, GCM bounds)</p>
                </div>
                <div className={`px-3 py-1.5 rounded-xl border font-mono text-[10px] font-black uppercase tracking-wider ${
                  hasTowingViolation 
                    ? 'bg-red-500/15 border-red-500/35 text-red-500 animate-pulse' 
                    : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-500'
                }`}>
                  {hasTowingViolation ? 'COUPLING VIOLATION' : 'RIG SECURED'}
                </div>
              </div>

              {/* Grid-style inputs list */}
              <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 p-6 bg-zinc-950 border rounded-3xl ${
                hasTowingViolation ? 'border-red-500/30 shadow-lg shadow-red-500/5' : 'border-zinc-900'
              }`}>
                {/* 1. GVM metric */}
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-900">
                  <label className="text-[9px] text-[#276EF1] font-mono uppercase tracking-wider block mb-1">Max Rated GVM</label>
                  <input 
                    type="number" 
                    value={gvm}
                    onChange={(e) => setGvm(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1 text-xs text-white font-mono focus:border-[#276EF1] outline-none"
                  />
                  <span className="text-[9px] text-zinc-600 block mt-1">Gross Vehicle Mass Limit</span>
                </div>

                {/* 2. Actual Vehicle Mass */}
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-900">
                  <label className="text-[9px] text-[#276EF1] font-mono uppercase tracking-wider block mb-1">Actual Vehicle Mass</label>
                  <input 
                    type="number" 
                    value={actualVehicleMass}
                    onChange={(e) => setActualVehicleMass(Number(e.target.value))}
                    className={`w-full bg-zinc-950 border rounded px-2.5 py-1 text-xs text-white font-mono focus:border-[#276EF1] outline-none ${
                      !isVehicleMassSafe ? 'border-red-500 text-red-400' : 'border-zinc-800'
                    }`}
                  />
                  <span className={`text-[9px] block mt-1 ${!isVehicleMassSafe ? 'text-red-400 font-bold' : 'text-zinc-650'}`}>
                    {!isVehicleMassSafe ? 'Max limit exceeded!' : 'Current Vehicle weight'}
                  </span>
                </div>

                {/* 3. ATM metric */}
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-900">
                  <label className="text-[9px] text-[#276EF1] font-mono uppercase tracking-wider block mb-1">Aggregate Trailer (ATM)</label>
                  <input 
                    type="number" 
                    value={atm}
                    onChange={(e) => setAtm(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1 text-xs text-white font-mono focus:border-[#276EF1] outline-none"
                  />
                  <span className="text-[9px] text-zinc-650 block mt-1">Trailer weight loaded</span>
                </div>

                {/* 4. TBM metric */}
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-900">
                  <label className="text-[9px] text-[#276EF1] font-mono uppercase tracking-wider block mb-1">Tow Ball Mass (TBM)</label>
                  <input 
                    type="number" 
                    value={tbm}
                    onChange={(e) => setTbm(Number(e.target.value))}
                    className={`w-full bg-zinc-950 border rounded px-2.5 py-1 text-xs text-white font-mono focus:border-[#276EF1] outline-none ${
                      !isTbmSafe ? 'border-red-500 text-red-500' : 'border-zinc-800'
                    }`}
                  />
                  <span className={`text-[9px] block mt-1 ${!isTbmSafe ? 'text-red-500 font-bold' : 'text-zinc-650'}`}>
                    TBM Leverage: {tbmPercentOfAtm.toFixed(1)}% (Target: 10%-15%)
                  </span>
                </div>

                {/* 5. GTM Computed */}
                <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-900">
                  <label className="text-[9px] text-zinc-600 font-mono uppercase tracking-wider block mb-1.5">(GTM) Computed Trailer Weight</label>
                  <div className="text-sm font-black text-white font-mono">{computedGtm} kg</div>
                  <span className="text-[9px] text-zinc-650 block mt-1.5">Formula: ATM - TBM</span>
                </div>

                {/* 6. Rated GCM Metric */}
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-900">
                  <label className="text-[9px] text-[#276EF1] font-mono uppercase tracking-wider block mb-1">Manufacturer Rated GCM</label>
                  <input 
                    type="number" 
                    value={ratedGcm}
                    onChange={(e) => setRatedGcm(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1 text-xs text-white font-mono focus:border-[#276EF1] outline-none"
                  />
                  <span className="text-[9px] text-zinc-650 block mt-1">Allowable combined tolerance</span>
                </div>
              </div>

              {/* GCM Warning message details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6">
                  <p className="text-[10px] text-zinc-650 font-mono uppercase tracking-widest mb-1">Gross Combination Mass (GCM) Check</p>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-black text-white font-mono">
                      {actualGcm} <span className="text-xs text-zinc-550">/ {ratedGcm} kg Limit</span>
                    </span>
                    <span className={`text-xs font-bold font-mono ${isGcmSafe ? 'text-emerald-500' : 'text-red-500'}`}>
                      {isGcmSafe ? 'SAFE MASS' : 'OVERLOAD RISK!'}
                    </span>
                  </div>
                  
                  {/* Progress scale */}
                  <div className="bg-zinc-900 h-2 w-full rounded-full overflow-hidden mt-3">
                    <div 
                      style={{ width: `${Math.min((actualGcm / ratedGcm) * 100, 100)}%` }}
                      className={`h-full ${hasTowingViolation ? 'bg-red-500' : 'bg-[#276EF1]'}`} 
                    />
                  </div>
                </div>

                {/* Diagnostics panel */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6 flex flex-col justify-between">
                  <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Coupling Warnings & Safe Tow Rules</h4>
                  <div className="space-y-1.5 mt-2">
                    {!isTbmSafe && (
                      <p className="text-[10px] text-red-500 font-mono flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        TBM unstable: {tbmPercentOfAtm.toFixed(1)}% of ATM! High sway hazard!
                      </p>
                    )}
                    {!isGcmSafe && (
                      <p className="text-[10px] text-red-500 font-mono flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        GCM exceeded: Combined train weight is dangerously high!
                      </p>
                    )}
                    {!isVehicleMassSafe && (
                      <p className="text-[10px] text-red-500 font-mono flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Max GVM overload! Heavy brake failure warning!
                      </p>
                    )}
                    {isTbmSafe && isGcmSafe && isVehicleMassSafe && (
                      <p className="text-[10px] text-emerald-500 font-mono flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        All mechanical weight ratios meet regional coupling safe-laws.
                      </p>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* Metric Portal Dashboard details */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* OTD & SLA telemetry cards */}
              <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-6">
                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-4">Core Quality Metrics (SLA)</h3>
                
                <div className="space-y-3">
                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-zinc-500 uppercase">On-Time Delivery (OTD)</p>
                      <h4 className="text-base font-black text-white font-mono mt-0.5">{driverMetrics.otd}%</h4>
                    </div>
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                  </div>

                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-zinc-500 uppercase">SLA fulfillment Ratio</p>
                      <h4 className="text-base font-black text-white font-mono mt-0.5">{driverMetrics.slaFulfillment}%</h4>
                    </div>
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                  </div>

                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-zinc-500 uppercase">Claims-Free Transit</p>
                      <h4 className="text-base font-black text-white font-mono mt-0.5">{driverMetrics.claimsFreeRatio}%</h4>
                    </div>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                </div>
              </div>

              {/* Simplified Fuel Consumption Metric with loaded modifiers */}
              <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] p-6">
                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-4">Simplified Fuel Calculator</h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block mb-1">Liters Burned</label>
                      <input 
                        type="number" 
                        value={litersBurned} 
                        onChange={(e) => setLitersBurned(Number(e.target.value))}
                        className="w-full bg-zinc-950 border border-zinc-900 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#276EF1] outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block mb-1">KM Traveled</label>
                      <input 
                        type="number" 
                        value={kilometersTraveled} 
                        onChange={(e) => setKilometersTraveled(Number(e.target.value))}
                        className="w-full bg-zinc-950 border border-zinc-900 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#276EF1] outline-none"
                      />
                    </div>
                  </div>

                  {/* Mass modifiers dropdown */}
                  <div>
                    <label className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block mb-1">Payload Weight Modifier</label>
                    <div className="flex gap-2">
                      {[
                        { label: 'Unloaded (1x)', val: 1.0 },
                        { label: 'Loaded (1.25x)', val: 1.25 },
                        { label: 'Max Heavy (1.5x)', val: 1.5 }
                      ].map(modifier => (
                        <button
                          key={modifier.val}
                          onClick={() => setMassModifier(modifier.val)}
                          className={`flex-1 text-[9px] font-black uppercase py-2 border rounded transition ${
                            massModifier === modifier.val 
                              ? 'bg-[#276EF1]/15 text-[#276EF1] border-[#276EF1]/40' 
                              : 'bg-zinc-950 text-zinc-650 border-zinc-900 hover:text-white'
                          } cursor-pointer`}
                        >
                          {modifier.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-zinc-950 px-4 py-3 rounded-xl border border-zinc-900 flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-zinc-650 font-mono uppercase">Calculated Fuel usage</p>
                      <p className="text-sm font-black text-white font-mono mt-0.5">{computedFuelEconomy} L/100km</p>
                    </div>
                    <span className="text-[8px] text-zinc-600 font-mono tracking-tighter uppercase block text-right">
                      SADC Target: &lt; 42L/100km
                    </span>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* TAB 4: Spec code builder */}
        {activeTab === 'spec' && (
          <div className="bg-[#070707] border border-zinc-900 rounded-[2.5rem] overflow-hidden">
            <div className="p-8 border-b border-zinc-900/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Jetpack Compose & ViewModel Specification API</h3>
                <p className="text-xs text-zinc-500 mt-1 font-sans">
                  Pruned SADC physics coupling layer models and high-density stateflow codes for mobile integration
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-zinc-950 p-1.5 rounded-xl border border-zinc-900 flex">
                  {[
                    { id: 'ui', label: 'Compose UI Layer' },
                    { id: 'vm', label: 'Towing ViewModel' },
                    { id: 'math', label: 'Math Validation Rules' }
                  ].map(spec => (
                    <button
                      key={spec.id}
                      onClick={() => setSelectedSpec(spec.id as any)}
                      className={`text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all ${
                        selectedSpec === spec.id 
                          ? 'bg-zinc-900 text-white' 
                          : 'text-zinc-650 hover:text-white'
                      } cursor-pointer`}
                    >
                      {spec.label}
                    </button>
                  ))}
                </div>

                <button 
                  onClick={handleCopySpec}
                  className="bg-[#276EF1] text-white p-2.5 rounded-xl shadow-lg shadow-[#276EF1]/15 hover:bg-[#276EF1]/90 transition cursor-pointer"
                  title="Copy Code"
                >
                  {copiedState ? (
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 text-white">Copied!</span>
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Code Body display */}
            <div className="p-8 bg-black/60 overflow-x-auto max-h-[550px]">
              <pre className="text-xs font-mono text-zinc-400 leading-relaxed whitespace-pre font-medium text-left">
                {selectedSpec === 'ui' && composeUiCode}
                {selectedSpec === 'vm' && composeViewModelCode}
                {selectedSpec === 'math' && mathValidationCode}
              </pre>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
