import React, { useState } from 'react';
import { UserProfile, UserRole, KYCStatus, KYCDocuments } from '../types';
import { Shield, Check, FileText, ArrowRight, Upload, Info } from 'lucide-react';
import { auth } from '../firebase';

interface UserProfileSetupProps {
  currentProfile: UserProfile | null;
  onProfileCreated: (profile: UserProfile) => void;
  userEmail: string;
}

export default function UserProfileSetup({ currentProfile, onProfileCreated, userEmail }: UserProfileSetupProps) {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('individual_shipper');
  
  // KYC uploaded docs preview state
  const [docs, setDocs] = useState<KYCDocuments>({});
  const [isUploading, setIsUploading] = useState<string | null>(null);

  const simulateUpload = (field: keyof KYCDocuments) => {
    setIsUploading(field);
    setTimeout(() => {
      setDocs(prev => ({
        ...prev,
        [field]: `SYS-VERIFIED-${field.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
      }));
      setIsUploading(null);
    }, 900);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName) return;

    const userId = auth.currentUser?.uid || `user-${Math.floor(Math.random() * 10000)}`;
    const newProfile: UserProfile = {
      userId,
      fullName,
      companyName: companyName || undefined,
      email: userEmail || 'guest@loadmate.co.bw',
      role,
      kycStatus: (role === 'admin') ? 'verified' : 'pending',
      kycDocuments: docs,
      phone: phone || '+267 7100 0000',
      trustScore: role.includes('carrier') ? 95 : 100, // Starts high, builds up
      createdAt: new Date().toISOString()
    };

    onProfileCreated(newProfile);
  };

  return (
    <div className="max-w-xl mx-auto glass border border-slate-800 rounded-2xl shadow-xl overflow-hidden p-6 md:p-8 my-8 transition-all duration-300">
      <div className="flex flex-col items-center text-center space-y-3 mb-8">
        <div className="p-3 bg-amber-500/15 text-amber-500 rounded-full border border-amber-500/30">
          <Shield className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold font-sans tracking-tight text-slate-100">
          LoadMate Compliance Verification
        </h1>
        <p className="text-sm text-slate-400">
          Secure ex-ante escrow freight ledger for Botswana and SADC transport sectors.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-2">
            Portal Role
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              { id: 'individual_shipper', label: 'Indiv. Shipper', desc: 'Farmers, SME owners, traders' },
              { id: 'corporate_shipper', label: 'Corp. Shipper', desc: 'Mines, manufacturers, retailers' },
              { id: 'owner_driver', label: 'Owner-Driver', desc: 'Indiv. truck owner-operators' },
              { id: 'fleet_manager', label: 'Fleet Manager', desc: 'Logistics, transport companies' },
              { id: 'admin', label: 'Admin (DRTS/Ops)', desc: 'LoadMate compliance crew' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id as UserRole)}
                className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all duration-200 outline-none ${
                  role === item.id 
                    ? 'border-amber-500 bg-amber-500/10' 
                    : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className={`text-xs font-semibold ${role === item.id ? 'text-amber-400' : 'text-slate-300'}`}>{item.label}</span>
                  {role === item.id && <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />}
                </div>
                <span className="text-[10px] text-slate-400 mt-2 block leading-snug">{item.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
              Contact Authorized Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Kabo Letsholathebe"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:bg-slate-900 text-slate-100 transition-all outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
              Phone Number
            </label>
            <input
              type="text"
              placeholder="e.g. +267 7145 9210"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:bg-slate-900 text-slate-100 transition-all outline-none"
            />
          </div>
        </div>

        {(role === 'corporate_shipper' || role === 'fleet_manager') && (
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
              Registered Company Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Kalahari Ore Transport Pty Ltd"
              value={companyName}
              onChange={e => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:bg-slate-900 text-slate-100 transition-all outline-none"
            />
          </div>
        )}

        {/* Dynamic KYC Document Upload Prompts based on PDF specs */}
        <div className="bg-slate-900/40 rounded-2xl p-4 sm:p-5 border border-slate-800 text-left">
          <div className="flex items-start gap-2.5 mb-4">
            <Info className="w-4 h-4 text-slate-450 mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-xs font-medium text-slate-200 block">Required KYC & Trust Uploads</span>
              <span className="text-[11px] text-slate-400">Upload high-resolution scans for digital signing & instant 24-hour compliance approval.</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {role.includes('shipper') && (
              <>
                <KYCDocRow 
                  label="National Identity Document (Omang)" 
                  uploadedValue={docs.nationalId} 
                  isUploading={isUploading === 'nationalId'} 
                  onUpload={() => simulateUpload('nationalId')} 
                />
                <KYCDocRow 
                  label="Linked Bank Account / Mobile money statement" 
                  uploadedValue={docs.bankAccount} 
                  isUploading={isUploading === 'bankAccount'} 
                  onUpload={() => simulateUpload('bankAccount')} 
                />
              </>
            )}

            {role === 'corporate_shipper' && (
              <KYCDocRow 
                label="CIPA Business Registration certificate + Tax clearance certificate" 
                uploadedValue={docs.businessRegistration} 
                isUploading={isUploading === 'businessRegistration'} 
                onUpload={() => simulateUpload('businessRegistration')} 
              />
            )}

            {role.includes('carrier') && (
              <>
                <KYCDocRow 
                  label="PrDP License & Driver Certificate Code" 
                  uploadedValue={docs.driverLicense} 
                  isUploading={isUploading === 'driverLicense'} 
                  onUpload={() => simulateUpload('driverLicense')} 
                />
                <KYCDocRow 
                  label="DRTS Roadworthy Safety Certificate" 
                  uploadedValue={docs.roadworthyCert} 
                  isUploading={isUploading === 'roadworthyCert'} 
                  onUpload={() => simulateUpload('roadworthyCert')} 
                />
                <KYCDocRow 
                  label="Comprehensive Cargo & Vehicle Insurance Cover" 
                  uploadedValue={docs.insurancePolicy} 
                  isUploading={isUploading === 'insurancePolicy'} 
                  onUpload={() => simulateUpload('insurancePolicy')} 
                />
              </>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={!fullName}
          className="w-full py-3 px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Complete Onboarding</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

interface KYCDocRowProps {
  label: string;
  uploadedValue?: string;
  isUploading: boolean;
  onUpload: () => void;
}

function KYCDocRow({ label, uploadedValue, isUploading, onUpload }: KYCDocRowProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-slate-950/50 border border-slate-800 rounded-xl text-xs">
      <div className="flex items-center gap-2">
        <FileText className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span className="text-slate-300 font-medium truncate max-w-[160px] sm:max-w-xs">{label}</span>
      </div>
      <div>
        {uploadedValue ? (
          <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[10px] bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
            <Check className="w-3 h-3" />
            <span>{uploadedValue}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onUpload}
            disabled={isUploading}
            className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:border-slate-700 px-2.5 py-1 rounded-md cursor-pointer font-medium font-sans transition-all outline-none"
          >
            <Upload className="w-3 h-3" />
            <span>{isUploading ? 'Validating...' : 'Upload'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
