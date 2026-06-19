import React, { useState, useEffect } from 'react';
import { FreightLoad, UserProfile } from '../types';
import { Truck, MapPin, Calendar, DollarSign, ArrowRight, ArrowLeft, CheckCircle2, Sparkles, BadgeAlert } from 'lucide-react';

interface PostLoadProps {
  userProfile: UserProfile;
  onPostLoad: (load: Partial<FreightLoad>) => void;
}

export default function PostLoad({ userProfile, onPostLoad }: PostLoadProps) {
  const [step, setStep] = useState(1);

  // Template States (Item #2)
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [saveTemplateName, setSaveTemplateName] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState<string|null>(null);

  // Load Saved Templates on mount
  useEffect(() => {
    const saved = localStorage.getItem('loadmate_load_templates');
    if (saved) {
      try {
        setTemplates(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to parse templates: ", err);
      }
    }
  }, []);

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveTemplateName.trim()) return;
    
    const newTemplate = {
      id: `template-${Date.now()}`,
      name: saveTemplateName.trim(),
      cargoType,
      weightTons,
      vehicleType,
      bodyType,
      pickup,
      delivery,
      openingPrice,
      fmvLower,
      fmvUpper
    };

    const updated = [...templates, newTemplate];
    setTemplates(updated);
    localStorage.setItem('loadmate_load_templates', JSON.stringify(updated));
    setSaveTemplateName('');
    setSaveStatus('Template saved successfully!');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id);
    if (!id) return;
    const t = templates.find(item => item.id === id);
    if (t) {
      setCargoType(t.cargoType);
      setWeightTons(t.weightTons);
      setVehicleType(t.vehicleType);
      setBodyType(t.bodyType);
      setPickup(t.pickup);
      setDelivery(t.delivery);
      setOpeningPrice(t.openingPrice);
      setFmvLower(t.fmvLower);
      setFmvUpper(t.fmvUpper);
      setSaveStatus(`Loaded templates: "${t.name}"`);
      setTimeout(() => setSaveStatus(null), 2500);
    }
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = templates.filter(item => item.id !== id);
    setTemplates(updated);
    localStorage.setItem('loadmate_load_templates', JSON.stringify(updated));
    if (selectedTemplateId === id) {
      setSelectedTemplateId('');
    }
  };

  // Form Fields State
  const [cargoType, setCargoType] = useState('General Groceries');
  const [weightTons, setWeightTons] = useState<number>(3);
  const [vehicleType, setVehicleType] = useState<'Light Truck' | 'Medium Truck' | 'Heavy Truck' | 'Extra Heavy'>('Light Truck');
  const [bodyType, setBodyType] = useState<FreightLoad['bodyType']>('Closed Van');
  const [pickup, setPickup] = useState('Gaborone Industrial District');
  const [delivery, setDelivery] = useState('Francistown West');
  const [pickupDate, setPickupDate] = useState('2026-06-03');
  const [openingPrice, setOpeningPrice] = useState<number>(2900);

  // Dynamic FMV Suggester state
  const [fmvLower, setFmvLower] = useState<number>(2700);
  const [fmvUpper, setFmvUpper] = useState<number>(3300);

  // Auto adjusting Trailer body options based on selected truck class (PDF, Page 3)
  const bodyOptions: Record<string, FreightLoad['bodyType'][]> = {
    'Light Truck': ['Closed Van', 'Open Flatbed', 'Refrigerated'],
    'Medium Truck': ['Box Body', 'Curtain-sider'], // Box, Curtain, Tipper (filtered for types mapping)
    'Heavy Truck': ['Open Flatbed', 'Side Tipper', 'Box Body', 'Curtain-sider'], // Tautliner is Curtain-sider
    'Extra Heavy': ['Side Tipper', 'Open Flatbed', 'Tote Liner', 'Bulker'] // Side tipper, Flatbed interlink, Tote liner, Bulker
  };

  // Adjust default values when vehicleType changes
  useEffect(() => {
    const list = bodyOptions[vehicleType];
    if (list && list.length > 0) {
      setBodyType(list[0]);
    }

    // Set sample weights based on vehicle class (PDF specs)
    if (vehicleType === 'Light Truck') setWeightTons(2);
    else if (vehicleType === 'Medium Truck') setWeightTons(6);
    else if (vehicleType === 'Heavy Truck') setWeightTons(12);
    else if (vehicleType === 'Extra Heavy') setWeightTons(22);
  }, [vehicleType]);

  // Recalculate Mock FMV suggestions when locations or inputs shift (AI imitation)
  useEffect(() => {
    let multiplier = 1;
    if (vehicleType === 'Light Truck') multiplier = 1200;
    else if (vehicleType === 'Medium Truck') multiplier = 3400;
    else if (vehicleType === 'Heavy Truck') multiplier = 8500;
    else if (vehicleType === 'Extra Heavy') multiplier = 19000;

    // Additional cross-border margin if outside Botswana is guessed
    if (pickup.includes('SADC') || delivery.includes('SADC') || pickup.includes('Durban') || delivery.includes('Durban')) {
      multiplier *= 1.8;
    }

    const lower = Math.round(multiplier * 0.9);
    const upper = Math.round(multiplier * 1.1);

    setFmvLower(lower);
    setFmvUpper(upper);
    setOpeningPrice(Math.round(multiplier));
  }, [vehicleType, pickup, delivery]);

  const handleNext = () => setStep(prev => Math.min(prev + 1, 4));
  const handleBack = () => setStep(prev => Math.max(prev - 1, 1));

  const handlePublish = () => {
    const data: Partial<FreightLoad> = {
      cargoType,
      weightTons,
      vehicleType,
      bodyType,
      pickupLocation: pickup,
      deliveryLocation: delivery,
      earliestPickupDate: pickupDate,
      openingPrice,
      fmvRangeLower: fmvLower,
      fmvRangeUpper: fmvUpper,
      status: 'pending' as const
    };
    onPostLoad(data);
  };

  return (
    <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-6 md:p-8 text-left">
      {/* Wizard Step Progress Header */}
      <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-100 tracking-tight">Book a Truck</h2>
          <p className="text-xs text-slate-450 font-mono">Step {step} of 4: {getStepTitle(step)}</p>
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4].map(s => (
            <div
              key={s}
              className={`w-8 h-1 rounded-full transition-all duration-350 ${
                s <= step ? 'bg-amber-500' : 'bg-slate-850'
              }`}
            />
          ))}
        </div>
      </div>

      {/* QUICK TEMPLATES LOADER (Item #2) */}
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850/60 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5 text-left">
          <span className="text-[9px] font-mono text-amber-500 font-bold uppercase tracking-widest block leading-none">Reuse Settings</span>
          <h4 className="text-xs font-bold text-slate-200">Load Templates</h4>
          <p className="text-[10px] text-slate-500">Quickly reuse cargo specs and routes.</p>
        </div>
        
        <div className="flex items-center gap-2 flex-1 max-w-sm justify-end">
          {templates.length > 0 ? (
            <div className="flex gap-1.5 w-full">
              <select
                value={selectedTemplateId}
                onChange={e => handleSelectTemplate(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 text-slate-200 rounded-xl text-xs focus:border-amber-500 outline-none cursor-pointer"
              >
                <option value="">-- Apply a Template --</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              {selectedTemplateId && (
                <button
                  type="button"
                  onClick={(e) => handleDeleteTemplate(selectedTemplateId, e)}
                  className="px-2.5 py-2 bg-red-400/10 hover:bg-red-400/20 text-red-400 rounded-xl text-[10px] border border-red-500/20 transition cursor-pointer"
                  title="Delete Template"
                >
                  Delete
                </button>
              )}
            </div>
          ) : (
            <div className="text-[10px] text-slate-500 font-mono italic">No templates saved yet</div>
          )}
        </div>
      </div>

      {saveStatus && (
        <div className="mb-4 p-2.5 bg-emerald-500/10 text-emerald-400 text-xs rounded-xl border border-emerald-500/20 text-center animate-pulse">
          {saveStatus}
        </div>
      )}

      {/* STEP 1: Fleet & Cargo Specs */}
      {step === 1 && (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="space-y-2">
            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest">
              Vehicle Capacity Class
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 font-sans">
              {([
                { id: 'Light Truck', payload: '1-3.5t', desc: 'Last-mile / courier' },
                { id: 'Medium Truck', payload: '4-8t', desc: 'FMCG / building mtrls' },
                { id: 'Heavy Truck', payload: '8-15t', desc: 'Mining cons. / timber' },
                { id: 'Extra Heavy', payload: '16-24t', desc: 'Coal & SADC heavy line' }
              ]).map(v => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVehicleType(v.id as any)}
                  className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all outline-none cursor-pointer ${
                    vehicleType === v.id 
                      ? 'border-amber-500 bg-amber-500/10' 
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/30'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-slate-205 block truncate leading-none">{v.id}</span>
                    <span className="text-[10px] font-mono font-bold text-amber-400 mt-2 inline-block bg-amber-500/10 px-1.5 py-0.5 rounded">{v.payload}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-3 block leading-relaxed">{v.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Trailer Body Type
              </label>
              <select
                value={bodyType}
                onChange={e => setBodyType(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none cursor-pointer"
              >
                {bodyOptions[vehicleType].map(opt => (
                  <option key={opt} className="bg-slate-900" value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Specific Material / Cargo Type
              </label>
              <input
                type="text"
                placeholder="e.g. Copper Concentrates, Maize Bags, Cement"
                value={cargoType}
                onChange={e => setCargoType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 text-slate-200 placeholder-slate-600 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
              Net Payload Weight (Metric Tonnes)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0.5"
                max={vehicleType === 'Light Truck' ? 3.5 : vehicleType === 'Medium Truck' ? 8 : vehicleType === 'Heavy Truck' ? 15 : 24}
                step="0.5"
                value={weightTons}
                onChange={e => setWeightTons(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 rounded-lg h-1.5 cursor-pointer"
              />
              <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-550/20 px-3.5 py-1 rounded-lg flex-shrink-0 min-w-[80px] text-center font-mono">
                {weightTons} Tons
              </span>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: SADC Logistics Locations */}
      {step === 2 && (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                SADC Origin Location (Pickup)
              </label>
              <select
                value={pickup}
                onChange={e => setPickup(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none"
              >
                <option value="Gaborone Industrial District" className="bg-slate-900">Gaborone Industrial District</option>
                <option value="Jwaneng Mine, Botswana" className="bg-slate-900">Jwaneng Mine, Botswana</option>
                <option value="Pandi Farm, Kanye" className="bg-slate-900">Pandi Farm, Kanye</option>
                <option value="Francistown Central" className="bg-slate-900">Francistown Central</option>
                <option value="OR Tambo cargo basin, South Africa" className="bg-slate-900">OR Tambo Cargo Basin, South Africa</option>
                <option value="Lusaka Logistics Hub, Zambia" className="bg-slate-900">Lusaka SADC Hub, Zambia</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Destination Address (Deliver)
              </label>
              <select
                value={delivery}
                onChange={e => setDelivery(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none"
              >
                <option value="Francistown West Terminal" className="bg-slate-900">Francistown West Terminal</option>
                <option value="BAMB Silos, Gaborone" className="bg-slate-900">BAMB Silos, Gaborone</option>
                <option value="SDA Hospital, Kanye" className="bg-slate-900">SDA Hospital, Kanye</option>
                <option value="Letlhakane Mine, Botswana" className="bg-slate-900">Letlhakane Mine, Botswana</option>
                <option value="Port of Durban, SADC" className="bg-slate-900">Port of Durban, SADC</option>
                <option value="Copperbelt Mine depot, Zambia" className="bg-slate-900">Copperbelt Depot, Zambia</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
              Earliest Scheduling Date
            </label>
            <input
              type="date"
              value={pickupDate}
              onChange={e => setPickupDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl text-xs sm:text-sm focus:border-amber-500 outline-none"
            />
          </div>
        </div>
      )}

      {/* STEP 3: P2P Opening Quote */}
      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* AI suggested price corridor card */}
          <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 sm:p-5 flex gap-3 text-xs sm:text-sm">
            <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-2 text-left">
              <span className="font-bold text-amber-400 block uppercase tracking-wide font-mono">SADC Live Market Corridor Suggestions</span>
              <p className="text-slate-400 text-xs leading-relaxed">
                Based on historical multi-seasonal demand, current border delays, and a <strong className="text-slate-205">10-12.99% platform broker commission rate</strong> mapped into the carrier's side, our models predict high bid interest if you set your opening price close to:
              </p>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 w-fit">
                <span className="text-[9px] text-slate-500 font-mono block">SUGGESTED CORRIDOR</span>
                <span className="text-lg font-black font-sans text-amber-500 block">
                  P{fmvLower.toLocaleString()} - P{fmvUpper.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
              Your Opening Offer (BWP)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-405 font-bold">P</span>
              <input
                type="number"
                min="100"
                value={openingPrice}
                onChange={e => setOpeningPrice(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm sm:text-base font-black text-slate-100 outline-none focus:border-amber-500"
              />
            </div>
            
            {openingPrice < fmvLower && (
              <div className="mt-2.5 flex items-center gap-1.5 bg-red-500/10 text-red-400 text-[11px] p-2.5 rounded-lg border border-red-500/20">
                <BadgeAlert className="w-4 h-4 flex-shrink-0" />
                <span>Offer lies below the predicted FMV anchor. Transits might experience extended bid delays.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 4: Summary & Compliance Confirm */}
      {step === 4 && (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-slate-950 rounded-2xl p-5 sm:p-6 border border-slate-850 text-xs sm:text-sm space-y-3.5 text-left">
            <h4 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2 uppercase font-mono tracking-wider">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Confirm Transport Task
            </h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-500 font-mono block text-[9px] uppercase">CARGO DESCR</span>
                <span className="font-semibold text-slate-300">{cargoType}</span>
              </div>
              <div>
                <span className="text-slate-500 font-mono block text-[9px] uppercase">CAPACITY DETAILS</span>
                <span className="font-semibold text-slate-300">{vehicleType} ({bodyType})</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 font-mono block text-[9px] uppercase">ROUTE ORIGIN</span>
                <span className="font-semibold text-slate-300">{pickup}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 font-mono block text-[9px] uppercase">ROUTE DESTINATION</span>
                <span className="font-semibold text-slate-300">{delivery}</span>
              </div>
              <div>
                <span className="text-slate-500 font-mono block text-[9px] uppercase">Earliest Departure</span>
                <span className="font-semibold text-slate-300">{pickupDate}</span>
              </div>
              <div>
                <span className="text-slate-505 font-mono block text-[9px] uppercase">OPENING BID</span>
                <span className="font-bold text-amber-400">P{openingPrice.toLocaleString()} BWP</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/10 bg-amber-500/5 p-4 text-[11px] text-slate-400 leading-relaxed space-y-1.5 text-left">
            <span className="text-amber-400 font-bold block uppercase font-mono tracking-wider">Compliance Attestation</span>
            <p>
              By booking this transport task, I declare complying with DRTS guidelines and certifying the cargo matches environmental safety indices. Custody funds will be held in zero-trust LoadMate escrow prior to transport.
            </p>
          </div>

          {/* SAVE CURRENT LOAD AS TEMPLATE */}
          <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 sm:p-5 text-left space-y-3.5 mt-4">
            <div>
              <span className="text-[9px] font-mono text-amber-500 font-bold block uppercase leading-none">Instant Blueprint Archive</span>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono mt-1">Save current configuration as template</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Preserve payload dimensions, vehicle constraints, and target pricing coordinates for instant one-click dispatch templates.
            </p>
            <form onSubmit={handleSaveTemplate} className="flex gap-2">
              <input
                type="text"
                required
                maxLength={40}
                placeholder="Template name, e.g. Daily Coal Kanye to Gabs"
                value={saveTemplateName}
                onChange={e => setSaveTemplateName(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-slate-900 text-slate-200 placeholder-slate-650 border border-slate-800 rounded-xl text-xs focus:border-amber-500 outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs shrink-0 cursor-pointer transition-all border border-amber-550/20"
              >
                Save Template
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Button Controls */}
      <div className="mt-8 pt-5 border-t border-slate-800 flex items-center justify-between">
        {step > 1 ? (
          <button
            type="button"
            onClick={handleBack}
            className="py-2.5 px-4 border border-slate-800 hover:bg-slate-850 text-slate-400 font-medium rounded-xl text-xs flex items-center gap-1.5 transition-all outline-none cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            className="py-2.5 px-5 bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all outline-none ml-auto cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePublish}
            className="py-2.5 px-6 bg-amber-500 hover:bg-amber-450 text-slate-950 font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all outline-none ml-auto cursor-pointer"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Book a truck</span>
          </button>
        )}
      </div>
    </div>
  );
}

function getStepTitle(s: number) {
  switch (s) {
    case 1: return 'Fleet Specifications';
    case 2: return 'SADC Map Routing';
    case 3: return 'Opening Quote Valuation';
    case 4: return 'Manifest Certification';
    default: return '';
  }
}
