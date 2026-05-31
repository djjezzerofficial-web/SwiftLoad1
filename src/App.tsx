/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserProfile, FreightLoad, CarrierBid, LoadDispute, UserRole, KYCStatus, LoadStatus } from './types';
import { dbService } from './services/dbService';
import { auth, isFirebasePlaceholder } from './firebase';
import UserProfileSetup from './components/UserProfileSetup';
import LoadBoard from './components/LoadBoard';
import PostLoad from './components/PostLoad';
import BidsManager from './components/BidsManager';
import LogisticsTracker from './components/LogisticsTracker';
import DisputePanel from './components/DisputePanel';
import AuthScreen from './components/AuthScreen';
import DatabaseStorageDoc from './components/DatabaseStorageDoc';
import PremiumHome from './components/PremiumHome';
import DesignStyleGuide from './components/DesignStyleGuide';
import SADCFleetLogo from './components/SADCFleetLogo';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, ShieldCheck, Truck, RefreshCw, AlertTriangle, ArrowRight, User, HelpCircle, FileText, Lock, Globe } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string>('');
  const [loads, setLoads] = useState<FreightLoad[]>([]);
  const [bids, setBids] = useState<CarrierBid[]>([]);
  const [disputes, setDisputes] = useState<LoadDispute[]>([]);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  
  // Dashboard navigation tab
  const [activeTab, setActiveTab] = useState<'board' | 'post' | 'manage' | 'tracking' | 'disputes' | 'db_schema' | 'design_presets'>('board');
  const [loading, setLoading] = useState(true);

  // Sync data on startup
  useEffect(() => {
    async function init() {
      try {
        const fetchLoads = await dbService.fetchLoads();
        setLoads(fetchLoads);

        // Fetch bids for all loads
        const allBids: CarrierBid[] = [];
        for (const load of fetchLoads) {
          const loadBids = await dbService.fetchBids(load.loadId);
          allBids.push(...loadBids);
        }
        setBids(allBids);

        const fetchDisputes = await dbService.fetchDisputes();
        setDisputes(fetchDisputes);
      } catch (e) {
        console.error("Synclog error: ", e);
      }
    }
    init();
  }, []);

  // Sync back to profile using live Firebase Auth state observer
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const emailVal = firebaseUser.email || '';
        setAuthEmail(emailVal);
        setIsAuthenticated(true);
        try {
          const found = await dbService.getProfile(firebaseUser.uid);
          if (found) {
            setCurrentUser(found);
            // Set sensible starting tabs based on role
            if (found.role === 'owner_driver' || found.role === 'fleet_manager') {
              setActiveTab('board');
            } else {
              setActiveTab('post');
            }
          } else {
            setCurrentUser(null);
          }
        } catch (e) {
          console.error("Error loaded profile matching auth status: ", e);
        }
      } else {
        setCurrentUser(null);
        setIsAuthenticated(false);
        setAuthEmail('');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleProfileCreated = async (profile: UserProfile) => {
    await dbService.createOrUpdateProfile(profile);
    localStorage.setItem('loadmate_active_user_uid', profile.userId);
    setCurrentUser(profile);
    setIsAuthenticated(true);
    setAuthEmail(profile.email);
  };

  const handlePostLoad = async (data: Partial<FreightLoad>) => {
    if (!currentUser) return;
    const newLoad: FreightLoad = {
      ...data,
      loadId: `load-${Math.floor(Math.random() * 900000 + 100000)}`,
      shipperId: currentUser.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as FreightLoad;

    await dbService.persistLoad(newLoad);
    setLoads(prev => [newLoad, ...prev]);
    setActiveTab('manage'); // Switch to bidding manager tab
  };

  const handleOnSubmitBid = async (loadId: string, amount: number, eta: number) => {
    if (!currentUser) return;
    const newBid: CarrierBid = {
      bidId: `bid-${Math.floor(Math.random() * 900000 + 100000)}`,
      loadId,
      carrierId: currentUser.userId,
      carrierName: currentUser.fullName,
      carrierTrustScore: currentUser.trustScore,
      bidAmount: amount,
      etaHours: eta,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    await dbService.persistBid(loadId, newBid);
    setBids(prev => [...prev, newBid]);

    // Also update load state to 'bidding' if it was 'pending'
    const targetLoad = loads.find(l => l.loadId === loadId);
    if (targetLoad && targetLoad.status === 'pending') {
      const updatedLoad = { ...targetLoad, status: 'bidding' as const, updatedAt: new Date().toISOString() };
      await dbService.persistLoad(updatedLoad);
      setLoads(prev => prev.map(l => l.loadId === loadId ? updatedLoad : l));
    }
  };

  const handleAcceptBid = async (loadId: string, bid: CarrierBid, paymentMethod: string, escrowRef: string) => {
    const targetLoad = loads.find(l => l.loadId === loadId);
    if (!targetLoad) return;

    // 1. Lock load parameters on contract release state
    const lockedLoad: FreightLoad = {
      ...targetLoad,
      status: 'escrow_locked',
      carrierId: bid.carrierId,
      agreedPrice: bid.bidAmount,
      paymentMethod: paymentMethod as any,
      escrowReference: escrowRef,
      updatedAt: new Date().toISOString()
    };

    await dbService.persistLoad(lockedLoad);
    setLoads(prev => prev.map(l => l.loadId === loadId ? lockedLoad : l));

    // 2. Accept bidding carrier bid and reject other candidate bids
    await dbService.updateBidStatus(loadId, bid.bidId, 'accepted');
    setBids(prev => prev.map(b => {
      if (b.loadId === loadId) {
        return { ...b, status: b.bidId === bid.bidId ? 'accepted' as const : 'rejected' as const };
      }
      return b;
    }));

    setActiveTab('tracking'); // Redirect to active tracking pipeline
  };

  const handleUpdateLoadStatus = async (loadId: string, status: LoadStatus, additional: Partial<FreightLoad> = {}) => {
    const targetLoad = loads.find(l => l.loadId === loadId);
    if (!targetLoad) return;

    const updatedLoad: FreightLoad = {
      ...targetLoad,
      status,
      ...additional,
      updatedAt: new Date().toISOString()
    };

    await dbService.persistLoad(updatedLoad);
    setLoads(prev => prev.map(l => l.loadId === loadId ? updatedLoad : l));
  };

  const handleFileDispute = async (loadId: string, reason: string) => {
    if (!currentUser) return;
    const newDispute: LoadDispute = {
      disputeId: `disp-${Math.floor(Math.random() * 900000 + 100000)}`,
      loadId,
      createdBy: currentUser.userId,
      reason,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    await dbService.persistDispute(newDispute);
    setDisputes(prev => [newDispute, ...prev]);

    // Hold load status to 'disputed'
    await handleUpdateLoadStatus(loadId, 'disputed');
    setActiveTab('disputes');
  };

  const handleResolveDispute = async (disputeId: string, resolution: string, refundCarrier: boolean, loadId: string) => {
    // Resolve dispute state
    const updatedDisputes = disputes.map(d => {
      if (d.disputeId === disputeId) {
        return { ...d, status: 'resolved' as const, resolution };
      }
      return d;
    });
    setDisputes(updatedDisputes);

    // Save back resolved object
    const disp = updatedDisputes.find(d => d.disputeId === disputeId);
    if (disp) {
      await dbService.persistDispute(disp);
    }

    // Release escrow to carrier or back to shipper
    await handleUpdateLoadStatus(loadId, refundCarrier ? 'confirmed' : 'pending');
  };

  // Quick switch role utility designed specifically for easy prototyping inside the AI Studio sandbox (Page 11)
  const handlePrototypeRoleSwitch = () => {
    if (!currentUser) return;
    const flipped: UserRole = currentUser.role.includes('shipper') ? 'owner_driver' : 'individual_shipper';
    const updated: UserProfile = {
      ...currentUser,
      role: flipped,
      fullName: flipped === 'owner_driver' ? 'Kabo Letsholathebe' : 'Pako Kealotswe (SME)',
      kycStatus: 'verified', // Pre-verified to skip compliance walls during role switches
      phone: '+267 7145 9210',
      trustScore: flipped === 'owner_driver' ? 96 : 100
    };
    setCurrentUser(updated);
    dbService.createOrUpdateProfile(updated);
    setActiveTab(flipped === 'owner_driver' ? 'board' : 'post');
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await auth.signOut();
      localStorage.removeItem('loadmate_active_user_uid');
    } catch (err) {
      console.error("Authentication exit error: ", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs text-slate-400 font-mono">Loading LoadMate SADC Freight Ledgers...</p>
      </div>
    );
  }

  // Step 1: Secure Credentials Gatekeeper (Page 11)
  const handleAuthSuccess = (profile: UserProfile) => {
    setIsAuthenticated(true);
    setAuthEmail(profile.email);
    // If user registration already has details (like quick logins), bypass onboarding
    if (profile.fullName && profile.fullName !== profile.email.split('@')[0].toUpperCase()) {
      setCurrentUser(profile);
      localStorage.setItem('loadmate_active_user_uid', profile.userId);
      if (profile.role === 'owner_driver' || profile.role === 'fleet_manager') {
        setActiveTab('board');
      } else {
        setActiveTab('post');
      }
    } else {
      // Direct new user to finish Detailed Compliance details
      setAuthEmail(profile.email);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="relative min-h-screen bg-black overflow-hidden selection:bg-zinc-805">
        <PremiumHome 
          onAuthSuccess={handleAuthSuccess} 
          onOpenDirectLogin={() => setShowLoginModal(true)} 
        />
        
        {/* Sleek Overlay Glass Login Modal */}
        <AnimatePresence>
          {showLoginModal && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="bg-zinc-950 border border-zinc-850 rounded-3xl max-w-lg w-full relative overflow-hidden shadow-2xl mr-auto ml-auto pl-1 pr-1"
              >
                {/* Modal close button */}
                <button
                  onClick={() => setShowLoginModal(false)}
                  className="absolute right-6 top-6 text-zinc-400 hover:text-white transition-all z-20 outline-none cursor-pointer"
                >
                  <span className="text-[10px] font-mono tracking-widest bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 px-2.5 py-1 rounded transition-colors text-zinc-300">
                    CLOSE
                  </span>
                </button>
                
                {/* Embedded authentic login with role setup & validation */}
                <div className="pt-2 max-h-[90vh] overflow-y-auto">
                  <AuthScreen onAuthSuccess={(profile) => {
                    setShowLoginModal(false);
                    handleAuthSuccess(profile);
                  }} />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Step 2: Detailed Compliance Verification & Onboarding (Page 9)
  if (!currentUser) {
    return (
      <div className="bg-slate-950 text-slate-100 min-h-screen flex flex-col">
        {/* Simple Brand Header */}
        <div className="bg-slate-900 border-b border-slate-800 py-4">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SADCFleetLogo size={38} />
              <span className="font-extrabold tracking-tight text-slate-100 text-base" style={{ fontFamily: 'var(--font-serif)' }}>
                LoadMate <span className="text-xs text-amber-500 font-mono tracking-widest uppercase">Escrow SADC</span>
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-slate-400 hover:text-slate-200 transition-all font-semibold font-mono cursor-pointer outline-none"
            >
              Back to Signin
            </button>
          </div>
        </div>
        <UserProfileSetup 
          currentProfile={null} 
          onProfileCreated={handleProfileCreated} 
          userEmail={authEmail || "guest@loadmate.co.bw"} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* 2. Top Navigation Hub */}
      <header className="bg-slate-900 text-slate-100 py-4 px-4 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <SADCFleetLogo size={46} />
            <div className="text-left">
              <div className="flex items-center gap-2.5">
                <h1 className="font-extrabold tracking-tight text-lg text-slate-100" style={{ fontFamily: 'var(--font-serif)' }}>LoadMate<span className="text-amber-500 ml-0.5">Plus</span></h1>
                <span className="text-[10px] font-mono text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  BOTSWANA PHASE 1
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">Prestige Symmetrical haulers • SADC Escrow Protection</p>
            </div>
          </div>

          {/* User profile capsule info */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-750">
              <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center text-xs border border-amber-500/20">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="text-left font-sans">
                <span className="text-[11px] font-bold text-slate-200 block truncate max-w-[150px]">{currentUser.fullName}</span>
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">
                  {currentUser.role.replace('_', ' ')} • {currentUser.kycStatus === 'verified' ? 'verified' : 'pending'}
                </span>
              </div>
            </div>

            {/* Sandbox switcher */}
            <button
              onClick={handlePrototypeRoleSwitch}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 font-bold text-[10px] uppercase font-sans tracking-tight text-slate-950 rounded-xl transition-all cursor-pointer outline-none flex items-center gap-1.5"
              title="Click here to easily preview both carrier bids and shipper payouts in this single window!"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Flip Journey Role</span>
            </button>

            <button
              onClick={handleLogout}
              className="text-xs text-slate-400 hover:text-white transition-all underline outline-none"
            >
              Exit
            </button>
          </div>
        </div>
      </header>

      {/* 3. Operational Active Tabs */}
      <div className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-6 overflow-x-auto">
            {/* Show Board to everyone; Post & Manage to Shippers, tracking to involved parties */}
            {currentUser.role.includes('carrier') && (
              <TabBtn
                active={activeTab === 'board'}
                onClick={() => setActiveTab('board')}
                label="Available Loads"
                subtitle="Negotiate & Bid"
              />
            )}

            {!currentUser.role.includes('carrier') && (
              <>
                <TabBtn
                  active={activeTab === 'post'}
                  onClick={() => setActiveTab('post')}
                  label="Post manifest"
                  subtitle="4-step wizard"
                />
                <TabBtn
                  active={activeTab === 'manage'}
                  onClick={() => setActiveTab('manage')}
                  label="Evaluate Bids"
                  subtitle="Secure escrow Pula"
                />
              </>
            )}

            <TabBtn
              active={activeTab === 'tracking'}
              onClick={() => setActiveTab('tracking')}
              label="Logistics Hub"
              subtitle="Live GPS telemetry"
            />

            <TabBtn
              active={activeTab === 'disputes'}
              onClick={() => setActiveTab('disputes')}
              label="Disputes Centre"
              subtitle="DRTS Arbitration"
            />

            <TabBtn
              active={activeTab === 'db_schema'}
              onClick={() => setActiveTab('db_schema')}
              label="Db System Spec"
              subtitle="Firestore dictionary"
            />

            <TabBtn
              active={activeTab === 'design_presets'}
              onClick={() => setActiveTab('design_presets')}
              label="Design Spec"
              subtitle="Fonts & Colors Guide"
            />
          </div>
        </div>
      </div>

      {/* 4. Active Main Content layout with transition animations */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'board' && (
              <LoadBoard 
                loads={loads} 
                bids={bids} 
                onSubmitBid={handleOnSubmitBid} 
                userProfile={currentUser} 
              />
            )}

            {activeTab === 'post' && (
              <PostLoad 
                userProfile={currentUser} 
                onPostLoad={handlePostLoad} 
              />
            )}

            {activeTab === 'manage' && (
              <BidsManager 
                loads={loads} 
                bids={bids} 
                onAcceptBid={handleAcceptBid} 
                userProfile={currentUser} 
              />
            )}

            {activeTab === 'tracking' && (
              <LogisticsTracker 
                loads={loads} 
                userProfile={currentUser} 
                onUpdateStatus={handleUpdateLoadStatus} 
              />
            )}

            {activeTab === 'disputes' && (
              <DisputePanel 
                disputes={disputes} 
                loads={loads} 
                userProfile={currentUser} 
                onFileDispute={handleFileDispute} 
                onResolveDispute={handleResolveDispute} 
              />
            )}

            {activeTab === 'db_schema' && (
              <DatabaseStorageDoc />
            )}

            {activeTab === 'design_presets' && (
              <DesignStyleGuide />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Regulatory Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-5 text-slate-400 text-[10px] font-mono mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <div className="space-y-1">
            <p className="font-bold text-slate-300">LoadMate Technologies Pty Ltd • Gaborone, Botswana</p>
            <p className="text-slate-400">Aligned with Department of Road Transport & Safety (DRTS) directives & SADC Cross-Border rules.</p>
          </div>
          <div className="flex gap-4">
            <span>Secure Alipay Benchmarked Escrow</span>
            <span>AES-256 Encrypted</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface TabBtnProps {
  active: boolean;
  onClick: () => void;
  label: string;
  subtitle: string;
}

function TabBtn({ active, onClick, label, subtitle }: TabBtnProps) {
  return (
    <button
      onClick={onClick}
      className={`py-4 border-b-2 text-left cursor-pointer outline-none transition-all duration-200 min-w-[120px] shrink-0 ${
        active 
          ? 'border-amber-500 text-amber-505 font-bold' 
          : 'border-transparent text-slate-450 hover:text-slate-100 hover:border-slate-800'
      }`}
    >
      <span className="text-xs font-bold font-sans block tracking-tight leading-none">{label}</span>
      <span className="text-[10px] text-slate-500 block mt-1 leading-none">{subtitle}</span>
    </button>
  );
}

