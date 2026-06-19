import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { InvoiceDoc } from '../types';
import { 
  FileText, 
  Search, 
  Filter, 
  Camera, 
  CheckCircle, 
  X, 
  AlertCircle,
  Download,
  ShieldCheck,
  Eye,
  RefreshCw,
  XCircle,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';

export default function DocumentVault() {
  const [docs, setDocs] = useState<InvoiceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCamDocId, setActiveCamDocId] = useState<string | null>(null);
  const [cameraFlash, setCameraFlash] = useState(false);
  const [isPhotoCaptured, setIsPhotoCaptured] = useState(false);

  // Advanced AI simulator variables
  const [imageQuality, setImageQuality] = useState<'high' | 'blurry' | 'cropped'>('high');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiAnalysisStep, setAiAnalysisStep] = useState<string>('');
  const [aiFeedback, setAiFeedback] = useState<{
    legibility: { status: 'pass' | 'fail' | 'pending'; score: number; desc: string };
    borders: { status: 'pass' | 'fail' | 'pending'; score: number; desc: string };
    stamps: { status: 'pass' | 'fail' | 'pending'; score: number; desc: string };
  }>({
    legibility: { status: 'pending', score: 0, desc: 'Awaiting image input' },
    borders: { status: 'pending', score: 0, desc: 'Awaiting image input' },
    stamps: { status: 'pending', score: 0, desc: 'Awaiting image input' }
  });

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    const data = await apiService.getDocs();
    setDocs(data);
    setLoading(false);
  };

  const capturePhoto = () => {
    setCameraFlash(true);
    setAiAnalyzing(true);
    setIsPhotoCaptured(true);
    
    setTimeout(() => {
      setCameraFlash(false);
    }, 150);

    // Trigger sequential AI processing simulations
    setAiAnalysisStep('Geometric Edge Alignment Audit...');
    setAiFeedback({
      legibility: { status: 'pending', score: 0, desc: 'Analyzing character sharpness...' },
      borders: { status: 'pending', score: 0, desc: 'Analyzing paper boundaries...' },
      stamps: { status: 'pending', score: 0, desc: 'Scanning official regulatory prints...' }
    });

    setTimeout(() => {
      // Step 1: Borders
      if (imageQuality === 'cropped') {
        setAiFeedback(prev => ({
          ...prev,
          borders: { status: 'fail', score: 48, desc: 'Warning: Boundary cropped. Document edges cut off from view.' }
        }));
        setAiAnalysisStep('Geometric Audit Failed - Aborting.');
        setAiAnalyzing(false);
        return;
      } else {
        setAiFeedback(prev => ({
          ...prev,
          borders: { status: 'pass', score: 98, desc: 'Confidence 98%: All document corners aligned within frame.' }
        }));
      }

      setAiAnalysisStep('Character Sharpness & OCR Scan...');
      setTimeout(() => {
        // Step 2: Legibility
        if (imageQuality === 'blurry') {
          setAiFeedback(prev => ({
            ...prev,
            legibility: { status: 'fail', score: 55, desc: 'Warning: Blurry text. Unfocused camera lens or low lighting.' }
          }));
          setAiAnalysisStep('OCR Legibility Audit Failed - Aborting.');
          setAiAnalyzing(false);
          return;
        } else {
          setAiFeedback(prev => ({
            ...prev,
            legibility: { status: 'pass', score: 96, desc: 'Confidence 96%: OCR deciphered clean text tokens.' }
          }));
        }

        setAiAnalysisStep('Verifying Official Stamp Seals...');
        setTimeout(() => {
          // Step 3: Stamp
          setAiFeedback(prev => ({
            ...prev,
            stamps: { status: 'pass', score: 94, desc: 'Passed: Botswana DRTS Ex-Ante Hologram Seal verified.' }
          }));
          setAiAnalysisStep('SADC AI Quality & Security Audits Complete');
          setAiAnalyzing(false);
        }, 1100);

      }, 1100);

    }, 1100);
  };

  const verifyDoc = async (id: string) => {
    await apiService.updateDocStatus(id, 'Validated');
    loadDocs();
    setActiveCamDocId(null);
    setIsPhotoCaptured(false);
  };

  const exportAsPDF = (doc: InvoiceDoc) => {
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Elegant digital watermark/header decoration
    pdf.setFillColor(7, 7, 7); // Rich charcoal black header bar
    pdf.rect(0, 0, 210, 42, 'F');

    // Title
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('Helvetica', 'bold');
    pdf.setFontSize(20);
    pdf.text('SADC LOGISTICS COMMAND GATEWAY', 15, 18);

    pdf.setFont('Helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(150, 150, 150);
    pdf.text('SECURED ELECTRONIC LEDGER ARCHIVE • SADC TRANSIT TREATY 2026', 15, 25);
    
    // Cryptographic seal hash
    const fakeHash = '0x' + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');
    pdf.setFont('Courier', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(255, 192, 67); // Gold accent
    pdf.text(`ROUTING ENVELOPE SEAL: ${fakeHash.substring(0, 24).toUpperCase()}...`, 15, 32);

    // Section 1: Document metadata
    pdf.setTextColor(30, 30, 30);
    pdf.setFont('Helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.text('METADATA & COMPLIANCE STATS', 15, 55);

    pdf.setLineWidth(0.25);
    pdf.setDrawColor(220, 220, 220);
    pdf.line(15, 58, 195, 58);

    pdf.setFont('Helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(110, 110, 110);
    pdf.text('Document Title:', 15, 68);
    pdf.text('Registry Category:', 15, 76);
    pdf.text('SADC Index ID:', 15, 84);
    pdf.text('Dossier File Size:', 15, 92);
    pdf.text('SADC Archive Date:', 15, 100);
    pdf.text('Verification Status:', 15, 108);

    pdf.setTextColor(10, 10, 10);
    pdf.setFont('Helvetica', 'bold');
    pdf.text(String(doc.title), 65, 68);
    pdf.text(String(doc.category), 65, 76);
    pdf.text(String(doc.id), 65, 84);
    pdf.text(String(doc.size), 65, 92);
    pdf.text(String(doc.date), 65, 100);
    
    if (doc.status === 'Validated') {
      pdf.setTextColor(71, 178, 117); // Green
      pdf.text('VERIFIED & AUDITED (OCR 100%)', 65, 108);
    } else {
      pdf.setTextColor(255, 192, 67); // Gold / Pending
      pdf.text('COMPLIANCE REVIEW PENDING', 65, 108);
    }

    // Section 2: Escrow summary
    pdf.setTextColor(30, 30, 30);
    pdf.setFont('Helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.text('ESCROW SYSTEM DISBURSEMENT SUMMARY', 15, 125);
    pdf.setDrawColor(220, 220, 220);
    pdf.line(15, 128, 195, 128);

    // Dynamic mock prices based on the doc id
    const hashVal = doc.id.split('-').pop() || '101';
    const parsedNum = parseInt(hashVal) || 120;
    const baseValuation = (parsedNum * 950).toLocaleString();
    const escrowAmount = (parsedNum * 95).toLocaleString();

    pdf.setFont('Helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(110, 110, 110);
    pdf.text('Consignment Valuation:', 15, 138);
    pdf.text('Locked Escrow Funds:', 15, 146);
    pdf.text('Milestone Trigger condition:', 15, 154);
    pdf.text('SADC Customs Fee:', 15, 162);
    pdf.text('Disbursement Status:', 15, 170);

    pdf.setTextColor(10, 10, 10);
    pdf.setFont('Helvetica', 'bold');
    pdf.text(`P ${baseValuation}.00 BWP`, 65, 138);
    pdf.text(`P ${escrowAmount}.00 BWP`, 65, 146);
    pdf.text('Milestone Gate 4: Proof of Delivery (PoD) Verification Check', 65, 154);
    pdf.text('P 450.00 BWP (Exempt under CoO certification)', 65, 162);

    if (doc.status === 'Validated') {
      pdf.setFillColor(230, 246, 236); // Light green background
      pdf.rect(64, 166, 42, 6, 'F');
      pdf.setTextColor(71, 178, 117); // Green text
      pdf.setFontSize(8.5);
      pdf.text('RELEASED TO CARRIER', 66.5, 170.2);
    } else {
      pdf.setFillColor(255, 248, 229); // Light yellow background
      pdf.rect(64, 166, 42, 6, 'F');
      pdf.setTextColor(217, 119, 6); // Dark orange text
      pdf.setFontSize(8.5);
      pdf.text('LOCKED IN LEDGER ESCROW', 65.5, 170.2);
    }

    // Cryptographic Seal Box
    pdf.setFillColor(248, 249, 250);
    pdf.rect(15, 192, 180, 48, 'F');
    pdf.setDrawColor(218, 224, 233);
    pdf.rect(15, 192, 180, 48, 'S');

    pdf.setFont('Courier', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 110, 125);
    pdf.text('DECENTRALIZED MULTISIG VALIDATION PROOF', 20, 199);

    pdf.setFont('Courier', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(120, 130, 144);
    pdf.text(`TRANSACTION HASH: ${fakeHash.toUpperCase()}`, 20, 206);
    pdf.text(`DECENTRALIZED BLOCK NODE: BLOCK-INDEX-#${904000 + parsedNum}`, 20, 212);
    pdf.text('SECURED VIA BIOMETRIC SEED KEY MATCHING PROTOCOL v1.8', 20, 218);
    pdf.text('SYSTEM HARDWARE SIGN-OFF: SADC GATEWAY COUPLER ENGINE', 20, 224);
    
    pdf.setFont('Courier', 'bold');
    pdf.setFillColor(240, 240, 240);
    pdf.setTextColor(40, 40, 40);
    pdf.text('LEDGER VERBALITY: [ SIGNED AND CONFIRMED BY SADC LEDGER CONTROL ]', 20, 232);

    // Footer
    pdf.setFont('Helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(170, 170, 170);
    pdf.text('This PDF document represents an authenticated, legally binding copy of a digital dossier archived across SADC member states.', 15, 272);
    pdf.text('Authorized print copy. Tampering or altering this registry copy yields instant border-crossing bans and escrow liquidations.', 15, 277);

    // Save
    pdf.save(`Verified_SADC_${doc.id}.pdf`);

    // Dispatch toast
    const event = new CustomEvent('app-toast', {
      detail: {
        message: 'Signed PDF Exported',
        type: 'success',
        description: `Verified dossier and escrow summaries exported successfully for ${doc.id}.`
      }
    });
    window.dispatchEvent(event);
  };

  if (loading) return <div className="p-10 text-center text-zinc-500 animate-pulse font-mono">Decryption in progress...</div>;


  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
            <span className="w-2 h-8 bg-[#FFC043] rounded-full" />
            Operational Vault
          </h2>
          <p className="text-sm text-zinc-500 mt-1">Legally binding manifest dossiers & electronic clearance proofs</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">Storage Usage</p>
              <p className="text-sm font-mono text-zinc-300">1.8 / 10 GB</p>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-zinc-900 border-t-[#222] flex items-center justify-center">
              <span className="text-[10px] font-bold text-zinc-500">18%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-zinc-950/50 p-3 rounded-2xl border border-zinc-900">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
          <input 
            type="text" 
            placeholder="Search manifest by ID, name or route..." 
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 text-xs focus:border-[#276EF1]/50 outline-none transition"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-zinc-400 hover:text-white transition">
          <Filter className="w-4 h-4" />
          Filter: All Documents
        </button>
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {docs.map(doc => (
          <div 
            key={doc.id} 
            className={`bg-zinc-950/40 border p-5 rounded-2xl transition-all duration-300 hover:shadow-2xl ${
              doc.status === 'Validated' ? 'border-zinc-900 hover:border-[#47B275]/30' : 'border-[#FFC043]/20 hover:border-[#FFC043]/40'
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                doc.category === 'Invoice' ? 'bg-amber-500/10 text-amber-500' : 
                doc.category === 'POD' ? 'bg-[#276EF1]/10 text-[#276EF1]' : 'bg-purple-500/10 text-purple-500'
              }`}>
                {doc.category === 'Invoice' ? <FileText /> : doc.category === 'POD' ? <ShieldCheck /> : <Eye />}
              </div>
              
              <div className={`px-2.5 py-1 rounded-lg text-[9px] font-mono font-black uppercase tracking-widest ${
                doc.status === 'Validated' ? 'bg-[#47B275]/10 text-[#47B275]' : 'bg-[#FFC043]/10 text-[#FFC043]'
              }`}>
                {doc.status}
              </div>
            </div>

            <h3 className="text-sm font-bold text-white truncate mb-1">{doc.title}</h3>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[10px] text-zinc-600 font-mono">{doc.id}</span>
              <span className="text-zinc-800">•</span>
              <span className="text-[10px] text-zinc-600 font-mono">{doc.size}</span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-900">
              <div className="text-[10px] text-zinc-500">
                <p className="uppercase tracking-widest text-[8px] font-bold text-zinc-700">Archived on</p>
                {doc.date}
              </div>
              
              <div className="flex items-center gap-2">
                {doc.status === 'Pending' && (
                  <button 
                    onClick={() => setActiveCamDocId(doc.id)}
                    className="p-2 bg-[#276EF1]/10 text-[#276EF1] rounded-lg border border-[#276EF1]/20 hover:bg-[#276EF1]/20 transition cursor-pointer"
                    title="Simulate Camera Verification"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                )}
                <button 
                  onClick={() => exportAsPDF(doc)}
                  className="px-3 py-1.5 bg-[#47B275]/10 text-[#47B275] border border-[#47B275]/20 rounded-lg hover:bg-[#47B275]/20 hover:text-white text-[10px] font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
                  title="Export signed PDF (with Escrow Summary)"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Export Signed PDF</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Camera Simulator Modal */}
      <AnimatePresence>
        {activeCamDocId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setActiveCamDocId(null);
                setIsPhotoCaptured(false);
              }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#070707] border border-zinc-800 w-full max-w-xl rounded-[2.5rem] overflow-hidden relative shadow-2xl p-8"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-black text-white">Proof of Delivery (PoD) Camera Audit</h2>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-mono mt-1 font-bold">SwiftLoad AI-AGENT VALIDATOR</p>
                </div>
                <button 
                  onClick={() => {
                    setActiveCamDocId(null);
                    setIsPhotoCaptured(false);
                  }}
                  className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quality Preset Controls Before Capture */}
              {!isPhotoCaptured && (
                <div className="mb-5 bg-zinc-950 p-4 rounded-2xl border border-zinc-900">
                  <span className="text-[9px] text-zinc-400 font-mono font-bold uppercase tracking-wider block mb-2 text-left">
                    Simulate Camera Quality Preset
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setImageQuality('high')}
                      className={`py-2 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition ${
                        imageQuality === 'high' 
                          ? 'bg-[#276EF1] text-white' 
                          : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      Perfect Focus
                    </button>
                    <button
                      onClick={() => setImageQuality('blurry')}
                      className={`py-2 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition ${
                        imageQuality === 'blurry' 
                          ? 'bg-amber-600/20 text-amber-500 border border-amber-600/30' 
                          : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      Blurry / Low Light
                    </button>
                    <button
                      onClick={() => setImageQuality('cropped')}
                      className={`py-2 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition ${
                        imageQuality === 'cropped' 
                          ? 'bg-rose-950/40 text-rose-450 border border-rose-900/30' 
                          : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      Borders Cropped
                    </button>
                  </div>
                </div>
              )}

              {/* Viewport Area */}
              <div className="relative aspect-video bg-zinc-950 rounded-3xl border-2 border-zinc-800 overflow-hidden group">
                {cameraFlash && <div className="absolute inset-0 bg-white z-50 animate-out fade-out duration-200" />}
                
                {!isPhotoCaptured ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-6 relative">
                    {/* Viewfinder Overlay */}
                    <div className="absolute inset-8 border border-[#276EF1]/20 pointer-events-none">
                      <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-[#276EF1]" />
                      <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-[#276EF1]" />
                      <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-[#276EF1]" />
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-[#276EF1]" />
                      
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 border border-[#276EF1]/10 rounded-full flex items-center justify-center">
                          <div className="w-20 h-20 border-2 border-dashed border-[#276EF1]/20 rounded-full animate-spin-slow" />
                        </div>
                      </div>
                    </div>

                    {/* Simulated live video text or PoD blueprint representation */}
                    <div className="text-center font-mono opacity-25 select-none pointer-events-none">
                      <p className="text-[10px]">-- CAMERA TRANSMISSION ACTIVE --</p>
                      <p className="text-[8px] mt-1">[SADC TRANSIT AGREEMENT CODE-128 DOCUMENT DETECTED]</p>
                    </div>

                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em] bg-black/60 px-4 py-2 rounded-full border border-zinc-900 border-dashed">
                      Align document edges with grid
                    </p>
                    
                    <button 
                      onClick={capturePhoto}
                      className="w-16 h-16 rounded-full bg-white p-1 shadow-2xl active:scale-95 transition-transform group shadow-[#276EF1]/20 cursor-pointer text-zinc-900 flex items-center justify-center font-extrabold"
                    >
                      <div className="w-full h-full rounded-full border-4 border-zinc-200 flex items-center justify-center bg-zinc-950 text-white">
                        <Camera className="w-5 h-5 text-zinc-400" />
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center bg-[#070707] relative px-4 text-left">
                    {/* Animated Scanning Bar during active analysis */}
                    {aiAnalyzing && (
                      <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#276EF1] to-transparent animate-bounce w-full shadow-lg shadow-blue-500" style={{ top: '35%' }} />
                    )}

                    <div className="w-full space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                        <span className="text-[9px] font-mono text-[#276EF1] font-black uppercase tracking-wider">
                          {aiAnalyzing ? '📡 AI Processing Active' : '📋 AI Verification Results'}
                        </span>
                        <span className="text-[9px] font-mono text-zinc-500">
                          {imageQuality === 'high' ? 'High Res Setup' : imageQuality === 'blurry' ? 'Blurry / Unfocused' : 'Cropped Borders'}
                        </span>
                      </div>

                      {aiAnalyzing ? (
                        <div className="py-6 text-center space-y-3">
                          <RefreshCw className="w-7 h-7 text-[#276EF1] animate-spin mx-auto" />
                          <p className="text-xs font-bold text-white uppercase tracking-wider">{aiAnalysisStep}</p>
                          <p className="text-[9px] text-[#FFC043] font-mono uppercase tracking-[0.2em]">Executing computer union OCR filters...</p>
                        </div>
                      ) : (
                        <div className="space-y-2.5 font-mono text-[10px]">
                          {/* Segment 1: Borders */}
                          <div className="flex justify-between items-start bg-zinc-950 p-2.5 rounded-xl border border-zinc-900/50">
                            <div>
                              <p className="font-bold text-white uppercase">Step 1: Edge & Boundary Match</p>
                              <p className="text-[9px] text-zinc-550 mt-0.5 leading-normal">{aiFeedback.borders.desc}</p>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                              aiFeedback.borders.status === 'pass' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-450'
                            }`}>
                              {aiFeedback.borders.status === 'pass' ? 'PASS' : 'FAIL'}
                            </span>
                          </div>

                          {/* Segment 2: Legibility */}
                          {aiFeedback.borders.status === 'pass' && (
                            <div className="flex justify-between items-start bg-zinc-950 p-2.5 rounded-xl border border-zinc-900/50">
                              <div>
                                <p className="font-bold text-white uppercase">Step 2: Contrast & Text Legibility</p>
                                <p className="text-[9px] text-zinc-550 mt-0.5 leading-normal">{aiFeedback.legibility.desc}</p>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                                aiFeedback.legibility.status === 'pass' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-450'
                              }`}>
                                {aiFeedback.legibility.status === 'pass' ? 'PASS' : 'FAIL'}
                              </span>
                            </div>
                          )}

                          {/* Segment 3: Stamps */}
                          {aiFeedback.borders.status === 'pass' && aiFeedback.legibility.status === 'pass' && (
                            <div className="flex justify-between items-start bg-zinc-950 p-2.5 rounded-xl border border-zinc-900/50">
                              <div>
                                <p className="font-bold text-white uppercase">Step 3: Official Authority Stamp Verification</p>
                                <p className="text-[9px] text-zinc-550 mt-0.5 leading-normal">{aiFeedback.stamps.desc}</p>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                                aiFeedback.stamps.status === 'pass' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-450'
                              }`}>
                                {aiFeedback.stamps.status === 'pass' ? 'PASS' : 'PENDING'}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Controls After Capture is complete */}
              {isPhotoCaptured && !aiAnalyzing && (
                <div className="mt-6 flex gap-4 pt-4 border-t border-zinc-900">
                  <button 
                    onClick={() => setIsPhotoCaptured(false)}
                    className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white text-xs font-black rounded-xl uppercase tracking-widest border border-zinc-800 transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retake Photo</span>
                  </button>

                  {/* Disable Commit button if any AI checks failed */}
                  {(aiFeedback.borders.status === 'fail' || aiFeedback.legibility.status === 'fail') ? (
                    <div className="flex-1 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-xl text-center flex items-center justify-center gap-1">
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span className="text-[9px] font-mono font-black text-rose-450 uppercase tracking-wider">AI Quality Rejection</span>
                    </div>
                  ) : (
                    <button 
                      onClick={() => verifyDoc(activeCamDocId!)}
                      className="flex-1 py-2.5 bg-[#47B275] text-white text-xs font-black rounded-xl uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition cursor-pointer"
                    >
                      Commit to Vault
                    </button>
                  )}
                </div>
              )}

              <div className="mt-8 flex items-start gap-4 p-4 bg-zinc-950/50 rounded-2xl border border-zinc-900 text-left">
                <AlertCircle className="w-5 h-5 text-[#FFC043] shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Security Notice</h4>
                  <p className="text-[10px] text-zinc-600 leading-relaxed">
                    This capture simulation mimics our on-device SADC Gateway agent. Real captures utilize biometric seed matching and GPS geofencing to prevent documentary spoofing.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
