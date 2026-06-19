import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Bot,
  BadgeCheck,
  CheckCircle2,
  Compass,
  MapPin,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Users,
  Waves,
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { CarrierBid, FleetMarketPost, FreightLoad, LoadStatus, NewsFeedPost, UserProfile } from '../types';

export type WorkspacePhase = 'phase1' | 'phase2' | 'phase3' | 'phase4' | 'phase5';

interface PlatformWorkspaceProps {
  userProfile: UserProfile;
  onProfileChange: (profile: UserProfile) => void;
  onSignOut: () => void;
}

const loadStatusOrder: LoadStatus[] = ['pending', 'bidding', 'assigned', 'escrow_locked', 'collected', 'delivered', 'confirmed', 'disputed'];

function nextStatus(status: LoadStatus): LoadStatus {
  const index = loadStatusOrder.indexOf(status);
  return loadStatusOrder[Math.min(index + 1, loadStatusOrder.length - 1)];
}

function nowIso() {
  return new Date().toISOString();
}

function roleText(role: UserProfile['role']) {
  return role.replace(/_/g, ' ');
}

function safeNumber(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export default function PlatformWorkspace({ userProfile, onProfileChange, onSignOut }: PlatformWorkspaceProps) {
  const [activePhase, setActivePhase] = useState<WorkspacePhase>('phase1');
  const [loading, setLoading] = useState(true);
  const [loads, setLoads] = useState<FreightLoad[]>([]);
  const [selectedLoadId, setSelectedLoadId] = useState('');
  const [selectedBids, setSelectedBids] = useState<CarrierBid[]>([]);
  const [fleetPosts, setFleetPosts] = useState<FleetMarketPost[]>([]);
  const [selectedPostId, setSelectedPostId] = useState('');
  const [postMessages, setPostMessages] = useState<Record<string, string[]>>({});
  const [newsFeed, setNewsFeed] = useState<NewsFeedPost[]>([]);
  const [tick, setTick] = useState(0);

  const [profileDraft, setProfileDraft] = useState({
    fullName: userProfile.fullName,
    companyName: userProfile.companyName || '',
    phone: userProfile.phone || '',
  });
  const [verificationDraft, setVerificationDraft] = useState({
    nationalId: userProfile.kycDocuments.nationalId || '',
    businessRegistration: userProfile.kycDocuments.businessRegistration || '',
    driverLicense: userProfile.kycDocuments.driverLicense || '',
    roadworthyCert: userProfile.kycDocuments.roadworthyCert || '',
    insurancePolicy: userProfile.kycDocuments.insurancePolicy || '',
  });
  const [loadDraft, setLoadDraft] = useState({
    cargoType: 'Copper Concentrates',
    weightTons: '24',
    vehicleType: 'Extra Heavy' as FreightLoad['vehicleType'],
    bodyType: 'Bulker' as FreightLoad['bodyType'],
    pickupLocation: 'Gaborone Industrial District',
    deliveryLocation: 'Port of Durban, SADC',
    earliestPickupDate: new Date().toISOString().slice(0, 10),
    openingPrice: '75000',
    paymentMethod: 'Bank Transfer' as NonNullable<FreightLoad['paymentMethod']>,
  });
  const [bidDraft, setBidDraft] = useState({ amount: '72000', etaHours: '24' });
  const [marketDraft, setMarketDraft] = useState({
    type: 'driver_wanted' as FleetMarketPost['type'],
    title: 'Cross-border Driver Needed',
    vehicleType: 'Heavy Truck' as FleetMarketPost['vehicleType'],
    locationType: 'Regional' as FleetMarketPost['locationType'],
    duration: 'Monthly',
    experienceRequiredOrOffered: 'Class EC and DRTS clearance',
    rateBwp: '22000',
    vehicleSpec: '',
    driverRequirements: 'Verified KYC, clean record, border familiarity',
  });
  const [messageDraft, setMessageDraft] = useState('');
  const [newsDraft, setNewsDraft] = useState({
    category: 'available_load' as NewsFeedPost['category'],
    title: 'Urgent return-load opportunity',
    content: 'Backhaul needed for SADC corridor.',
    origin: 'Gaborone',
    destination: 'Francistown',
    cargoType: 'General freight',
    rateBwp: '12000',
    duration: 'Today',
  });

  const activeLoad = useMemo(() => loads.find(load => load.loadId === selectedLoadId) || loads[0] || null, [loads, selectedLoadId]);
  const activePost = useMemo(() => fleetPosts.find(post => post.postId === selectedPostId) || fleetPosts[0] || null, [fleetPosts, selectedPostId]);

  const canCarrierBid = (userProfile.role === 'owner_driver' || userProfile.role === 'fleet_manager') && userProfile.kycStatus === 'verified';

  const refreshData = async (focusLoadId?: string, focusPostId?: string) => {
    setLoading(true);
    try {
      const [loadList, fleetList, newsList] = await Promise.all([
        dbService.fetchLoads(),
        dbService.fetchFleetPosts(),
        dbService.fetchNewsFeedPosts(),
      ]);

      const sortedLoads = [...loadList].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
      const sortedFleet = [...fleetList].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
      const sortedNews = [...newsList].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));

      setLoads(sortedLoads);
      setFleetPosts(sortedFleet);
      setNewsFeed(sortedNews);

      const nextLoadId = focusLoadId || sortedLoads[0]?.loadId || '';
      setSelectedLoadId(nextLoadId);
      setSelectedBids(nextLoadId ? await dbService.fetchBids(nextLoadId) : []);

      const nextPostId = focusPostId || sortedFleet[0]?.postId || '';
      setSelectedPostId(nextPostId);
      setPostMessages(nextPostId ? await dbService.fetchFleetMessages(nextPostId).then(messages => ({ [nextPostId]: messages.map(message => message.content) })) : {});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(() => {
      setTick(prev => prev + 1);
      if (selectedLoadId) {
        dbService.fetchBids(selectedLoadId).then(setSelectedBids).catch(() => undefined);
      }
      if (selectedPostId) {
        dbService.fetchFleetMessages(selectedPostId).then(messages => {
          setPostMessages(prev => ({ ...prev, [selectedPostId]: messages.map(message => `${message.senderName}: ${message.content}`) }));
        }).catch(() => undefined);
      }
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const updateProfile = async (nextKycStatus: UserProfile['kycStatus'] = userProfile.kycStatus) => {
    const nextProfile: UserProfile = {
      ...userProfile,
      fullName: profileDraft.fullName.trim() || userProfile.fullName,
      companyName: profileDraft.companyName.trim() || undefined,
      phone: profileDraft.phone.trim() || undefined,
      kycStatus: nextKycStatus,
      kycDocuments: {
        nationalId: verificationDraft.nationalId.trim() || undefined,
        businessRegistration: verificationDraft.businessRegistration.trim() || undefined,
        driverLicense: verificationDraft.driverLicense.trim() || undefined,
        roadworthyCert: verificationDraft.roadworthyCert.trim() || undefined,
        insurancePolicy: verificationDraft.insurancePolicy.trim() || undefined,
      },
    };

    await dbService.createOrUpdateProfile(nextProfile);
    onProfileChange(nextProfile);
  };

  const publishLoad = async () => {
    const loadId = `load-${Date.now()}`;
    const now = nowIso();
    const openingPrice = safeNumber(loadDraft.openingPrice, 0);
    const load: FreightLoad = {
      loadId,
      shipperId: userProfile.userId,
      cargoType: loadDraft.cargoType,
      weightTons: safeNumber(loadDraft.weightTons, 0),
      vehicleType: loadDraft.vehicleType,
      bodyType: loadDraft.bodyType,
      pickupLocation: loadDraft.pickupLocation,
      deliveryLocation: loadDraft.deliveryLocation,
      earliestPickupDate: loadDraft.earliestPickupDate,
      openingPrice,
      fmvRangeLower: Math.round(openingPrice * 0.92),
      fmvRangeUpper: Math.round(openingPrice * 1.12),
      agreedPrice: null as unknown as number,
      carrierId: null as unknown as string,
      status: 'pending',
      paymentMethod: loadDraft.paymentMethod,
      escrowReference: `ESC-${Date.now().toString().slice(-6)}`,
      trackingGps: null as unknown as FreightLoad['trackingGps'],
      podPhotoUrl: null as unknown as string,
      podVerifiedAt: null as unknown as string,
      createdAt: now,
      updatedAt: now,
    };

    await dbService.persistLoad(load);
    await refreshData(loadId, selectedPostId || undefined);
    setActivePhase('phase2');
  };

  const submitBid = async () => {
    if (!activeLoad || !canCarrierBid) return;

    const bid: CarrierBid = {
      bidId: `bid-${Date.now()}`,
      loadId: activeLoad.loadId,
      carrierId: userProfile.userId,
      carrierName: profileDraft.companyName || profileDraft.fullName,
      carrierTrustScore: userProfile.trustScore,
      bidAmount: safeNumber(bidDraft.amount, 0),
      etaHours: safeNumber(bidDraft.etaHours, 0),
      status: 'pending',
      createdAt: nowIso(),
    };

    await dbService.persistBid(activeLoad.loadId, bid);
    await refreshData(activeLoad.loadId, selectedPostId || undefined);
  };

  const acceptBid = async (bid: CarrierBid) => {
    if (!activeLoad) return;

    const updatedLoad: FreightLoad = {
      ...activeLoad,
      carrierId: bid.carrierId,
      agreedPrice: bid.bidAmount,
      status: 'assigned',
      updatedAt: nowIso(),
    };

    await dbService.persistLoad(updatedLoad);
    await dbService.updateBidStatus(activeLoad.loadId, bid.bidId, 'accepted');
    await refreshData(activeLoad.loadId, selectedPostId || undefined);
  };

  const advanceLoad = async () => {
    if (!activeLoad) return;
    const updatedLoad: FreightLoad = {
      ...activeLoad,
      status: nextStatus(activeLoad.status),
      trackingGps: {
        lat: (activeLoad.trackingGps?.lat || -24.65) + 0.12,
        lng: (activeLoad.trackingGps?.lng || 25.92) + 0.09,
        timestamp: nowIso(),
      },
      updatedAt: nowIso(),
    };

    await dbService.persistLoad(updatedLoad);
    await refreshData(activeLoad.loadId, selectedPostId || undefined);
  };

  const createFleetPost = async () => {
    const postId = `fleet-${Date.now()}`;
    const now = nowIso();
    const post: FleetMarketPost = {
      postId,
      userId: userProfile.userId,
      userName: profileDraft.fullName,
      userEmail: userProfile.email,
      userRole: userProfile.role,
      type: marketDraft.type,
      title: marketDraft.title,
      vehicleType: marketDraft.vehicleType,
      locationType: marketDraft.locationType,
      duration: marketDraft.duration,
      experienceRequiredOrOffered: marketDraft.experienceRequiredOrOffered,
      rateBwp: safeNumber(marketDraft.rateBwp, 0),
      vehicleSpec: marketDraft.vehicleSpec || undefined,
      driverRequirements: marketDraft.driverRequirements || undefined,
      verificationStatus: userProfile.kycStatus === 'verified' ? 'verified' : 'uploaded',
      verifiedDocuments: {
        uploadedFileName: userProfile.kycDocuments.driverLicense || userProfile.kycDocuments.businessRegistration || undefined,
        registrationNumber: userProfile.kycDocuments.businessRegistration || undefined,
        licenseNumber: userProfile.kycDocuments.driverLicense || undefined,
        timestamp: now,
      },
      createdAt: now,
      updatedAt: now,
    };

    await dbService.persistFleetPost(post);
    await refreshData(selectedLoadId || undefined, postId);
    setActivePhase('phase3');
  };

  const sendMessage = async () => {
    if (!activePost || !messageDraft.trim()) return;
    const message = {
      messageId: `msg-${Date.now()}`,
      postId: activePost.postId,
      senderId: userProfile.userId,
      senderName: profileDraft.fullName,
      receiverId: activePost.userId,
      content: messageDraft.trim(),
      createdAt: nowIso(),
    };

    await dbService.persistFleetMessage(activePost.postId, message);
    setMessageDraft('');
    setPostMessages(prev => ({
      ...prev,
      [activePost.postId]: [...(prev[activePost.postId] || []), `${message.senderName}: ${message.content}`],
    }));
  };

  const publishNews = async () => {
    const now = nowIso();
    const post: NewsFeedPost = {
      postId: `news-${Date.now()}`,
      userId: userProfile.userId,
      userName: profileDraft.fullName,
      userEmail: userProfile.email,
      category: newsDraft.category,
      title: newsDraft.title,
      content: newsDraft.content,
      origin: newsDraft.origin,
      destination: newsDraft.destination,
      cargoType: newsDraft.cargoType,
      rateBwp: safeNumber(newsDraft.rateBwp, 0),
      duration: newsDraft.duration,
      likes: [],
      createdAt: now,
      updatedAt: now,
    };

    await dbService.persistNewsFeedPost(post);
    await refreshData(selectedLoadId || undefined, selectedPostId || undefined);
    setActivePhase('phase3');
  };

  const aiMatches = useMemo(() => {
    return [...loads]
      .filter(load => load.status === 'pending' || load.status === 'bidding')
      .map(load => {
        let score = 50;
        const reasons: string[] = [];

        if (userProfile.kycStatus === 'verified') {
          score += 15;
          reasons.push('verified profile');
        }

        if (load.vehicleType === 'Extra Heavy' || load.vehicleType === 'Heavy Truck') {
          score += 10;
          reasons.push('heavy-corridor fit');
        }

        if (load.deliveryLocation.toLowerCase().includes('durban') || load.pickupLocation.toLowerCase().includes('durban')) {
          score += 8;
          reasons.push('cross-border demand');
        }

        if (load.openingPrice >= 50000) {
          score += 7;
          reasons.push('premium corridor');
        }

        return { load, score, reasons };
      })
      .sort((left, right) => right.score - left.score)
      .slice(0, 6);
  }, [loads, userProfile.kycStatus]);

  const trackingProgress = useMemo(() => {
    if (!activeLoad) return 0;
    return Math.max(10, (loadStatusOrder.indexOf(activeLoad.status) + 1) * 12);
  }, [activeLoad]);

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#276EF1] selection:text-white">
      <header className="sticky top-0 z-40 border-b border-zinc-900 bg-[#070707]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-6 py-4 lg:px-10">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#276EF1]">SwiftLoad Web</p>
            <h1 className="mt-1 text-sm font-black uppercase tracking-[0.28em]">Authenticated Freight Workspace</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-2 text-right">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white">{roleText(userProfile.role)}</p>
              <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600">KYC {userProfile.kycStatus}</p>
            </div>
            <button onClick={onSignOut} className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-300 transition hover:border-zinc-700 hover:text-white">Sign out</button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-6">
        <aside className="rounded-[28px] border border-zinc-900 bg-[#090909] p-4 shadow-2xl shadow-black/20">
          <div className="space-y-3">
            {[
              ['phase1', 'Identity'],
              ['phase2', 'Loads'],
              ['phase3', 'Marketplace'],
              ['phase4', 'AI Match'],
              ['phase5', 'Tracking'],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setActivePhase(id as WorkspacePhase)}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${activePhase === id ? 'border-[#276EF1]/40 bg-[#276EF1]/10 text-white' : 'border-zinc-900 bg-zinc-950 text-zinc-500 hover:border-zinc-800 hover:text-zinc-200'}`}
              >
                <span className="text-[10px] font-black uppercase tracking-[0.22em]">{label}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-3xl border border-zinc-900 bg-black p-4">
            <p className="text-[9px] font-mono uppercase tracking-[0.24em] text-zinc-600">Platform status</p>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-zinc-500">Loads</span><span>{loads.length}</span></div>
              <div className="flex items-center justify-between"><span className="text-zinc-500">Posts</span><span>{fleetPosts.length}</span></div>
              <div className="flex items-center justify-between"><span className="text-zinc-500">News</span><span>{newsFeed.length}</span></div>
              <div className="flex items-center justify-between"><span className="text-zinc-500">Sync</span><span>{loading ? 'syncing' : 'ready'}</span></div>
            </div>
          </div>
        </aside>

        <section className="space-y-6">
          <AnimatePresence mode="wait">
            {activePhase === 'phase1' && (
              <motion.div key="phase1" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="grid gap-6 xl:grid-cols-[1fr_0.92fr]">
                <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#276EF1]">Phase 1</p>
                      <h2 className="mt-2 text-2xl font-black tracking-tight">Identity, roles, and trust profile</h2>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">The web app now uses Firebase Authentication as the session source and Firestore as the profile source. Roles, KYC state, and trust score drive access into the rest of the platform.</p>
                    </div>
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-right">
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-400">Trust score</p>
                      <p className="text-2xl font-black">{userProfile.trustScore}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <label className="space-y-2 text-sm md:col-span-1">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Full name</span>
                      <input value={profileDraft.fullName} onChange={e => setProfileDraft(prev => ({ ...prev, fullName: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-[#276EF1]" />
                    </label>
                    <label className="space-y-2 text-sm md:col-span-1">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Company name</span>
                      <input value={profileDraft.companyName} onChange={e => setProfileDraft(prev => ({ ...prev, companyName: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-[#276EF1]" />
                    </label>
                    <label className="space-y-2 text-sm md:col-span-1">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Phone</span>
                      <input value={profileDraft.phone} onChange={e => setProfileDraft(prev => ({ ...prev, phone: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-[#276EF1]" />
                    </label>
                    <div className="space-y-2 text-sm md:col-span-1">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Role</span>
                      <div className="rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm">{roleText(userProfile.role)}</div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button onClick={() => updateProfile()} className="rounded-2xl bg-[#276EF1] px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-white transition hover:bg-[#1e5ad4]">Save profile</button>
                    <button onClick={() => updateProfile('pending')} className="rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-zinc-300 transition hover:border-zinc-700 hover:text-white">Submit for verification</button>
                  </div>
                </div>

                <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                  <div className="flex items-center gap-3">
                    <BadgeCheck className="h-5 w-5 text-emerald-400" />
                    <h3 className="text-lg font-black">Verification pack</h3>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">Carrier verification is represented in the workspace and enforced later by Firestore rules. This form stores the supporting documents for the profile record.</p>
                  <div className="mt-5 grid gap-3">
                    {[
                      ['nationalId', 'National ID'],
                      ['businessRegistration', 'Business registration'],
                      ['driverLicense', 'Driver license'],
                      ['roadworthyCert', 'Roadworthy certificate'],
                      ['insurancePolicy', 'Insurance policy'],
                    ].map(([key, label]) => (
                      <label key={key} className="space-y-2 text-sm">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">{label}</span>
                        <input value={(verificationDraft as any)[key]} onChange={e => setVerificationDraft(prev => ({ ...prev, [key]: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-[#276EF1]" />
                      </label>
                    ))}
                  </div>
                  <div className="mt-5 rounded-2xl border border-zinc-900 bg-black p-4 text-sm text-zinc-400">
                    <div className="flex items-center justify-between"><span>KYC status</span><span className={userProfile.kycStatus === 'verified' ? 'text-emerald-400' : 'text-amber-400'}>{userProfile.kycStatus}</span></div>
                    <div className="mt-2 flex items-center justify-between"><span>Email verified</span><span className={userProfile.email ? 'text-white' : 'text-zinc-600'}>{userProfile.email ? 'yes' : 'no'}</span></div>
                  </div>
                </div>
              </motion.div>
            )}

            {activePhase === 'phase2' && (
              <motion.div key="phase2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="grid gap-6 xl:grid-cols-[0.98fr_1.02fr]">
                <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                  <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#276EF1]">Phase 2</p>
                  <h2 className="mt-2 text-2xl font-black">Load posting and carrier verification</h2>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">Loads are written to Firestore and carrier bids can be submitted only by verified carriers. The same load object drives acceptance and status transitions.</p>

                  <div className="mt-5 grid gap-3 md:grid-cols-2">
                    <label className="space-y-2 text-sm md:col-span-2">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Cargo type</span>
                      <input value={loadDraft.cargoType} onChange={e => setLoadDraft(prev => ({ ...prev, cargoType: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="space-y-2 text-sm">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Pickup</span>
                      <input value={loadDraft.pickupLocation} onChange={e => setLoadDraft(prev => ({ ...prev, pickupLocation: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="space-y-2 text-sm">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Delivery</span>
                      <input value={loadDraft.deliveryLocation} onChange={e => setLoadDraft(prev => ({ ...prev, deliveryLocation: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="space-y-2 text-sm">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Vehicle type</span>
                      <select value={loadDraft.vehicleType} onChange={e => setLoadDraft(prev => ({ ...prev, vehicleType: e.target.value as FreightLoad['vehicleType'] }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none">
                        {['Light Truck', 'Medium Truck', 'Heavy Truck', 'Extra Heavy'].map(type => <option key={type} value={type}>{type}</option>)}
                      </select>
                    </label>
                    <label className="space-y-2 text-sm">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Body type</span>
                      <select value={loadDraft.bodyType} onChange={e => setLoadDraft(prev => ({ ...prev, bodyType: e.target.value as FreightLoad['bodyType'] }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none">
                        {['Closed Van', 'Open Flatbed', 'Refrigerated', 'Box Body', 'Curtain-sider', 'Side Tipper', 'Flatbed Interlink', 'Tote Liner', 'Bulker'].map(type => <option key={type} value={type}>{type}</option>)}
                      </select>
                    </label>
                    <label className="space-y-2 text-sm">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Opening price</span>
                      <input value={loadDraft.openingPrice} onChange={e => setLoadDraft(prev => ({ ...prev, openingPrice: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="space-y-2 text-sm">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Pickup date</span>
                      <input type="date" value={loadDraft.earliestPickupDate} onChange={e => setLoadDraft(prev => ({ ...prev, earliestPickupDate: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="space-y-2 text-sm md:col-span-2">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Payment method</span>
                      <select value={loadDraft.paymentMethod} onChange={e => setLoadDraft(prev => ({ ...prev, paymentMethod: e.target.value as FreightLoad['paymentMethod'] }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none">
                        {['Orange Money', 'MyZaka', 'Smega', 'Cash Send', 'Bank Transfer', 'Debit/Credit Card'].map(method => <option key={method} value={method}>{method}</option>)}
                      </select>
                    </label>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button onClick={publishLoad} className="rounded-2xl bg-[#276EF1] px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-white transition hover:bg-[#1e5ad4]">Publish load</button>
                    <button onClick={advanceLoad} className="rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-zinc-300 transition hover:border-zinc-700 hover:text-white">Advance selected load</button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black">Load board</h3>
                        <p className="text-sm text-zinc-400">Select a load to review bids and move it through the workflow.</p>
                      </div>
                      <button onClick={() => refreshData(selectedLoadId || undefined, selectedPostId || undefined)} className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-zinc-300">Refresh</button>
                    </div>
                    <div className="mt-5 space-y-3">
                      {loads.slice(0, 5).map(load => (
                        <button key={load.loadId} onClick={() => setSelectedLoadId(load.loadId)} className={`w-full rounded-2xl border px-4 py-4 text-left transition ${selectedLoadId === load.loadId ? 'border-[#276EF1]/40 bg-[#276EF1]/10' : 'border-zinc-900 bg-zinc-950 hover:border-zinc-800'}`}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">{load.loadId}</p>
                              <h4 className="mt-1 text-sm font-black">{load.cargoType}</h4>
                              <p className="mt-1 text-xs text-zinc-400">{load.pickupLocation} → {load.deliveryLocation}</p>
                            </div>
                            <span className="rounded-full border border-zinc-800 bg-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-300">{load.status}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeLoad && (
                    <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-black">Bid workspace</h3>
                          <p className="text-sm text-zinc-400">{activeLoad.cargoType} from {activeLoad.pickupLocation} to {activeLoad.deliveryLocation}</p>
                        </div>
                        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">{activeLoad.status}</span>
                      </div>

                      <div className="mt-5 grid gap-3 md:grid-cols-2">
                        <label className="space-y-2 text-sm">
                          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Bid amount</span>
                          <input value={bidDraft.amount} onChange={e => setBidDraft(prev => ({ ...prev, amount: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                        </label>
                        <label className="space-y-2 text-sm">
                          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">ETA hours</span>
                          <input value={bidDraft.etaHours} onChange={e => setBidDraft(prev => ({ ...prev, etaHours: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                        </label>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3">
                        <button onClick={submitBid} disabled={!canCarrierBid} className="rounded-2xl bg-[#276EF1] px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-white transition hover:bg-[#1e5ad4] disabled:cursor-not-allowed disabled:opacity-50">Submit bid</button>
                        <button onClick={advanceLoad} className="rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-zinc-300 transition hover:border-zinc-700 hover:text-white">Advance status</button>
                      </div>

                      <div className="mt-5 space-y-3">
                        {selectedBids.length === 0 ? (
                          <p className="text-sm text-zinc-500">No bids yet.</p>
                        ) : selectedBids.map(bid => (
                          <div key={bid.bidId} className="rounded-2xl border border-zinc-900 bg-black p-4">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-black">{bid.carrierName}</p>
                                <p className="text-xs text-zinc-500">Trust score {bid.carrierTrustScore} | ETA {bid.etaHours}h</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-black text-[#276EF1]">P{bid.bidAmount.toLocaleString()}</p>
                                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-600">{bid.status}</p>
                              </div>
                            </div>
                            <div className="mt-3 flex justify-end">
                              <button onClick={() => acceptBid(bid)} className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-emerald-400">Accept bid</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activePhase === 'phase3' && (
              <motion.div key="phase3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="grid gap-6 xl:grid-cols-[0.98fr_1.02fr]">
                <div className="space-y-6">
                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#276EF1]">Phase 3</p>
                    <h2 className="mt-2 text-2xl font-black">Return-load marketplace</h2>
                    <p className="mt-2 text-sm leading-6 text-zinc-400">The marketplace now persists to Firestore and supports return-load and backhaul-style posts, along with the public news feed for route opportunities.</p>

                    <div className="mt-5 grid gap-3 md:grid-cols-2">
                      <label className="space-y-2 text-sm">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Title</span>
                        <input value={marketDraft.title} onChange={e => setMarketDraft(prev => ({ ...prev, title: e.target.value }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                      </label>
                      <label className="space-y-2 text-sm">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Type</span>
                        <select value={marketDraft.type} onChange={e => setMarketDraft(prev => ({ ...prev, type: e.target.value as FleetMarketPost['type'] }))} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none">
                          {['driver_wanted', 'truck_for_rent'].map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                      </label>
                      <label className="space-y-2 text-sm md:col-span-2">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Experience / requirements</span>
                        <textarea value={marketDraft.experienceRequiredOrOffered} onChange={e => setMarketDraft(prev => ({ ...prev, experienceRequiredOrOffered: e.target.value }))} rows={3} className="w-full rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                      </label>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button onClick={createFleetPost} className="rounded-2xl bg-[#276EF1] px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-white transition hover:bg-[#1e5ad4]">Publish marketplace post</button>
                      <button onClick={publishNews} className="rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-zinc-300 transition hover:border-zinc-700 hover:text-white">Publish news feed item</button>
                    </div>
                  </div>

                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-black">News feed</h3>
                        <p className="text-sm text-zinc-400">Operational broadcast for available loads, trucks, and driver-needed notices.</p>
                      </div>
                      <Megaphone className="h-5 w-5 text-[#276EF1]" />
                    </div>
                    <div className="mt-4 space-y-3">
                      {newsFeed.slice(0, 5).map(post => (
                        <div key={post.postId} className="rounded-2xl border border-zinc-900 bg-zinc-950 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">{post.category}</p>
                            <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-600">{post.updatedAt}</span>
                          </div>
                          <h4 className="mt-2 text-sm font-black">{post.title}</h4>
                          <p className="mt-1 text-xs text-zinc-400">{post.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <h3 className="text-lg font-black">Fleet posts</h3>
                    <div className="mt-4 space-y-3">
                      {fleetPosts.slice(0, 5).map(post => (
                        <button key={post.postId} onClick={() => setSelectedPostId(post.postId)} className={`w-full rounded-2xl border px-4 py-4 text-left transition ${selectedPostId === post.postId ? 'border-[#276EF1]/40 bg-[#276EF1]/10' : 'border-zinc-900 bg-zinc-950 hover:border-zinc-800'}`}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">{post.type}</p>
                              <h4 className="mt-1 text-sm font-black">{post.title}</h4>
                              <p className="mt-1 text-xs text-zinc-400">{post.userName}</p>
                            </div>
                            <span className="rounded-full border border-zinc-800 bg-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-300">{post.verificationStatus}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {activePost && (
                    <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-black">Conversation</h3>
                          <p className="text-sm text-zinc-400">{activePost.title}</p>
                        </div>
                        <Users className="h-5 w-5 text-[#276EF1]" />
                      </div>
                      <div className="mt-4 rounded-2xl border border-zinc-900 bg-black p-4 text-sm text-zinc-300">
                        {(postMessages[activePost.postId] || []).length === 0 ? 'No messages yet.' : (postMessages[activePost.postId] || []).join('\n')}
                      </div>
                      <div className="mt-4 flex gap-3">
                        <input value={messageDraft} onChange={e => setMessageDraft(e.target.value)} placeholder="Type secure message..." className="min-w-0 flex-1 rounded-2xl border border-zinc-900 bg-zinc-950 px-4 py-3 text-sm outline-none" />
                        <button onClick={sendMessage} className="rounded-2xl bg-[#276EF1] px-4 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-white">Send</button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activePhase === 'phase4' && (
              <motion.div key="phase4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="grid gap-6 xl:grid-cols-[0.98fr_1.02fr]">
                <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                  <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#276EF1]">Phase 4</p>
                  <h2 className="mt-2 text-2xl font-black">AI load matching</h2>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">Matching is currently deterministic and explainable. That makes it safe to ship now and ready to swap for a real model later.</p>

                  <div className="mt-5 space-y-3">
                    {aiMatches.length === 0 ? (
                      <p className="text-sm text-zinc-500">No loads available for matching.</p>
                    ) : aiMatches.map(({ load, score, reasons }) => (
                      <div key={load.loadId} className="rounded-2xl border border-zinc-900 bg-zinc-950 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">{load.loadId}</p>
                            <h4 className="mt-1 text-sm font-black">{load.cargoType}</h4>
                            <p className="mt-1 text-xs text-zinc-400">{load.pickupLocation} → {load.deliveryLocation}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-black text-[#276EF1]">{score}</p>
                            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-600">score</p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {reasons.map(reason => <span key={reason} className="rounded-full border border-zinc-800 bg-black px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-zinc-300">{reason}</span>)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <div className="flex items-center gap-3">
                      <Bot className="h-5 w-5 text-[#276EF1]" />
                      <h3 className="text-lg font-black">Matching inputs</h3>
                    </div>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <div className="rounded-2xl border border-zinc-900 bg-black p-4"><p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Verified profile</p><p className="mt-2 text-sm font-black">{userProfile.kycStatus === 'verified' ? 'yes' : 'pending'}</p></div>
                      <div className="rounded-2xl border border-zinc-900 bg-black p-4"><p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Role</p><p className="mt-2 text-sm font-black">{roleText(userProfile.role)}</p></div>
                      <div className="rounded-2xl border border-zinc-900 bg-black p-4"><p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Trust</p><p className="mt-2 text-sm font-black">{userProfile.trustScore}</p></div>
                      <div className="rounded-2xl border border-zinc-900 bg-black p-4"><p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Open loads</p><p className="mt-2 text-sm font-black">{aiMatches.length}</p></div>
                    </div>
                  </div>

                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <h3 className="text-lg font-black">Explainability</h3>
                    <div className="mt-4 space-y-3 text-sm text-zinc-400">
                      <div className="flex items-center justify-between"><span>Route fit</span><span className="text-white">weighted</span></div>
                      <div className="flex items-center justify-between"><span>Verification</span><span className="text-white">gated</span></div>
                      <div className="flex items-center justify-between"><span>Trust score</span><span className="text-white">applied</span></div>
                      <div className="flex items-center justify-between"><span>Price corridor</span><span className="text-white">considered</span></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activePhase === 'phase5' && (
              <motion.div key="phase5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="grid gap-6 xl:grid-cols-[1fr_0.98fr]">
                <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                  <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#276EF1]">Phase 5</p>
                  <h2 className="mt-2 text-2xl font-black">Maps and live tracking</h2>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">Tracking data is now stored in the load record and can be connected to a live map provider later without changing the UI contract.</p>

                  {activeLoad ? (
                    <div className="mt-5 rounded-[28px] border border-zinc-900 bg-black p-5">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Selected load</p>
                          <h3 className="mt-1 text-lg font-black">{activeLoad.cargoType}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">Status</p>
                          <p className="text-sm font-black">{activeLoad.status}</p>
                        </div>
                      </div>

                      <div className="mt-5 h-72 rounded-[28px] border border-zinc-900 bg-[radial-gradient(circle_at_center,rgba(39,110,241,0.12),transparent_58%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01))] p-5">
                        <div className="grid h-full grid-cols-2 gap-4">
                          <div className="rounded-3xl border border-zinc-900 bg-black/50 p-4">
                            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Origin</p>
                            <p className="mt-2 text-sm font-black">{activeLoad.pickupLocation}</p>
                          </div>
                          <div className="rounded-3xl border border-zinc-900 bg-black/50 p-4 text-right">
                            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Destination</p>
                            <p className="mt-2 text-sm font-black">{activeLoad.deliveryLocation}</p>
                          </div>
                          <div className="col-span-2 flex items-center justify-between rounded-3xl border border-[#276EF1]/20 bg-[#276EF1]/10 px-5 py-4">
                            <div>
                              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#276EF1]">Current GPS pulse</p>
                              <p className="mt-1 text-sm font-black">{activeLoad.trackingGps ? `${activeLoad.trackingGps.lat.toFixed(4)}, ${activeLoad.trackingGps.lng.toFixed(4)}` : 'No active telemetry yet'}</p>
                            </div>
                            <Compass className="h-8 w-8 text-[#276EF1]" />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 space-y-3">
                        <div className="flex items-center justify-between text-sm text-zinc-400"><span>Transit progress</span><span className="text-white">{trackingProgress}%</span></div>
                        <div className="h-2 overflow-hidden rounded-full bg-zinc-900">
                          <div className="h-full rounded-full bg-[#276EF1] transition-all duration-500" style={{ width: `${trackingProgress}%` }} />
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button onClick={advanceLoad} className="rounded-2xl bg-[#276EF1] px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-white transition hover:bg-[#1e5ad4]">Push live update</button>
                        <button onClick={async () => {
                          const confirmed: FreightLoad = { ...activeLoad, status: 'confirmed', podVerifiedAt: nowIso(), updatedAt: nowIso() };
                          await dbService.persistLoad(confirmed);
                          await refreshData(activeLoad.loadId, selectedPostId || undefined);
                        }} className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-emerald-400 transition hover:bg-emerald-500/15">Confirm delivery</button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-[28px] border border-zinc-900 bg-black p-5 text-sm text-zinc-400">No load selected yet. Create one in Phase 2 first.</div>
                  )}
                </div>

                <div className="space-y-6">
                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <div className="flex items-center gap-3">
                      <Waves className="h-5 w-5 text-[#276EF1]" />
                      <h3 className="text-lg font-black">Tracking notes</h3>
                    </div>
                    <div className="mt-4 space-y-3 text-sm text-zinc-400">
                      <div className="flex items-center justify-between"><span>Pulse count</span><span className="text-white">{tick}</span></div>
                      <div className="flex items-center justify-between"><span>POD capture</span><span className={activeLoad?.podPhotoUrl ? 'text-emerald-400' : 'text-amber-400'}>{activeLoad?.podPhotoUrl ? 'uploaded' : 'pending'}</span></div>
                      <div className="flex items-center justify-between"><span>Tracking state</span><span className="text-white">{activeLoad?.status || 'idle'}</span></div>
                    </div>
                  </div>

                  <div className="rounded-[28px] border border-zinc-900 bg-[#090909] p-6">
                    <h3 className="text-lg font-black">Selected loads</h3>
                    <div className="mt-4 space-y-3">
                      {loads.slice(0, 5).map(load => (
                        <button key={load.loadId} onClick={() => setSelectedLoadId(load.loadId)} className={`w-full rounded-2xl border px-4 py-4 text-left transition ${selectedLoadId === load.loadId ? 'border-[#276EF1]/40 bg-[#276EF1]/10' : 'border-zinc-900 bg-zinc-950 hover:border-zinc-800'}`}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500">{load.loadId}</p>
                              <h4 className="mt-1 text-sm font-black">{load.cargoType}</h4>
                              <p className="mt-1 text-xs text-zinc-400">{load.pickupLocation} → {load.deliveryLocation}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">{load.status}</p>
                              <p className="text-xs text-white">{load.carrierId ? 'assigned' : 'open'}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
