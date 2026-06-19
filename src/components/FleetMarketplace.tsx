import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  MapPin, 
  Briefcase, 
  Clock, 
  ShieldCheck, 
  MessageSquare, 
  Send, 
  RefreshCw, 
  X, 
  FileCheck, 
  Sparkles, 
  Truck, 
  User, 
  AlertCircle,
  TrendingUp,
  Award,
  Plus
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { UserProfile, FleetMarketPost, FleetMessage, UserRole } from '../types';
import TrustAnalytics from './TrustAnalytics';

interface FleetMarketplaceProps {
  userProfile: UserProfile | null;
  setActiveTab: (tab: 'board' | 'post' | 'manage' | 'tracking' | 'disputes' | 'db_schema' | 'design_presets' | 'archive' | 'fleet_market') => void;
}

export default function FleetMarketplace({ userProfile, setActiveTab }: FleetMarketplaceProps) {
  const [posts, setPosts] = useState<FleetMarketPost[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Navigation inside the marketplace
  const [activeSubTab, setActiveSubTab] = useState<'feed' | 'owner_portal' | 'trust_analytics'>('feed');
  
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [postTypeFilter, setPostTypeFilter] = useState<'all' | 'driver_wanted' | 'truck_for_rent'>('all');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<'all' | 'Light Truck' | 'Medium Truck' | 'Heavy Truck' | 'Extra Heavy'>('all');
  const [locationFilter, setLocationFilter] = useState<'all' | 'Gaborone' | 'Regional'>('all');
  
  // New Post Form States
  const [formType, setFormType] = useState<'driver_wanted' | 'truck_for_rent'>('driver_wanted');
  const [formTitle, setFormTitle] = useState('');
  const [formVehicleType, setFormVehicleType] = useState<'Light Truck' | 'Medium Truck' | 'Heavy Truck' | 'Extra Heavy'>('Medium Truck');
  const [formLocation, setFormLocation] = useState<'Gaborone' | 'Regional'>('Gaborone');
  const [formDuration, setFormDuration] = useState('Weekly');
  const [formExperience, setFormExperience] = useState('3+ Years Class EC');
  const [formRateBwp, setFormRateBwp] = useState<number>(5000);
  const [formVehicleSpec, setFormVehicleSpec] = useState('');
  const [formRequirements, setFormRequirements] = useState('');
  
  // New Post verification document simulation
  const [docType, setDocType] = useState<'license' | 'registration'>('license');
  const [docNumber, setDocNumber] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  // Selected post for active in-app chat
  const [selectedPostForChat, setSelectedPostForChat] = useState<FleetMarketPost | null>(null);
  const [chatMessages, setChatMessages] = useState<FleetMessage[]>([]);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isRefreshingMessages, setIsRefreshingMessages] = useState(false);

  // Load posts initially
  const loadPosts = async () => {
    setLoading(true);
    const data = await dbService.fetchFleetPosts();
    // Seed default items if the marketplace is empty
    if (data.length === 0) {
      const seedPosts: FleetMarketPost[] = [
        {
          postId: 'post-seed-1',
          userId: 'user-seed-fleet1',
          userName: 'Kagiso Tshiping (Sefalana Logistics)',
          userEmail: 'k.tshiping@sefalana.co.bw',
          userRole: 'fleet_manager',
          type: 'driver_wanted',
          title: 'Heavy Truck Driver Needed for Gaborone to Francistown Route',
          vehicleType: 'Heavy Truck',
          locationType: 'Regional',
          duration: 'Long-Term Contract',
          experienceRequiredOrOffered: '5+ Years with Class EC license',
          rateBwp: 12500,
          driverRequirements: 'Valid Class EC, PrDP Goods, Clean safety record verified by DRTS.',
          verificationStatus: 'verified',
          verifiedDocuments: {
            uploadedFileName: 'drts_driving_license_verified.pdf',
            licenseNumber: 'DL-BOTS-9921-X',
            timestamp: new Date().toISOString()
          },
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
          updatedAt: new Date().toISOString()
        },
        {
          postId: 'post-seed-2',
          userId: 'user-seed-driver1',
          userName: 'Mpho Molosi',
          userEmail: 'mpho@molositrans.bw',
          userRole: 'owner_driver',
          type: 'truck_for_rent',
          title: 'Premium Flatbed Interlink Available for Rent',
          vehicleType: 'Extra Heavy',
          locationType: 'Gaborone',
          duration: 'Monthly Rental',
          experienceRequiredOrOffered: 'Well Maintained mechanical horse',
          rateBwp: 45000,
          vehicleSpec: 'Scania R500 Flatbed Tri-axle with active vehicle telemetry tracking.',
          verificationStatus: 'verified',
          verifiedDocuments: {
            uploadedFileName: 'scania_registration_bluebook.pdf',
            registrationNumber: 'B-991-AXY',
            timestamp: new Date().toISOString()
          },
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
          updatedAt: new Date().toISOString()
        },
        {
          postId: 'post-seed-3',
          userId: 'user-seed-fleet2',
          userName: 'Baboloki Segwagwa',
          userEmail: 'bseg@botsfleet.co.bw',
          userRole: 'fleet_manager',
          type: 'driver_wanted',
          title: 'Light Delivery Van Driver Wanted - Festive Period',
          vehicleType: 'Light Truck',
          locationType: 'Gaborone',
          duration: '3 Weeks Short-term',
          experienceRequiredOrOffered: 'No complex license, standard Class B',
          rateBwp: 4500,
          driverRequirements: 'Knowledge of Gaborone suburban blocks. Trust score of 70+ preferred.',
          verificationStatus: 'unverified',
          createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
          updatedAt: new Date().toISOString()
        }
      ];
      
      // Save seeds sequentially
      for (const p of seedPosts) {
        await dbService.persistFleetPost(p);
      }
      setPosts(seedPosts);
    } else {
      setPosts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Secure real-time polling simulation for Chat Feed
  useEffect(() => {
    if (!selectedPostForChat) {
      setChatMessages([]);
      return;
    }

    const fetchMessages = async () => {
      setIsRefreshingMessages(true);
      const msgs = await dbService.fetchFleetMessages(selectedPostForChat.postId);
      // Sort messages chronologically
      msgs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      setChatMessages(msgs);
      setIsRefreshingMessages(false);
    };

    fetchMessages();

    // Start 4s polling intervals to support dynamic updates
    const messageInterval = setInterval(() => {
      fetchMessages();
    }, 4000);

    return () => clearInterval(messageInterval);
  }, [selectedPostForChat]);

  // Derived filter calculations
  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      const matchesSearch = 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (post.vehicleSpec && post.vehicleSpec.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (post.driverRequirements && post.driverRequirements.toLowerCase().includes(searchTerm.toLowerCase())) ||
        post.userName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = postTypeFilter === 'all' ? true : post.type === postTypeFilter;
      const matchesVehicle = vehicleTypeFilter === 'all' ? true : post.vehicleType === vehicleTypeFilter;
      const matchesLocation = locationFilter === 'all' ? true : post.locationType === locationFilter;

      return matchesSearch && matchesType && matchesVehicle && matchesLocation;
    });
  }, [posts, searchTerm, postTypeFilter, vehicleTypeFilter, locationFilter]);

  // Handle mock file selection/drag-and-drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      simulateFileUpload(file.name, file.size);
    }
  };

  const triggerMockFileSelection = () => {
    const names = [
      'sadc_carrier_license_audit_stamp.pdf',
      'botswana_bluebook_certificate_scania.pdf',
      'operator_permit_drts_valid.pdf',
      'public_liability_insurance_policy.pdf'
    ];
    const pickedName = names[Math.floor(Math.random() * names.length)];
    const size = `${(Math.random() * (2.8 - 0.4) + 0.4).toFixed(2)} MB`;
    simulateFileUpload(pickedName, size);
  };

  const simulateFileUpload = (name: string, sizeStr: string | number) => {
    setIsUploading(true);
    const resolvedSize = typeof sizeStr === 'number' ? `${(sizeStr / (1024 * 1024)).toFixed(2)} MB` : sizeStr;
    setTimeout(() => {
      setUploadedFile({ name, size: resolvedSize });
      setIsUploading(false);
    }, 1200);
  };

  // Submit listing to database
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const email = userProfile?.email || 'guest@loadmate.co.bw';
    const name = userProfile?.fullName || 'Anonymous User';
    const role = userProfile?.role || 'owner_driver';
    const uid = userProfile?.userId || `user-${Math.floor(Math.random() * 900000 + 100000)}`;

    const newPostId = `post-${Math.floor(Math.random() * 900000 + 100000)}`;

    const newPost: FleetMarketPost = {
      postId: newPostId,
      userId: uid,
      userName: name,
      userEmail: email,
      userRole: role,
      type: formType,
      title: formTitle,
      vehicleType: formVehicleType,
      locationType: formLocation,
      duration: formDuration,
      experienceRequiredOrOffered: formExperience,
      rateBwp: formRateBwp,
      vehicleSpec: formType === 'truck_for_rent' ? formVehicleSpec : undefined,
      driverRequirements: formType === 'driver_wanted' ? formRequirements : undefined,
      verificationStatus: uploadedFile ? 'verified' : 'unverified',
      verifiedDocuments: uploadedFile ? {
        uploadedFileName: uploadedFile.name,
        registrationNumber: docType === 'registration' ? docNumber : undefined,
        licenseNumber: docType === 'license' ? docNumber : undefined,
        timestamp: new Date().toISOString()
      } : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setLoading(true);
    await dbService.persistFleetPost(newPost);
    
    // Clear state
    setFormTitle('');
    setFormVehicleSpec('');
    setFormRequirements('');
    setDocNumber('');
    setUploadedFile(null);
    
    // Refresh posts & switch to feed
    await loadPosts();
    setActiveSubTab('feed');
  };

  // Delete listing from database
  const handleDeletePost = async (postId: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    setLoading(true);
    await dbService.deleteFleetPost(postId);
    await loadPosts();
  };

  // Handle sending safe inside app secure message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageContent.trim() || !selectedPostForChat) return;

    const senderId = userProfile?.userId || 'guest-user-uid';
    const senderName = userProfile?.fullName || 'Interested Carrier';

    const newMessage: FleetMessage = {
      messageId: `msg-${Date.now()}-${Math.floor(Math.random() * 9000)}`,
      postId: selectedPostForChat.postId,
      senderId,
      senderName,
      receiverId: selectedPostForChat.userId,
      content: newMessageContent.trim(),
      createdAt: new Date().toISOString()
    };

    setIsSendingMessage(true);
    await dbService.persistFleetMessage(selectedPostForChat.postId, newMessage);
    setNewMessageContent('');
    setIsSendingMessage(false);

    // Refresh instantly
    const msgs = await dbService.fetchFleetMessages(selectedPostForChat.postId);
    msgs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    setChatMessages(msgs);
  };

  return (
    <div className="space-y-8 font-sans text-slate-100">
      
      {/* Visual Header Banner conforming to Vision 2031 */}
      <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-6 sm:p-8 text-left relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#0abab5]/5 rounded-full filter blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#0abab5]/10 border border-[#0abab5]/20 rounded-full text-[#0abab5] text-xs font-mono font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>VISION 2031 LOGISTICS NETWORK</span>
            </div>
            <h2 className="text-3xl font-medium tracking-tight text-white font-serif">
              Fleet Marketplace <span className="font-serif italic text-zinc-400 font-light normal-case">Collaborative Hub</span>
            </h2>
            <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
              Connect Fleet Owners looking for professional SADC drivers with owner-drivers seeking truck rentals. Includes ex-ante licensing checks, compliance documents audit and secure communication logs to protect contact details.
            </p>
          </div>

          {/* Sub-Tabs: Browse Feed vs Owner Portal */}
          <div className="bg-[#050505] p-1 border border-zinc-800 rounded-xl flex items-center shrink-0">
            <button
              onClick={() => setActiveSubTab('feed')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all outline-none cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'feed' 
                  ? 'bg-[#0abab5] text-black shadow-md font-bold' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Active Feed</span>
            </button>
            <button
              onClick={() => setActiveSubTab('owner_portal')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all outline-none cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'owner_portal' 
                  ? 'bg-[#0abab5] text-black shadow-md font-bold' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post Ad / Rental</span>
            </button>
            <button
              onClick={() => setActiveSubTab('trust_analytics')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all outline-none cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'trust_analytics' 
                  ? 'bg-[#0abab5] text-black shadow-md font-bold' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Trust Analytics</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFTSIDE COLUMN (col-span 8) -> Feed/Post List or Post opportunity Form */}
        <div className="lg:col-span-8 space-y-6">
          
          {activeSubTab === 'feed' ? (
            <>
              {/* Search and Filters panel */}
              <div className="bg-[#121212] border border-zinc-900 rounded-2xl p-4 sm:p-5 text-left space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#0abab5]" />
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-350">
                      Search & Operational Filtration
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-zinc-500">
                    Showing {filteredPosts.length} matches
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* Text search bar */}
                  <div className="md:col-span-4 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Keyword Search..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-black border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-[#0abab5] transition-all"
                    />
                  </div>

                  {/* Post Type filter */}
                  <div className="md:col-span-2.8">
                    <select
                      value={postTypeFilter}
                      onChange={e => setPostTypeFilter(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-black border border-zinc-800 rounded-xl text-xs text-zinc-300 outline-none focus:border-[#0abab5] cursor-pointer"
                    >
                      <option value="all">All Post Types</option>
                      <option value="driver_wanted">Drivers Wanted</option>
                      <option value="truck_for_rent">Trucks for Rent</option>
                    </select>
                  </div>

                  {/* Vehicle Class Filter */}
                  <div className="md:col-span-2.8">
                    <select
                      value={vehicleTypeFilter}
                      onChange={e => setVehicleTypeFilter(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-black border border-zinc-800 rounded-xl text-xs text-zinc-300 outline-none focus:border-[#0abab5] cursor-pointer"
                    >
                      <option value="all">All Vehicles</option>
                      <option value="Light Truck">Light Truck</option>
                      <option value="Medium Truck">Medium Truck</option>
                      <option value="Heavy Truck">Heavy Truck</option>
                      <option value="Extra Heavy">Extra Heavy</option>
                    </select>
                  </div>

                  {/* Regional Location Filter */}
                  <div className="md:col-span-2.4">
                    <select
                      value={locationFilter}
                      onChange={e => setLocationFilter(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-black border border-zinc-800 rounded-xl text-xs text-zinc-300 outline-none focus:border-[#0abab5] cursor-pointer"
                    >
                      <option value="all">All Locations</option>
                      <option value="Gaborone">Gaborone Only</option>
                      <option value="Regional">Regional / SADC</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Listings Loop */}
              {loading ? (
                <div className="py-24 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 animate-spin text-[#0abab5] mx-auto" />
                  <p className="text-xs text-zinc-500 font-mono">Syncing ex-ante marketplace data...</p>
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="bg-[#121212] border border-zinc-900 rounded-2xl py-20 px-6 text-center space-y-3">
                  <Truck className="w-12 h-12 text-zinc-700 mx-auto stroke-1" />
                  <h4 className="text-sm font-bold text-zinc-300 font-serif">No Live Postings Match</h4>
                  <p className="text-xs text-zinc-550 max-w-sm mx-auto leading-relaxed">
                    Try adjusting your search criteria, or head to the Owner Portal to establish a new "Driver Wanted" ad or "Truck for Rent" leasing.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5">
                  {filteredPosts.map(post => {
                    const isMyOwnPost = userProfile && post.userId === userProfile.userId;
                    return (
                      <div 
                        key={post.postId}
                        className="bg-[#121212] border border-zinc-900 rounded-2xl p-5 hover:border-[#0abab5]/30 transition-all text-left space-y-4 relative overflow-hidden group"
                      >
                        {/* Background subtle color indicator */}
                        <div className={`absolute top-0 left-0 w-1.5 h-full ${
                          post.type === 'driver_wanted' ? 'bg-[#0abab5]' : 'bg-amber-500'
                        }`} />

                        {/* Heading header row */}
                        <div className="flex flex-wrap items-start justify-between gap-3 pl-2">
                          <div className="space-y-1 max-w-lg">
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold tracking-wider border ${
                                post.type === 'driver_wanted' 
                                  ? 'bg-[#0abab5]/10 text-[#0abab5] border-[#0abab5]/20' 
                                  : 'bg-amber-500/10 text-amber-500 border-amber-550/20'
                              }`}>
                                {post.type === 'driver_wanted' ? 'Driver Wanted' : 'Truck for Rent'}
                              </span>
                              
                              <span className="text-[10px] text-zinc-500 font-mono">
                                ID: {post.postId.toUpperCase()}
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-white tracking-tight leading-snug">
                              {post.title}
                            </h3>
                          </div>

                          {/* Price Display */}
                          <div className="text-right">
                            <span className="text-[9px] font-mono text-zinc-500 block uppercase">Operational Rate</span>
                            <span className="text-lg font-extrabold text-white font-mono">
                              P{post.rateBwp.toLocaleString()}<span className="text-xs font-normal text-zinc-400"> BWP</span>
                            </span>
                            <span className="text-[10px] text-zinc-400 block font-sans">
                              {post.duration}
                            </span>
                          </div>
                        </div>

                        {/* Mini Spec Badges */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0c0c0c] p-3 rounded-xl border border-zinc-900/60 pl-4">
                          <div className="space-y-0.5">
                            <span className="text-[9px] text-zinc-550 font-mono block uppercase">Vehicle Type</span>
                            <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                              <Truck className="w-3.5 h-3.5 text-[#0abab5]" />
                              {post.vehicleType}
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <span className="text-[9px] text-zinc-550 font-mono block uppercase">Operational Base</span>
                            <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                              {post.locationType}
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <span className="text-[9px] text-zinc-550 font-mono block uppercase">Experience Level</span>
                            <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                              <Briefcase className="w-3.5 h-3.5 text-zinc-500" />
                              {post.experienceRequiredOrOffered}
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <span className="text-[9px] text-zinc-550 font-mono block uppercase">License Verification</span>
                            {post.verificationStatus === 'verified' ? (
                              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                TRUST VERIFIED
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                PENDING
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Extra informational fields */}
                        <div className="pl-2 space-y-2 text-xs">
                          {post.driverRequirements && (
                            <p className="text-zinc-400 leading-normal">
                              <strong className="text-zinc-300">Driver Skill Guidelines:</strong> {post.driverRequirements}
                            </p>
                          )}
                          {post.vehicleSpec && (
                            <p className="text-zinc-400 leading-normal">
                              <strong className="text-zinc-300">Vehicle Specifications:</strong> {post.vehicleSpec}
                            </p>
                          )}
                          
                          {/* Compliance verification details indicator */}
                          {post.verificationStatus === 'verified' && post.verifiedDocuments && (
                            <div className="inline-flex items-center gap-2 p-2 bg-emerald-500/5 border border-emerald-500/10 rounded-lg text-emerald-400 text-[10px] font-mono">
                              <FileCheck className="w-3.5 h-3.5" />
                              <span>DRTS Verification File: <strong>{post.verifiedDocuments.uploadedFileName}</strong></span>
                              {post.verifiedDocuments.registrationNumber && (
                                <span className="opacity-70 ml-2">Reg: {post.verifiedDocuments.registrationNumber}</span>
                              )}
                              {post.verifiedDocuments.licenseNumber && (
                                <span className="opacity-70 ml-2">License: {post.verifiedDocuments.licenseNumber}</span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Footer details row */}
                        <div className="flex flex-wrap items-center justify-between border-t border-zinc-850/60 pt-4 pl-2">
                          <div className="text-[11px] font-sans text-zinc-400">
                            Posted by <strong className="text-zinc-300">{post.userName}</strong> • {new Date(post.createdAt).toLocaleDateString()}
                          </div>

                          <div className="flex gap-2">
                            {isMyOwnPost ? (
                              <button
                                onClick={() => handleDeletePost(post.postId)}
                                className="px-3.5 py-1.5 bg-red-650 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer outline-none"
                              >
                                Delete Ad
                              </button>
                            ) : (
                              <button
                                onClick={() => setSelectedPostForChat(post)}
                                className="px-4 py-2 bg-[#0abab5] hover:bg-[#0bd3c1] text-black font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer outline-none"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>{post.type === 'driver_wanted' ? 'Apply for this Job' : 'Request a Rental'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : activeSubTab === 'trust_analytics' ? (
            <TrustAnalytics userProfile={userProfile} />
          ) : (
            /* OWNER PORTAL / NEW POST AD COMPONENT FORM */
            <form onSubmit={handleCreatePost} className="bg-[#121212] border border-zinc-900 rounded-2xl p-5 sm:p-6 text-left space-y-6">
              <div className="border-b border-zinc-850 pb-4">
                <h3 className="text-lg font-bold text-white font-serif">Create Marketplace Entry</h3>
                <p className="text-xs text-zinc-500 font-sans mt-1">
                  Post dynamic logistics listings in adherence with Gaborone and Regional regulatory DRTS guidelines.
                </p>
              </div>

              <div className="space-y-4">
                {/* Switch Post Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Select Post Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFormType('driver_wanted');
                        setFormTitle('');
                      }}
                      className={`py-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 cursor-pointer outline-none ${
                        formType === 'driver_wanted'
                          ? 'bg-[#0abab5]/10 text-[#0abab5] border-[#0abab5]/40'
                          : 'bg-black text-zinc-400 border-zinc-800'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>Driver Wanted (Seeking Talent)</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setFormType('truck_for_rent');
                        setFormTitle('');
                      }}
                      className={`py-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 cursor-pointer outline-none ${
                        formType === 'truck_for_rent'
                          ? 'bg-[#0abab5]/10 text-[#0abab5] border-[#0abab5]/40'
                          : 'bg-black text-zinc-400 border-zinc-800'
                      }`}
                    >
                      <Truck className="w-4 h-4" />
                      <span>Truck for Rent (Offering Leasing)</span>
                    </button>
                  </div>
                </div>

                {/* Entry Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Ad Listing Title</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder={formType === 'driver_wanted' 
                      ? 'e.g., Seeking Class EC Tipper Driver for regional coal hauls' 
                      : 'e.g., 2019 Volvo FH440 tri-axle side-tipper available'
                    }
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-[#0abab5] transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Vehicle Class */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Vehicle Fleet Class</label>
                    <select
                      value={formVehicleType}
                      onChange={e => setFormVehicleType(e.target.value as any)}
                      className="w-full px-3 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white outline-none focus:border-[#0abab5] cursor-pointer"
                    >
                      <option value="Light Truck">Light Truck (Delivery Van / 3-Tonner)</option>
                      <option value="Medium Truck">Medium Truck (8-Tonner / 12-Tonner)</option>
                      <option value="Heavy Truck">Heavy Truck (Standard Horse / Tri-axle)</option>
                      <option value="Extra Heavy">Extra Heavy (Interlink / Super-Link / Multi-trailer)</option>
                    </select>
                  </div>

                  {/* Location base */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Geographic Target Base</label>
                    <select
                      value={formLocation}
                      onChange={e => setFormLocation(e.target.value as any)}
                      className="w-full px-3 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white outline-none focus:border-[#0abab5] cursor-pointer"
                    >
                      <option value="Gaborone">Gaborone (Metropolitan Area)</option>
                      <option value="Regional">Regional (Francistown, Maun & SADC Transit)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Duration */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Contract Duration</label>
                    <select
                      value={formDuration}
                      onChange={e => setFormDuration(e.target.value)}
                      className="w-full px-3 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white outline-none focus:border-[#0abab5] cursor-pointer"
                    >
                      <option value="Daily">Daily Leasing</option>
                      <option value="Weekly">Weekly Rental</option>
                      <option value="Monthly">Monthly Rental Contract</option>
                      <option value="Long-Term Contract">Long-Term (6+ Months / Retainer)</option>
                    </select>
                  </div>

                  {/* Driver Experience */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Experience Rating Required</label>
                    <select
                      value={formExperience}
                      onChange={e => setFormExperience(e.target.value)}
                      className="w-full px-3 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white outline-none focus:border-[#0abab5] cursor-pointer"
                    >
                      <option value="No license required">Light - Class B sufficient</option>
                      <option value="2+ Years Clean Record">2+ Years Class B / C1</option>
                      <option value="3+ Years Class EC">3+ Years Heavy (Class EC)</option>
                      <option value="5+ Years SADC Transit">5+ Years Regional Heavy (SADC / PrDP Goods)</option>
                    </select>
                  </div>

                  {/* Operational Rate (BWP) */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Rate / Pay (BWP)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">P</span>
                      <input
                        type="number"
                        min={500}
                        max={1000000}
                        required
                        value={formRateBwp}
                        onChange={e => setFormRateBwp(parseInt(e.target.value) || 0)}
                        className="w-full pl-7 pr-3 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white font-mono outline-none focus:border-[#0abab5] transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Conditional Fields */}
                {formType === 'driver_wanted' ? (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Driver Skill Guidelines & Requirements</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Specify required permits (PrDP), routes, cargo hazard verification status, security clearance and typical shifts."
                      value={formRequirements}
                      onChange={e => setFormRequirements(e.target.value)}
                      className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-[#0abab5] transition-all leading-normal"
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Vehicle Specifications</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Specify vehicle year of manufacture, payload weight bounds, mechanical conditions, insurance details and SADC transporter endorsements."
                      value={formVehicleSpec}
                      onChange={e => setFormVehicleSpec(e.target.value)}
                      className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 outline-none focus:border-[#0abab5] transition-all leading-normal"
                    />
                  </div>
                )}

                {/* Trust and Compliance document verification block */}
                <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                    <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      Compliance Licensing Trust Badge Upload
                    </span>
                    <span className="text-[9px] text-zinc-500 font-mono">VISION 2031 SYSTEM SUITE</span>
                  </div>

                  <p className="text-[11px] text-zinc-450 leading-relaxed font-sans mt-1">
                    To maintain professional standards, upload your vehicle registration certificate (for Truck rentals) or driving permits to instantly secure the <strong>DRTS TRUST VERIFIED</strong> badge on your listing.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3 text-left">
                      {/* Document details */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">Document Purpose</label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDocType('license');
                              setDocNumber('');
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none cursor-pointer outline-none ${
                              docType === 'license' 
                                ? 'bg-amber-500 text-black' 
                                : 'bg-black text-zinc-400 border border-zinc-900'
                            }`}
                          >
                            Driver Permit / License
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDocType('registration');
                              setDocNumber('');
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none cursor-pointer outline-none ${
                              docType === 'registration' 
                                ? 'bg-amber-500 text-black' 
                                : 'bg-black text-zinc-400 border border-zinc-900'
                            }`}
                          >
                            Transporter bluebook / Bluebook
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide">
                          {docType === 'license' ? 'Driving License Number' : 'Vehicle Reg. / Chassis Number'}
                        </label>
                        <input
                          type="text"
                          placeholder={docType === 'license' ? 'DL-BOTS-XXX-23' : 'B-991-AXY'}
                          value={docNumber}
                          onChange={e => setDocNumber(e.target.value)}
                          className="w-full px-3 py-2 bg-black border border-zinc-850 rounded-lg text-xs text-white placeholder-zinc-650 font-mono outline-none focus:border-[#0abab5]"
                        />
                      </div>
                    </div>

                    {/* Integrated drag and drop */}
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={triggerMockFileSelection}
                      className={`border-2 border-dashed rounded-xl p-4 flex flex-col justify-center items-center text-center cursor-pointer transition-all ${
                        isDragOver ? 'border-[#0abab5] bg-[#0abab5]/5' : 'border-zinc-800 hover:border-zinc-700 bg-black/60'
                      }`}
                    >
                      {isUploading ? (
                        <div className="space-y-2">
                          <RefreshCw className="w-5 h-5 animate-spin text-amber-400 mx-auto" />
                          <span className="text-[10px] font-mono text-zinc-400 block">Analyzing security signatures...</span>
                        </div>
                      ) : uploadedFile ? (
                        <div className="space-y-1">
                          <FileCheck className="w-6 h-6 text-emerald-400 mx-auto" />
                          <span className="text-[11px] font-semibold text-zinc-300 block truncate max-w-[200px]">
                            {uploadedFile.name}
                          </span>
                          <span className="text-[9px] font-mono text-zinc-500 block">
                            Size: {uploadedFile.size} • Verified Sign
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <Plus className="w-5 h-5 text-zinc-550 mx-auto" />
                          <span className="text-[11px] font-semibold text-zinc-400 block">Drag file here or Click to select</span>
                          <span className="text-[9px] font-mono text-zinc-600 block uppercase">PNG, PDF (MAX 3MB)</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit CTA button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-[#0abab5] hover:bg-[#0bd3c1] font-bold text-xs uppercase tracking-wider text-black rounded-xl transition-all shadow-md cursor-pointer outline-none flex items-center justify-center gap-1.5"
              >
                <span>Publish Listing to Marketplace</span>
              </button>
            </form>
          )}

        </div>

        {/* RIGHTSIDE COLUMN (col-span 4) -> Secured Chat / Direct interaction drawer or Hub Stats */}
        <div className="lg:col-span-4 space-y-6">
          
          {selectedPostForChat ? (
            /* ACTIVE IN-APP CHAT FEED PANEL */
            <div className="bg-[#121212] border border-[#0abab5]/30 rounded-2xl overflow-hidden shadow-lg animate-in fade-in duration-250 flex flex-col h-[520px] text-left">
              
              {/* Header */}
              <div className="bg-black p-4 border-b border-zinc-850 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Secure P2P Chat
                    </h4>
                    <span className="text-[10px] text-[#0abab5] block leading-none font-mono font-bold truncate max-w-[170px]">
                      Post: {selectedPostForChat.title}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedPostForChat(null)}
                  className="p-1 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat message history list */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[#080808]/50">
                <div className="p-3 bg-[#111] border border-zinc-900 rounded-xl text-[11px] text-zinc-400 leading-relaxed text-center space-y-1 select-none">
                  <span className="text-amber-400 font-bold uppercase block font-mono text-[9px] tracking-widest flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> SECURE CONVERSATION
                  </span>
                  <p>
                    Transporter personal contacts are masked to protect personal contact details in line with ex-ante guidelines. Communicate safely below.
                  </p>
                </div>

                {chatMessages.length === 0 ? (
                  <div className="py-20 text-center space-y-1 select-none">
                    <MessageSquare className="w-8 h-8 text-zinc-800 mx-auto stroke-1" />
                    <p className="text-[11px] text-zinc-550 font-mono">No messages yet. Send an application or request rental.</p>
                  </div>
                ) : (
                  chatMessages.map(msg => {
                    const isMyOwnMessage = userProfile && msg.senderId === userProfile.userId;
                    return (
                      <div 
                        key={msg.messageId} 
                        className={`flex flex-col max-w-[85%] ${
                          isMyOwnMessage ? 'ml-auto items-end' : 'mr-auto items-start'
                        }`}
                      >
                        <span className="text-[9px] text-zinc-500 font-mono mb-0.5">
                          {isMyOwnMessage ? 'You' : msg.senderName}
                        </span>
                        
                        <div className={`p-3 rounded-2xl text-xs leading-normal ${
                          isMyOwnMessage 
                            ? 'bg-[#0abab5] text-black rounded-tr-none font-medium' 
                            : 'bg-[#1a1a1a] text-zinc-200 border border-zinc-850 rounded-tl-none'
                        }`}>
                          {msg.content}
                        </div>

                        <span className="text-[8px] text-zinc-650 font-mono mt-0.5">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Input Footer */}
              <form onSubmit={handleSendMessage} className="p-3.5 bg-black border-t border-zinc-850 flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Type secure message..."
                  value={newMessageContent}
                  onChange={e => setNewMessageContent(e.target.value)}
                  className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-855 rounded-xl text-xs text-white placeholder-zinc-550 outline-none focus:border-[#0abab5]"
                />
                
                <button
                  type="submit"
                  disabled={isSendingMessage || !newMessageContent.trim()}
                  className="p-2.5 bg-[#0abab5] hover:bg-[#0bd3c1] text-black disabled:opacity-40 rounded-xl transition-all cursor-pointer outline-none flex items-center justify-center shrink-0"
                >
                  <Send className="w-4 h-4 text-black" fill="currentColor" />
                </button>
              </form>
            </div>
          ) : (
            /* HUB COLLABORATION STATS AND CTA */
            <div className="space-y-6">
              {/* Vision 2031 Hub Guidelines */}
              <div className="bg-[#121212] border border-zinc-900 rounded-3xl p-6 text-left space-y-4">
                <span className="font-mono text-[10px] text-[#0abab5] font-bold uppercase tracking-widest block">SOCIAL LOGISTICS HUB SPEC</span>
                <h4 className="text-sm font-semibold text-slate-200 tracking-tight leading-snug">
                  Why use LodMate Transporter Marketplace?
                </h4>
                <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                  Avoid external unsafe forums or exposed telephone contacts. Our marketplace allows direct secure messaging linked seamlessly to driver KYC credentials.
                </p>

                <div className="bg-[#050505] p-3.5 rounded-xl border border-zinc-850 space-y-2">
                  <div className="flex gap-2.5 items-center">
                    <span className="text-lg leading-none shrink-0 text-[#0abab5]">✦</span>
                    <p className="text-[11px] text-zinc-400 font-sans leading-normal">
                      <strong>Automatic Syncing:</strong> Real-time background sync checks for new messages or applications every 4 seconds.
                    </p>
                  </div>
                  <div className="flex gap-2.5 items-center">
                    <span className="text-lg leading-none shrink-0 text-[#0abab5]">✦</span>
                    <p className="text-[11px] text-zinc-400 font-sans leading-normal">
                      <strong>Escrow Safeguard:</strong> Once a driver/truck match is settled, immediately link transactions to our registered Escrow portals.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Booking CTA */}
              <div className="bg-gradient-to-br from-amber-500/5 to-amber-500/10 border border-amber-500/15 rounded-3xl p-6 text-left space-y-4 relative">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 text-[10px] font-mono font-bold">
                  <TrendingUp className="w-3 h-3" />
                  <span>DIRECT CARGO ASSIGNMENT</span>
                </div>
                
                <h4 className="text-sm font-bold text-white tracking-tight">Need Cargo Booked Instantly?</h4>
                
                <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                  Instead of fleet-hiring or driver posting, launch our 4-Step Shipping Wizard to book certified vehicles directly onto the ex-ante Load Board.
                </p>

                <button
                  onClick={() => {
                    // Transition to Post Load (Book a Truck) tab in root App
                    setActiveTab('post');
                  }}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all cursor-pointer outline-none flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Book a Truck / Load</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
