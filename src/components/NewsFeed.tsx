import React, { useState, useEffect } from 'react';
import { UserProfile, NewsFeedPost, NewsFeedCategory } from '../types';
import { dbService } from '../services/dbService';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Megaphone, Plus, Filter, Calendar, MapPin, User, Mail, 
  Phone, Trash2, Truck, FileText, Sparkles, Clock, 
  Briefcase, DollarSign, Send, CheckCircle, AlertCircle,
  Heart, Search
} from 'lucide-react';

interface NewsFeedProps {
  userProfile: UserProfile | null;
}

export default function NewsFeed({ userProfile }: NewsFeedProps) {
  const [posts, setPosts] = useState<NewsFeedPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<'all' | NewsFeedCategory | 'full_truckload' | 'ltl'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Posting modal state
  const [showPostModal, setShowPostModal] = useState<boolean>(false);
  const [category, setCategory] = useState<NewsFeedCategory>('available_load');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  
  // Custom conditional fields
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [cargoType, setCargoType] = useState('');
  const [weightTons, setWeightTons] = useState<number>(10);
  const [cargoSizeField, setCargoSizeField] = useState<'Full Truckload' | 'LTL'>('Full Truckload');
  const [truckModel, setTruckModel] = useState('');
  const [rateBwp, setRateBwp] = useState<number>(0);
  const [experienceRequired, setExperienceRequired] = useState('');
  const [licenseClass, setLicenseClass] = useState('');
  const [duration, setDuration] = useState('');
  
  // Form handling
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch news feed on load
  const loadPosts = async () => {
    setLoading(true);
    try {
      const fetched = await dbService.fetchNewsFeedPosts();
      // Sort newest first
      const sorted = fetched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPosts(sorted);
    } catch (err) {
      console.error("Error loading news feed: ", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!userProfile) {
      alert("Please sign in or register to like announcements.");
      return;
    }
    try {
      // Optimistically update local posts state for ultra responsive UI
      setPosts(prev => prev.map(p => {
        if (p.postId === postId) {
          const likes = p.likes ? [...p.likes] : [];
          const idx = likes.indexOf(userProfile.userId);
          if (idx >= 0) {
            likes.splice(idx, 1);
          } else {
            likes.push(userProfile.userId);
          }
          return { ...p, likes };
        }
        return p;
      }));

      // Call database update
      const updatedPost = await dbService.toggleLikeNewsFeedPost(postId, userProfile.userId);
      if (updatedPost) {
        // Sync final post state from server
        setPosts(prev => prev.map(p => p.postId === postId ? updatedPost : p));
      }
    } catch (err) {
      console.error("Failed to toggle like: ", err);
      // Revert if database error occurs by reloading feed
      loadPosts();
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    if (!title.trim() || !content.trim()) {
      setErrorMsg("Please fill out the post title and main description.");
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const newPost: NewsFeedPost = {
      postId: `post-${Date.now()}`,
      userId: userProfile.userId,
      userName: userProfile.fullName,
      userEmail: userProfile.email,
      userPhone: userProfile.phone || '+267 7100 0000',
      category,
      title: title.trim(),
      content: content.trim(),
      likes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      // Add conditional parameters
      ...(category === 'available_load' && {
        origin: origin.trim() || undefined,
        destination: destination.trim() || undefined,
        cargoType: cargoType.trim() || undefined,
        weightTons: Number(weightTons) || undefined,
        cargoSize: cargoSizeField,
        rateBwp: rateBwp > 0 ? Number(rateBwp) : undefined
      }),
      ...(category === 'truck_for_rent' && {
        truckModel: truckModel.trim() || undefined,
        rateBwp: rateBwp > 0 ? Number(rateBwp) : undefined,
        origin: origin.trim() || undefined,
        duration: duration.trim() || undefined
      }),
      ...(category === 'driver_needed' && {
        experienceRequired: experienceRequired.trim() || undefined,
        licenseClass: licenseClass.trim() || undefined,
        rateBwp: rateBwp > 0 ? Number(rateBwp) : undefined,
        duration: duration.trim() || undefined
      })
    };

    try {
      await dbService.persistNewsFeedPost(newPost);
      setSuccessMsg("Your announcement has been posted to the SADC network feed!");
      
      // Reset form variables
      setTitle('');
      setContent('');
      setOrigin('');
      setDestination('');
      setCargoType('');
      setWeightTons(10);
      setTruckModel('');
      setRateBwp(0);
      setExperienceRequired('');
      setLicenseClass('');
      setDuration('');

      // Reload post list
      await loadPosts();

      setTimeout(() => {
        setShowPostModal(false);
        setSuccessMsg('');
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to broadcast your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to retract this listing?")) return;
    try {
      await dbService.deleteNewsFeedPost(postId);
      setPosts(prev => prev.filter(p => p.postId !== postId));
    } catch (err) {
      console.error("Retract post failed: ", err);
      alert("Retract failed. Please check permissions.");
    }
  };

  // Filter items
  const filteredPosts = posts.filter(post => {
    // 1. Search Query Filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const inTitle = post.title?.toLowerCase().includes(q);
      const inContent = post.content?.toLowerCase().includes(q);
      const inOrigin = post.origin?.toLowerCase().includes(q);
      const inDestination = post.destination?.toLowerCase().includes(q);
      const inCargo = post.cargoType?.toLowerCase().includes(q);
      const inTruck = post.truckModel?.toLowerCase().includes(q);
      
      const matchedSearch = inTitle || inContent || inOrigin || inDestination || inCargo || inTruck;
      if (!matchedSearch) return false;
    }

    // 2. Category / Chip Filter
    if (filter === 'all') return true;
    if (filter === 'full_truckload') {
      return post.category === 'available_load' && (post.cargoSize === 'Full Truckload' || post.title.toLowerCase().includes('ftl') || post.title.toLowerCase().includes('full truckload') || post.content.toLowerCase().includes('ftl') || post.content.toLowerCase().includes('full truckload'));
    }
    if (filter === 'ltl') {
      return post.category === 'available_load' && (post.cargoSize === 'LTL' || post.title.toLowerCase().includes('ltl') || post.title.toLowerCase().includes('less than truckload') || post.content.toLowerCase().includes('ltl') || post.content.toLowerCase().includes('less than truckload'));
    }
    return post.category === filter;
  });

  const getCategoryTheme = (cat: NewsFeedCategory, cargoSize?: string) => {
    switch (cat) {
      case 'available_load':
        if (cargoSize === 'Full Truckload') {
          return {
            label: 'FULL TRUCKLOAD',
            bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
            dot: 'bg-emerald-400'
          };
        } else if (cargoSize === 'LTL') {
          return {
            label: 'LTL (PART LOAD)',
            bg: 'bg-teal-500/10 border-teal-500/20 text-teal-450 text-teal-400',
            dot: 'bg-teal-400'
          };
        }
        return {
          label: 'LOAD AVAILABLE',
          bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
          dot: 'bg-emerald-400'
        };
      case 'truck_for_rent':
        return {
          label: 'TRUCK FOR RENT',
          bg: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
          dot: 'bg-blue-400'
        };
      case 'driver_needed':
        return {
          label: 'DRIVER NEEDED',
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
          dot: 'bg-amber-400'
        };
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Header Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.04),transparent_50%)] pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 text-left">
            <span className="text-[10px] font-mono font-bold tracking-widest text-amber-500 uppercase block mb-1">
              SADC LOGISTICS COMMUNITY PORTAL
            </span>
            <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight">
              Logistics News Feed & Ads
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Post instant notifications, rent a truck, list driver availabilities, or advertise available cargo manifests. Direct peer-to-peer connection for immediate contract scheduling.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!userProfile) {
                alert("Please authenticate to post an announcement.");
                return;
              }
              setShowPostModal(true);
            }}
            className="self-start sm:self-center px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold font-mono rounded-xl flex items-center gap-1.5 transition-all outline-none"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>Post New Ad</span>
          </button>
        </div>
      </div>

      {/* Search & Keyword Filter Bar */}
      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
            <Search className="w-4 h-4 text-slate-500" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search announcements (e.g. Maize, Francistown, Volvo, EC)..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 placeholder:text-slate-500 font-sans text-left"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[10px] text-slate-500 hover:text-slate-300 font-mono focus:outline-none"
            >
              Clear
            </button>
          )}
        </div>
        <div className="text-[10px] text-slate-500 font-mono text-right w-full md:w-auto">
          {searchQuery ? (
            <span>Found <strong className="text-amber-400">{filteredPosts.length}</strong> matching post(s)</span>
          ) : (
            <span className="text-slate-500">Peer-to-peer contracting enabled</span>
          )}
        </div>
      </div>

      {/* Filtering Tab Rail */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-thin">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-bold font-mono rounded-xl border transition-all whitespace-nowrap outline-none ${
              filter === 'all'
                ? 'bg-slate-800 text-slate-100 border-slate-700'
                : 'text-slate-400 hover:text-slate-200 border-transparent bg-slate-900/40 hover:bg-slate-900'
            }`}
          >
            All Announcements
          </button>
          
          <button
            onClick={() => setFilter('full_truckload')}
            className={`px-3 py-1.5 text-xs font-bold font-mono rounded-xl border transition-all whitespace-nowrap flex items-center gap-1.5 outline-none ${
              filter === 'full_truckload'
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 border-transparent bg-slate-900/40 hover:bg-slate-900'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Full Truckload</span>
          </button>

          <button
            onClick={() => setFilter('ltl')}
            className={`px-3 py-1.5 text-xs font-bold font-mono rounded-xl border transition-all whitespace-nowrap flex items-center gap-1.5 outline-none ${
              filter === 'ltl'
                ? 'bg-teal-500/15 text-teal-400 border-teal-500/30'
                : 'text-slate-400 hover:text-slate-200 border-transparent bg-slate-900/40 hover:bg-slate-900'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
            <span>LTL (Part Loads)</span>
          </button>

          <button
            onClick={() => setFilter('truck_for_rent')}
            className={`px-3 py-1.5 text-xs font-bold font-mono rounded-xl border transition-all whitespace-nowrap flex items-center gap-1.5 outline-none ${
              filter === 'truck_for_rent'
                ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                : 'text-slate-400 hover:text-slate-200 border-transparent bg-slate-900/40 hover:bg-slate-900'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <span>Trucks for Rent</span>
          </button>

          <button
            onClick={() => setFilter('driver_needed')}
            className={`px-3 py-1.5 text-xs font-bold font-mono rounded-xl border transition-all whitespace-nowrap flex items-center gap-1.5 outline-none ${
              filter === 'driver_needed'
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200 border-transparent bg-slate-900/40 hover:bg-slate-900'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>Drivers Needed</span>
          </button>
        </div>

        <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
          Showing {filteredPosts.length} broadcast ad(s)
        </span>
      </div>

      {/* Main Grid Feed */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
          <Clock className="w-8 h-8 text-amber-500 animate-spin" />
          <span className="text-xs text-slate-400 font-mono">Syncing live SADC ads...</span>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="bg-slate-900/30 border border-dashed border-slate-800 p-16 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
          <Megaphone className="w-8 h-8 text-slate-600" />
          <h3 className="text-sm font-bold text-slate-305 font-mono uppercase tracking-wider">No Current Active Ads</h3>
          <p className="text-xs text-slate-500 max-w-sm leading-normal">
            Be the first to post a regional announcement! Click the "Post New Ad" button to share your shipment requirements, truck fleets, or driver job applications.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredPosts.map((post) => {
              const theme = getCategoryTheme(post.category, post.cargoSize);
              const isOwner = userProfile && userProfile.userId === post.userId;
              
              return (
                <motion.div
                  key={post.postId}
                  layoutId={post.postId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 hover:shadow-lg transition-all relative text-left"
                >
                  <div className="space-y-3">
                    {/* Badge rail */}
                    <div className="flex items-center justify-between gap-2.5">
                      <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black font-mono flex items-center gap-1 ${theme.bg}`}>
                        <span className={`w-1 h-1 rounded-full ${theme.dot}`} />
                        {theme.label}
                      </span>
                      
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Title & Body */}
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-sm text-slate-200 line-clamp-1">
                        {post.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed font-sans line-clamp-3">
                        {post.content}
                      </p>
                    </div>

                    {/* Categorized Specifications */}
                    <div className="bg-slate-950/50 rounded-xl border border-slate-800/80 p-3.5 space-y-2 text-xs">
                      {post.category === 'available_load' && (
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                          {post.origin && (
                            <div className="flex gap-1.5 items-center text-slate-350">
                              <MapPin className="w-3.5 h-3.5 text-slate-500" />
                              <span>From: <strong className="text-slate-200">{post.origin}</strong></span>
                            </div>
                          )}
                          {post.destination && (
                            <div className="flex gap-1.5 items-center text-slate-350">
                              <MapPin className="w-3.5 h-3.5 text-slate-500" />
                              <span>To: <strong className="text-slate-200">{post.destination}</strong></span>
                            </div>
                          )}
                          {post.cargoType && (
                            <div className="flex gap-1.5 items-center text-slate-350 col-span-2">
                              <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                              <span>Cargo Type: <strong className="text-slate-200">{post.cargoType} ({post.weightTons}T)</strong></span>
                            </div>
                          )}
                        </div>
                      )}

                      {post.category === 'truck_for_rent' && (
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                          {post.truckModel && (
                            <div className="flex gap-1.5 items-center text-slate-350 col-span-2">
                              <Truck className="w-3.5 h-3.5 text-slate-500" />
                              <span>Model: <strong className="text-slate-200">{post.truckModel}</strong></span>
                            </div>
                          )}
                          {post.origin && (
                            <div className="flex gap-1.5 items-center text-slate-350">
                              <MapPin className="w-3.5 h-3.5 text-slate-500" />
                              <span>Location: <strong className="text-slate-200">{post.origin}</strong></span>
                            </div>
                          )}
                          {post.duration && (
                            <div className="flex gap-1.5 items-center text-slate-350">
                              <Calendar className="w-3.5 h-3.5 text-slate-500" />
                              <span>Term: <strong className="text-slate-200">{post.duration}</strong></span>
                            </div>
                          )}
                        </div>
                      )}

                      {post.category === 'driver_needed' && (
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                          {post.licenseClass && (
                            <div className="flex gap-1.5 items-center text-slate-350">
                              <FileText className="w-3.5 h-3.5 text-slate-500" />
                              <span>License: <strong className="text-slate-200">{post.licenseClass}</strong></span>
                            </div>
                          )}
                          {post.experienceRequired && (
                            <div className="flex gap-1.5 items-center text-slate-350">
                              <User className="w-3.5 h-3.5 text-slate-500" />
                              <span>Exp: <strong className="text-slate-200">{post.experienceRequired}</strong></span>
                            </div>
                          )}
                          {post.duration && (
                            <div className="flex gap-1.5 items-center text-slate-350 col-span-2">
                              <Calendar className="w-3.5 h-3.5 text-slate-500" />
                              <span>Shift Term: <strong className="text-slate-200">{post.duration}</strong></span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Display rate if declared */}
                      {post.rateBwp && post.rateBwp > 0 ? (
                        <div className="pt-1.5 border-t border-slate-900 flex items-center justify-between text-[11px] font-mono text-slate-400">
                          <span>Target Budget / Rate:</span>
                          <span className="text-amber-400 font-extrabold flex items-center">
                            <DollarSign className="w-3 h-3 text-amber-500" />
                            <span>P{post.rateBwp.toLocaleString()}</span>
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Poster details and actions */}
                  <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-mono font-bold text-amber-500 uppercase text-xs">
                        {post.userName.slice(0, 2)}
                      </div>
                      <div className="text-left leading-tight">
                        <span className="text-[11px] text-slate-300 font-bold block">{post.userName}</span>
                        <span className="text-[9px] text-slate-500 font-mono block max-w-[150px] truncate">{post.userEmail}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Interactive Like/Reaction heart toggler */}
                      <button
                        type="button"
                        onClick={() => handleToggleLike(post.postId)}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-mono text-[11px] transition-all cursor-pointer outline-none ${
                          post.likes && userProfile && post.likes.includes(userProfile.userId)
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 font-semibold' 
                            : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-205 text-slate-200'
                        }`}
                        title={post.likes && userProfile && post.likes.includes(userProfile.userId) ? "Unlike listing" : "Like listing"}
                      >
                        <Heart className={`w-3.5 h-3.5 transition-colors ${post.likes && userProfile && post.likes.includes(userProfile.userId) ? 'fill-rose-500 text-rose-500' : 'text-slate-500'}`} />
                        <span>{post.likes ? post.likes.length : 0}</span>
                      </button>

                      {isOwner ? (
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.postId)}
                          className="p-2 border border-red-540/30 hover:border-red-500 text-red-400 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer outline-none"
                          title="Retract your announcement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <a
                          href={`mailto:${post.userEmail}?subject=Inquiry re: SADC news page: ${encodeURIComponent(post.title)}`}
                          className="px-3 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-855 hover:border-slate-700 text-slate-300 hover:text-slate-100 text-[11px] font-bold font-mono rounded-xl flex items-center gap-1 transition-all outline-none"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Contact</span>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Broadcaster ad creation modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-905 bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 text-left relative shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest font-mono">Create Announcement</h3>
              </div>
              <button
                onClick={() => setShowPostModal(false)}
                className="text-slate-500 hover:text-slate-200 text-xs font-mono outline-none border border-slate-800 px-2 py-1 rounded-lg"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4 pt-4 text-xs">
              
              {/* Category Selector */}
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Announcement Category</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => { setCategory('available_load'); setRateBwp(0); }}
                    className={`p-2 rounded-xl text-center font-bold border transition-all ${
                      category === 'available_load'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    Load Available
                  </button>

                  <button
                    type="button"
                    onClick={() => { setCategory('truck_for_rent'); setRateBwp(0); }}
                    className={`p-2 rounded-xl text-center font-bold border transition-all ${
                      category === 'truck_for_rent'
                        ? 'bg-blue-500/10 border-blue-500 text-blue-400'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    Truck for Rent
                  </button>

                  <button
                    type="button"
                    onClick={() => { setCategory('driver_needed'); setRateBwp(0); }}
                    className={`p-2 rounded-xl text-center font-bold border transition-all ${
                      category === 'driver_needed'
                        ? 'bg-amber-500/10 border-amber-500 text-amber-400'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    Driver Needed
                  </button>
                </div>
              </div>

              {/* General Fields */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">Ad Title / Headline</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      category === 'available_load' ? '28 Tons of Maize Flours ready' :
                      category === 'truck_for_rent' ? 'Toyota Hino Tipper 15T Available' :
                      'Urgent EC Driver for Regional Haulage wanted'
                    }
                    className="w-full bg-slate-950 border border-slate-800 text-slate-205 text-xs p-3 rounded-xl outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">Description & Requirements</label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Provide specific parameters, delivery timelines, vehicle configurations, and expectations here..."
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-205 text-xs p-3 rounded-xl outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 resize-none"
                    required
                  />
                </div>
              </div>

              {/* Conditional Fields layout */}
              <div className="grid grid-cols-2 gap-3.5 bg-slate-950/30 border border-slate-800/60 p-3.5 rounded-xl">
                
                {category === 'available_load' && (
                  <>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Pickup Location</label>
                      <input
                        type="text"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        placeholder="Gaborone"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Delivery Location</label>
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="Francistown"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Cargo Material</label>
                      <input
                        type="text"
                        value={cargoType}
                        onChange={(e) => setCargoType(e.target.value)}
                        placeholder="Sorghum Bags"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Cargo Weight (Tons)</label>
                      <input
                        type="number"
                        value={weightTons}
                        onChange={(e) => setWeightTons(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Load Classification</label>
                      <select
                        value={cargoSizeField}
                        onChange={(e) => setCargoSizeField(e.target.value as 'Full Truckload' | 'LTL')}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none cursor-pointer"
                      >
                        <option value="Full Truckload">Full Truckload (FTL)</option>
                        <option value="LTL">Less Than Truckload (LTL)</option>
                      </select>
                    </div>
                  </>
                )}

                {category === 'truck_for_rent' && (
                  <>
                    <div className="space-y-1 col-span-2">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Truck Model / Specs</label>
                      <input
                        type="text"
                        value={truckModel}
                        onChange={(e) => setTruckModel(e.target.value)}
                        placeholder="Volvo FH16 Flatbed Interlink"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Base Location</label>
                      <input
                        type="text"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        placeholder="Phakalane Depot"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Rental Term</label>
                      <input
                        type="text"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="Weekly or Monthly"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                  </>
                )}

                {category === 'driver_needed' && (
                  <>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Required License Class</label>
                      <input
                        type="text"
                        value={licenseClass}
                        onChange={(e) => setLicenseClass(e.target.value)}
                        placeholder="Class EC + PrDP"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Minimum Experience</label>
                      <input
                        type="text"
                        value={experienceRequired}
                        onChange={(e) => setExperienceRequired(e.target.value)}
                        placeholder="5+ Years Heavy Haulage"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <label className="block text-[9px] font-mono text-slate-400 uppercase">Contract Term</label>
                      <input
                        type="text"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="6 Months Fixed Term contract"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                      />
                    </div>
                  </>
                )}

                {/* Common payment field */}
                <div className="space-y-1 col-span-2">
                  <label className="block text-[9px] font-mono text-slate-400 uppercase">Target Rate / Remuneration (BWP) (Optional)</label>
                  <input
                    type="number"
                    value={rateBwp || ''}
                    onChange={(e) => setRateBwp(Number(e.target.value))}
                    placeholder="e.g. 15000"
                    className="w-full bg-slate-950 border border-slate-800 text-slate-300 p-2 text-xs rounded-lg outline-none"
                  />
                </div>

              </div>

              {/* Status responses */}
              {successMsg && (
                <div className="bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 rounded-xl p-3 flex gap-2 items-center text-xs">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl p-3 flex gap-2 items-center text-xs">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Action trigger button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold uppercase font-mono tracking-wider rounded-xl transition duration-200 outline-none flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Broadcasting Ad...' : 'Broadcast Advertisement'}</span>
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
