import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  UserCheck, 
  Receipt, 
  Search, 
  SlidersHorizontal, 
  Download, 
  Clock, 
  Play, 
  CheckCircle, 
  Database, 
  Cpu, 
  ArrowRight, 
  Briefcase, 
  User, 
  Sparkles,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { FreightLoad, UserProfile } from '../types';

interface TheArchiveProps {
  loads: FreightLoad[];
  userProfile: UserProfile | null;
}

interface DocumentItem {
  id: string;
  type: 'invoice' | 'delivery_note' | 'contact';
  title: string;
  refCode: string;
  associatedTask: string;
  amountBwp?: number;
  contactName?: string;
  companyName?: string;
  role?: string;
  phone?: string;
  timestamp: string;
  status: 'verified' | 'pending' | 'signed' | 'completed';
  auditorVerified: boolean;
}

export default function TheArchive({ loads, userProfile }: TheArchiveProps) {
  // Dual-view switch: 'domestic' (simple list) or 'commercial' (dense filterable data table)
  const [viewMode, setViewMode] = useState<'domestic' | 'commercial'>('domestic');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'invoice' | 'delivery_note' | 'contact'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending' | 'completed'>('all');

  // Asynchronous generation simulation states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);
  const [selectedLoadForPdf, setSelectedLoadForPdf] = useState<string>('');
  const [generatedPdfToken, setGeneratedPdfToken] = useState<string | null>(null);

  // Derive Archive documents based on real state plus pre-populated compliance defaults
  const archiveDocs = useMemo<DocumentItem[]>(() => {
    const list: DocumentItem[] = [
      // Mock historical contacts/invoices for high fidelity
      {
        id: 'doc-inv-99021',
        type: 'invoice',
        title: 'Ex-Ante Cargo Clearing Fee',
        refCode: 'INV-2026-99021',
        associatedTask: 'Botswana Salt Ash Transit',
        amountBwp: 14500,
        timestamp: '2026-05-28T09:15:00Z',
        status: 'verified',
        auditorVerified: true
      },
      {
        id: 'doc-note-44119',
        type: 'delivery_note',
        title: 'SADC Cleared Delivery Receipt',
        refCode: 'POD-2026-44119',
        associatedTask: 'Jwaneng Diamond Concentrate',
        timestamp: '2026-05-30T16:40:00Z',
        status: 'signed',
        auditorVerified: true
      },
      {
        id: 'doc-con-001',
        type: 'contact',
        title: 'Botswana Road Transport Safety Rep',
        refCode: 'CON-BOTS-DRTS',
        associatedTask: 'Regulatory SADC Liaison',
        contactName: 'Thabo Motsumi',
        companyName: 'DRTS Gaborone Headquarters',
        role: 'Chief Safety Auditor',
        phone: '+267 3901 2291',
        timestamp: '2026-05-15T12:00:00Z',
        status: 'verified',
        auditorVerified: true
      }
    ];

    // Map active/completed Transport Tasks from live database into structured invoices & delivery notes
    loads.forEach((load, idx) => {
      // 1. Invoice Record
      list.push({
        id: `doc-inv-${load.loadId}`,
        type: 'invoice',
        title: `Service Invoice: ${load.cargoType}`,
        refCode: `BWP-INV-${load.loadId.toUpperCase()}`,
        associatedTask: `${load.pickupLocation} to ${load.deliveryLocation}`,
        amountBwp: load.agreedPrice || load.openingPrice,
        timestamp: load.createdAt,
        status: load.status === 'confirmed' || load.status === 'delivered' ? 'completed' : 'pending',
        auditorVerified: load.status === 'confirmed'
      });

      // 2. Delivery Note Record
      if (load.status === 'delivered' || load.status === 'confirmed' || load.podPhotoUrl) {
        list.push({
          id: `doc-pod-${load.loadId}`,
          type: 'delivery_note',
          title: `Delivery Note (POD): ${load.cargoType}`,
          refCode: `DEL-NOTE-${load.loadId.toUpperCase()}`,
          associatedTask: `${load.pickupLocation} to ${load.deliveryLocation}`,
          timestamp: load.podVerifiedAt || load.updatedAt,
          status: 'signed',
          auditorVerified: load.status === 'confirmed'
        });
      }
    });

    return list;
  }, [loads]);

  // Combined Searching & Filtering for fast table views
  const filteredDocs = useMemo(() => {
    return archiveDocs.filter(doc => {
      const matchesSearch = 
        doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.refCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.associatedTask.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (doc.contactName && doc.contactName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (doc.companyName && doc.companyName.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesType = typeFilter === 'all' ? true : doc.type === typeFilter;
      const matchesStatus = statusFilter === 'all' ? true : doc.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [archiveDocs, searchTerm, typeFilter, statusFilter]);

  // Simulate Asynchronous PDF template compiling queue
  const triggerAsynchronousPdfGeneration = (loadId: string) => {
    if (!loadId) return;
    const target = loads.find(l => l.loadId === loadId);
    if (!target) return;

    setIsGenerating(true);
    setGenerationStep(1);
    setGeneratedPdfToken(null);
    setGenerationLogs(['[Queue Controller] Push Transport Task event to indexer queue...']);

    // Step-by-step pipeline logging
    setTimeout(() => {
      setGenerationStep(2);
      setGenerationLogs(prev => [
        ...prev,
        `[Template Engine] Selected React-PDF Handlebars template: "SADC-Standard-Commercial-Invoice-v2"`,
        `[Relational DB] Pulling active records for validation (Task ID: ${target.loadId})`,
        `[Relational DB] Primary Index query succeeded. Escrow hash: ${target.escrowReference || 'N/A'}`
      ]);
    }, 850);

    setTimeout(() => {
      setGenerationStep(3);
      setGenerationLogs(prev => [
        ...prev,
        `[Virtual Worker] Compiling document geometry metadata...`,
        `[Virtual Worker] Injected variables: BWP ${target.agreedPrice || target.openingPrice}, Cargo: "${target.cargoType}"`
      ]);
    }, 1800);

    setTimeout(() => {
      setGenerationStep(4);
      setGenerationLogs(prev => [
        ...prev,
        `[Crypto Service] Sign with private seal of LoadMate Pty Ltd`,
        `[Document Cache] PDF compiled successfully (Size: 144 KB). Stored with relational index.`
      ]);
      setGeneratedPdfToken(`PDF-TOKEN-COMPLETED-2026-${Math.floor(Math.random() * 90000 + 10000)}`);
      setIsGenerating(false);
    }, 2800);
  };

  // Export filtered invoices and delivery notes to CSV for accounting purposes
  const handleDownloadCsv = () => {
    // Filter specifically to invoices and delivery notes from our current active filtered slice
    const targets = filteredDocs.filter(d => d.type === 'invoice' || d.type === 'delivery_note');
    
    if (targets.length === 0) {
      alert("No invoices or delivery notes matching the current filters were found to download.");
      return;
    }

    // Prepare CSV Content
    const headers = [
      'Document ID',
      'Document Type',
      'Reference Code',
      'Document Title',
      'Associated Task Context',
      'Total Amount (BWP)',
      'Date Created/Modified',
      'Compliance Status',
      'Auditor Verified'
    ];

    const convertToCsvCell = (val?: string | number | boolean) => {
      if (val === undefined || val === null) return '""';
      const str = String(val);
      // Escape dual quotes
      return `"${str.replace(/"/g, '""')}"`;
    };

    const csvLines = [
      headers.join(','),
      ...targets.map(doc => {
        return [
          convertToCsvCell(doc.id),
          convertToCsvCell(doc.type),
          convertToCsvCell(doc.refCode),
          convertToCsvCell(doc.title),
          convertToCsvCell(doc.associatedTask),
          convertToCsvCell(doc.amountBwp),
          convertToCsvCell(doc.timestamp),
          convertToCsvCell(doc.status),
          convertToCsvCell(doc.auditorVerified ? 'YES' : 'NO')
        ].join(',');
      })
    ];

    const csvContent = csvLines.join('\n');
    
    // Download File
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const formattedDate = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `SADC_Accounting_Filtered_Export_${formattedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* Banner Section */}
      <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-6 sm:p-8 text-left relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#0abab5]/5 rounded-full filter blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#0abab5]/10 border border-[#0abab5]/20 rounded-full text-[#0abab5] text-xs font-mono font-bold">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>VISION 2031 SYSTEM SUITE</span>
            </div>
            <h2 className="text-3xl font-medium tracking-tight text-white font-serif">
              The Archive <span className="font-serif italic text-zinc-400 font-light normal-case">Document Center</span>
            </h2>
            <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
              Consolidated ex-ante compliance logs, invoices, and digital Delivery Notes. Configured with a responsive interface to serve both family-size domestic users and heavy audit industrial clients.
            </p>
          </div>

          {/* Dual-View Mode Switcher button bar */}
          <div className="bg-[#050505] p-1 border border-zinc-800 rounded-xl flex items-center shrink-0">
            <button
              onClick={() => setViewMode('domestic')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all outline-none cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'domestic' 
                  ? 'bg-[#0abab5] text-black shadow-md' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Domestic View</span>
            </button>
            <button
              onClick={() => setViewMode('commercial')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all outline-none cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'commercial' 
                  ? 'bg-[#0abab5] text-black shadow-md' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Commercial Audit View</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
        
        {/* Left main area: Dual-view client records (col-span 8) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Filters Bar: Only rendering complex parameters on Commercial view */}
          <div className="bg-[#121212] border border-zinc-850 p-4 rounded-xl flex flex-col sm:flex-row gap-3.5 items-center justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-550" />
              <input
                type="text"
                placeholder="Search archive..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-black border border-zinc-bold rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-[#0abab5]"
              />
            </div>

            <div className="flex gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap justify-end">
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value as any)}
                className="px-3 py-2 bg-black text-xs text-zinc-300 border border-zinc-800 rounded-xl outline-none focus:border-[#0abab5] cursor-pointer"
              >
                <option value="all">All Documents</option>
                <option value="invoice">Invoices</option>
                <option value="delivery_note">Delivery Notes</option>
                <option value="contact">Contacts</option>
              </select>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 bg-black text-xs text-zinc-300 border border-zinc-800 rounded-xl outline-none focus:border-[#0abab5] cursor-pointer animate-fade-in"
              >
                <option value="all">All Statuses</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>

              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold font-mono rounded-xl flex items-center justify-center gap-1.5 transition-all outline-none"
                title="Export current filtered list of Invoices and Delivery Notes to CSV"
              >
                <Download className="w-3.5 h-3.5 text-slate-950" />
                <span>Download CSV</span>
              </button>
            </div>
          </div>

          {/* Dynamic Dual-View List Area */}
          <div className="min-h-[400px]">
            {filteredDocs.length === 0 ? (
              <div className="bg-[#121212]/30 border border-zinc-850 rounded-2xl py-20 px-6 text-center space-y-3">
                <FileText className="w-10 h-10 text-zinc-700 mx-auto" />
                <h4 className="text-sm font-bold text-zinc-300 font-serif">No Records Found</h4>
                <p className="text-xs text-zinc-500 leading-relaxed font-sans max-w-sm mx-auto">
                  Adjust filters or register new ex-ante Transports to generate digital delivery papers and audit structures.
                </p>
              </div>
            ) : viewMode === 'domestic' ? (
              /* DOMESTIC USER VIEW: Simple elements, large lists, helpful labels, friendly actions */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDocs.map((doc) => (
                  <div 
                    key={doc.id}
                    className="p-5 bg-[#121212] border border-zinc-900 rounded-2xl hover:border-zinc-800 transition-all text-left space-y-4 shadow-sm group"
                  >
                    <div className="flex items-center justify-between">
                      {/* Badge indicator */}
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium ${
                        doc.type === 'invoice' 
                          ? 'bg-[#0abab5]/15 text-[#0abab5]' 
                          : doc.type === 'delivery_note'
                            ? 'bg-amber-500/10 text-amber-550'
                            : 'bg-zinc-800 text-zinc-300'
                      }`}>
                        {doc.type === 'invoice' && <Receipt className="w-3 h-3" />}
                        {doc.type === 'delivery_note' && <FileText className="w-3 h-3" />}
                        {doc.type === 'contact' && <UserCheck className="w-3 h-3" />}
                        <span className="capitalize">{doc.type.replace('_', ' ')}</span>
                      </span>

                      {/* Code readout */}
                      <span className="text-[10px] font-mono text-zinc-505 block tracking-wider uppercase font-bold">
                        {doc.refCode}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white tracking-tight">{doc.title}</h4>
                      <p className="text-xs text-zinc-400 font-light font-sans">
                        <span className="font-semibold text-zinc-500">Related Task:</span> {doc.associatedTask}
                      </p>
                    </div>

                    {doc.type === 'contact' && (
                      <div className="p-3 bg-black/60 rounded-xl space-y-1 border border-zinc-850 text-xs">
                        <div className="flex justify-between text-zinc-300">
                          <span className="font-bold">{doc.contactName}</span>
                          <span className="text-zinc-500 font-mono text-[10px]">{doc.role}</span>
                        </div>
                        {doc.companyName && <p className="text-zinc-400 text-[11px] font-sans">{doc.companyName}</p>}
                        {doc.phone && <p className="text-[#0abab5] font-mono text-[10px] pt-1">{doc.phone}</p>}
                      </div>
                    )}

                    {doc.type === 'invoice' && doc.amountBwp && (
                      <div className="flex justify-between items-baseline pt-1">
                        <span className="text-zinc-500 text-[10px]">TOTAL TASK COST</span>
                        <span className="text-base font-bold text-white font-sans">P{doc.amountBwp.toLocaleString()} BWP</span>
                      </div>
                    )}

                    {/* Simple Bottom Row Actions */}
                    <div className="flex items-center justify-between pt-3 border-t border-zinc-850/60">
                      <span className="text-[9px] font-mono text-zinc-500">
                        ADDED: {new Date(doc.timestamp).toLocaleDateString()}
                      </span>

                      {doc.type !== 'contact' && (
                        <button 
                          onClick={() => alert(`Initiating direct PDF preview of ${doc.refCode}`)}
                          className="px-3 py-1 bg-zinc-800 text-white font-medium text-[10px] rounded-lg border border-zinc-700 hover:bg-[#0abab5] hover:text-black hover:border-[#0abab5] transition-all cursor-pointer flex items-center gap-1 outline-none"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* COMMERCIAL AUDIT VIEW: Column matrix grid, metadata table, sorting indices, dense rows */
              <div className="bg-[#121212] border border-zinc-900 rounded-2xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-black/80 border-b border-zinc-850 text-zinc-450 uppercase font-mono tracking-wider text-[9.5px]">
                        <th className="py-3.5 px-4 font-bold">Document Reference</th>
                        <th className="py-3.5 px-4 font-bold">Type</th>
                        <th className="py-3.5 px-4 font-bold">Document Description</th>
                        <th className="py-3.5 px-4 font-bold">Associated Task Context</th>
                        <th className="py-3.5 px-4 font-bold">Total / Cost</th>
                        <th className="py-3.5 px-4 font-bold">System Status</th>
                        <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-850">
                      {filteredDocs.map((doc) => (
                        <tr key={doc.id} className="hover:bg-black/40 transition-colors">
                          {/* Reference column */}
                          <td className="py-3.5 px-4 font-mono font-bold text-zinc-300">
                            {doc.refCode}
                          </td>
                          
                          {/* Type indicator column */}
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold tracking-wide ${
                              doc.type === 'invoice' 
                                ? 'bg-[#0abab5]/10 text-[#0abab5] border border-[#0abab5]/20' 
                                : doc.type === 'delivery_note'
                                  ? 'bg-amber-500/10 text-amber-500 border border-amber-550/20'
                                  : 'bg-zinc-800 text-zinc-350'
                            }`}>
                              {doc.type}
                            </span>
                          </td>

                          {/* Description column */}
                          <td className="py-3.5 px-4 font-sans font-semibold text-white">
                            {doc.type === 'contact' ? `${doc.contactName} (${doc.role})` : doc.title}
                          </td>

                          {/* Associated Logistics task details */}
                          <td className="py-3.5 px-4 text-zinc-400 font-light">
                            {doc.associatedTask}
                          </td>

                          {/* Amount */}
                          <td className="py-3.5 px-4">
                            {doc.amountBwp ? (
                              <span className="font-mono font-bold text-white">
                                P{doc.amountBwp.toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-zinc-650">—</span>
                            )}
                          </td>

                          {/* Safe status badge */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                doc.status === 'completed' || doc.status === 'verified' || doc.status === 'signed'
                                  ? 'bg-[#0abab5] shadow-[0_0_8px_rgba(10,186,181,0.6)]'
                                  : 'bg-orange-400 animate-pulse'
                              }`} />
                              <span className="font-mono text-[10px] capitalize text-zinc-400">{doc.status}</span>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <button 
                              onClick={() => alert(`Accessing cryptographic Ledger ID ${doc.id}`)}
                              className="px-2 py-1 bg-black rounded border border-zinc-800 hover:border-[#0abab5] text-zinc-400 hover:text-white transition-all outline-none font-mono text-[10px] cursor-pointer"
                            >
                              Audit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Relational Database Index Specification & Vision 2031 Architecture panel */}
          <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-6 text-left space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-[#0abab5]" />
                <h3 className="text-lg font-bold text-white font-serif tracking-tight">Vision 2031 System Spec</h3>
              </div>
              <span className="text-[10px] font-mono text-[#0abab5] font-bold bg-[#0abab5]/10 px-2 py-0.5 rounded">
                COMPLIANT SCHEMAS
              </span>
            </div>

            <p className="text-xs text-zinc-400 font-sans leading-relaxed">
              To support the scalability and transaction integrity targets defined in the <strong>Vision 2031</strong> platform roadmap, the ex-ante finance mechanism utilizes strict structured relational objects mapped inside flexible document repositories:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="p-4 bg-[#050505] border border-zinc-850 rounded-xl space-y-2.5 text-left">
                <div className="flex items-center gap-2 text-[#0abab5] font-mono text-xs font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 bg-[#0abab5] rounded-full" />
                  <span>Relational Invoice Object Model</span>
                </div>
                <div className="text-[11px] code-block p-3 rounded-lg text-zinc-400 border border-zinc-900 space-y-1 text-left">
                  <p className="text-zinc-550 font-bold">&#47;&#47; Index: Composite (shipperId, timestamp ASC)</p>
                  <div><strong className="text-white">invoiceId:</strong> string (Primary Key)</div>
                  <div><strong className="text-white">transportTaskId:</strong> string (Foreign Key)</div>
                  <div><strong className="text-white">shipperId:</strong> string (Foreign Key)</div>
                  <div><strong className="text-white">carrierId:</strong> string (Foreign Key)</div>
                  <div><strong className="text-white">pulaAmountDecimal:</strong> number (2 d.p.)</div>
                  <div><strong className="text-white">escrowLockHash:</strong> string (Secure seal)</div>
                  <div><strong className="text-white">timelines:</strong> {"{ created, confirmed, sign }"}</div>
                </div>
              </div>

              <div className="p-4 bg-[#050505] border border-zinc-850 rounded-xl space-y-2.5 text-left">
                <div className="flex items-center gap-2 text-zinc-350 font-mono text-xs font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 bg-zinc-650 rounded-full" />
                  <span>Index Plan for Instant Audit Queries</span>
                </div>
                <p className="text-xs text-zinc-400 leading-normal font-sans">
                  The primary index isolates search by <code className="px-1 py-0.5 bg-black rounded font-mono text-[10px] text-[#0abab5]">invoiceId</code>. A nested index exists on <code className="px-1 py-0.5 bg-black rounded font-mono text-[10px] text-zinc-350">shipperId</code> mapped with <code className="px-1 py-0.5 bg-black rounded font-mono text-[10px] text-zinc-350">timestamp</code>, allowing immediate chronological ledger fetches.
                </p>
                <div className="p-2.5 bg-black rounded text-[10px] text-zinc-500 font-mono flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#0abab5]" />
                  <span>SADC Compliant • Instant Search</span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Right column: Interactive Async Generator (col-span 4) */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-6 space-y-5 text-left">
            <div className="flex items-center gap-2.5 border-b border-zinc-800 pb-3">
              <Cpu className="w-4.5 h-4.5 text-[#0abab5]" />
              <h3 className="text-base font-bold text-white font-serif uppercase tracking-normal">P2P Async PDF Compiler</h3>
            </div>

            <p className="text-xs text-zinc-400 font-sans leading-relaxed">
              Design pattern illustrating our asynchronous compile worker queue using a background task processor to handle high workloads safely.
            </p>

            {/* Selector list of active Transport Tasks */}
            <div className="space-y-3 pt-1">
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Select Active Transport Task
              </label>
              
              <select
                value={selectedLoadForPdf}
                onChange={e => setSelectedLoadForPdf(e.target.value)}
                className="w-full px-3 py-2.5 bg-black text-xs text-white border border-zinc-800 rounded-xl outline-none focus:border-[#0abab5]"
              >
                <option value="">— Choose Transport Task —</option>
                {loads.map(load => (
                  <option key={load.loadId} value={load.loadId}>
                    Task {load.loadId.toUpperCase()} ({load.cargoType})
                  </option>
                ))}
              </select>
            </div>

            {/* Start Button */}
            <button
              onClick={() => triggerAsynchronousPdfGeneration(selectedLoadForPdf)}
              disabled={!selectedLoadForPdf || isGenerating}
              className="w-full py-3 bg-[#0abab5] hover:bg-[#0bd3c1] font-bold text-xs uppercase tracking-wider text-black rounded-xl transition-all disabled:opacity-40 flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(10,186,181,0.15)] cursor-pointer outline-none"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-black" />
                  <span>Compiling Template...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-black h-fill" fill="currentColor" />
                  <span>Compile PDF Document</span>
                </>
              )}
            </button>

            {/* Asynchronous Pipeline Monitoring Logs panel */}
            {(isGenerating || generationLogs.length > 0) && (
              <div className="bg-black border border-zinc-850 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">Worker Logs (Asynchronous)</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0abab5] animate-pulse" />
                </div>
                
                {/* Generation steps indicator */}
                <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-teal-500 to-[#0abab5] transition-all duration-300"
                    style={{ width: `${(generationStep / 4) * 100}%` }}
                  />
                </div>

                <div className="space-y-1.5 font-mono text-[9px] text-zinc-400 overflow-y-auto max-h-[140px] pt-1">
                  {generationLogs.map((log, index) => (
                    <div key={index} className="flex gap-1 items-start text-left">
                      <span className="text-teal-650 shrink-0">›</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Generation Success Actions block */}
            {generatedPdfToken && (
              <div className="p-4 bg-[#0abab5]/10 border border-[#0abab5]/20 rounded-xl space-y-3 text-left animate-fade-in">
                <div className="flex gap-2 items-center text-[#0abab5]">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold leading-none font-sans uppercase">Asynchronous Compilation OK</span>
                </div>
                
                <p className="text-[11px] text-zinc-300 leading-normal font-sans">
                  The document has been securely written. Primary and secondary composite indexes updated in database. Ready for offline client storage.
                </p>

                <div className="flex gap-2 font-mono text-[10px] text-zinc-505 bg-black p-2 rounded border border-zinc-900">
                  <span>TOKEN:</span>
                  <span className="font-bold text-[#0abab5]">{generatedPdfToken}</span>
                </div>

                <button
                  onClick={() => alert('PDF generation scheme complete. Vision 2031 compliance achieved.')}
                  className="w-full py-2 bg-white text-black font-extrabold text-[10px] uppercase rounded-lg hover:bg-zinc-200 transition-all cursor-pointer"
                >
                  Download Compiled Archive Node
                </button>
              </div>
            )}

          </div>

          {/* SADC Safety & Security Compliance badge panel */}
          <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-6 text-left space-y-4">
            <span className="font-mono text-[10px] text-orange-450 font-bold uppercase tracking-widest block">Audit Compliance Safety</span>
            <p className="text-xs text-zinc-400 font-sans leading-relaxed">
              LoadMate ensures precise CIPA and Department of Road Transport index isolation in absolute adherence to ex-ante protection principles.
            </p>
            <div className="bg-[#050505] p-3 rounded-xl border border-zinc-850 flex gap-2.5 items-center">
              <span className="text-lg leading-none shrink-0 text-[#0abab5]">✦</span>
              <p className="text-[10px] text-zinc-500 font-sans leading-normal">
                Structured ledger indices guarantee that commercial user search operations bypass client-side limits instantly.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
