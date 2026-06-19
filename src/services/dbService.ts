import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  onSnapshot, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth, isFirebasePlaceholder as firebaseRealPlaceholder, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, FreightLoad, CarrierBid, LoadDispute, LoadStatus, BidStatus, UserRole, FleetMarketPost, FleetMessage, NewsFeedPost } from '../types';

// Assign to the real Firebase placeholder check to enable real Firestore
const isFirebasePlaceholder = firebaseRealPlaceholder;

// Let's declare initial mock data to seed local storage on first run if nothing exists
export const INITIAL_LOADS: FreightLoad[] = [];

export const INITIAL_BIDS: CarrierBid[] = [];

// Clear old demo data from previous sessions if they contain demo entries
if (typeof window !== 'undefined' && window.localStorage) {
  const loadsVal = localStorage.getItem('loadmate_loads');
  if (loadsVal && (loadsVal.includes('load-demo-') || loadsVal.includes('shipper-1'))) {
    localStorage.removeItem('loadmate_loads');
    localStorage.removeItem('loadmate_bids');
    localStorage.removeItem('loadmate_profiles');
    localStorage.removeItem('loadmate_disputes');
    localStorage.removeItem('loadmate_active_user_uid');
  }
}

// Load local storage items initially
function getLocalData<T>(key: string, defaultData: T): T {
  const raw = localStorage.getItem(`loadmate_${key}`);
  if (!raw) {
    localStorage.setItem(`loadmate_${key}`, JSON.stringify(defaultData));
    return defaultData;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return defaultData;
  }
}

function setLocalData<T>(key: string, data: T) {
  localStorage.setItem(`loadmate_${key}`, JSON.stringify(data));
}

function sanitizeForFirestore<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(item => sanitizeForFirestore(item)) as T;
  }

  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).reduce((acc, [key, entry]) => {
      if (entry !== undefined) {
        (acc as Record<string, unknown>)[key] = sanitizeForFirestore(entry);
      }
      return acc;
    }, {} as Record<string, unknown>) as T;
  }

  return value;
}

// Global state trackers for offline-fallback mode
let localLoads = getLocalData<FreightLoad[]>('loads', INITIAL_LOADS);
let localBids = getLocalData<CarrierBid[]>('bids', INITIAL_BIDS);
let localDisputes = getLocalData<LoadDispute[]>('disputes', []);

// Database Service Class
export const dbService = {
  // --- USERS SECTION ---
  async getProfile(userId: string): Promise<UserProfile | null> {
    if (isFirebasePlaceholder) {
      // Local fallback
      const profiles = getLocalData<UserProfile[]>('profiles', []);
      return profiles.find(p => p.userId === userId) || null;
    }

    try {
      const docSnap = await getDoc(doc(db, 'users', userId));
      return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${userId}`);
      return null;
    }
  },

  async createOrUpdateProfile(profile: UserProfile): Promise<void> {
    if (isFirebasePlaceholder) {
      const profiles = getLocalData<UserProfile[]>('profiles', []);
      const idx = profiles.findIndex(p => p.userId === profile.userId);
      if (idx >= 0) {
        profiles[idx] = profile;
      } else {
        profiles.push(profile);
      }
      setLocalData('profiles', profiles);
      return;
    }

    try {
      await setDoc(doc(db, 'users', profile.userId), sanitizeForFirestore({ ...profile, ownerUid: profile.userId }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${profile.userId}`);
    }
  },

  // --- LOADS SECTION ---
  async fetchLoads(): Promise<FreightLoad[]> {
    if (isFirebasePlaceholder) {
      localLoads = getLocalData<FreightLoad[]>('loads', INITIAL_LOADS);
      return localLoads;
    }

    try {
      const snapshot = await getDocs(collection(db, 'loads'));
      const list: FreightLoad[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as FreightLoad);
      });
      return list;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'loads');
      return [];
    }
  },

  async getLoad(loadId: string): Promise<FreightLoad | null> {
    if (isFirebasePlaceholder) {
      const loads = getLocalData<FreightLoad[]>('loads', INITIAL_LOADS);
      return loads.find(l => l.loadId === loadId) || null;
    }

    try {
      const docSnap = await getDoc(doc(db, 'loads', loadId));
      return docSnap.exists() ? (docSnap.data() as FreightLoad) : null;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `loads/${loadId}`);
      return null;
    }
  },

  async persistLoad(load: FreightLoad): Promise<void> {
    if (isFirebasePlaceholder) {
      const loads = getLocalData<FreightLoad[]>('loads', INITIAL_LOADS);
      const idx = loads.findIndex(l => l.loadId === load.loadId);
      if (idx >= 0) {
        loads[idx] = load;
      } else {
        loads.push(load);
      }
      setLocalData('loads', loads);
      return;
    }

    try {
      await setDoc(doc(db, 'loads', load.loadId), sanitizeForFirestore({ ...load, ownerUid: load.shipperId }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `loads/${load.loadId}`);
    }
  },

  async deleteLoadListing(loadId: string): Promise<void> {
    if (isFirebasePlaceholder) {
      const loads = getLocalData<FreightLoad[]>('loads', INITIAL_LOADS);
      const updated = loads.filter(l => l.loadId !== loadId);
      setLocalData('loads', updated);
      return;
    }

    try {
      await deleteDoc(doc(db, 'loads', loadId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `loads/${loadId}`);
    }
  },

  // --- BIDS SECTION ---
  async fetchBids(loadId: string): Promise<CarrierBid[]> {
    if (isFirebasePlaceholder) {
      const bids = getLocalData<CarrierBid[]>('bids', INITIAL_BIDS);
      return bids.filter(b => b.loadId === loadId);
    }

    try {
      const bidsRef = collection(db, `loads/${loadId}/bids`);
      const snapshot = await getDocs(bidsRef);
      const list: CarrierBid[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as CarrierBid);
      });
      return list;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `loads/${loadId}/bids`);
      return [];
    }
  },

  async persistBid(loadId: string, bid: CarrierBid): Promise<void> {
    if (isFirebasePlaceholder) {
      const bids = getLocalData<CarrierBid[]>('bids', INITIAL_BIDS);
      const idx = bids.findIndex(b => b.bidId === bid.bidId);
      if (idx >= 0) {
        bids[idx] = bid;
      } else {
        bids.push(bid);
      }
      setLocalData('bids', bids);
      return;
    }

    try {
      await setDoc(doc(db, `loads/${loadId}/bids`, bid.bidId), sanitizeForFirestore({ ...bid, ownerUid: bid.carrierId }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `loads/${loadId}/bids/${bid.bidId}`);
    }
  },

  async updateBidStatus(loadId: string, bidId: string, status: BidStatus): Promise<void> {
    if (isFirebasePlaceholder) {
      const bids = getLocalData<CarrierBid[]>('bids', INITIAL_BIDS);
      const idx = bids.findIndex(b => b.bidId === bidId);
      if (idx >= 0) {
        bids[idx].status = status;
        setLocalData('bids', bids);
      }
      return;
    }

    try {
      await updateDoc(doc(db, `loads/${loadId}/bids`, bidId), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `loads/${loadId}/bids/${bidId}`);
    }
  },

  // --- DISPUTES SECTION ---
  async fetchDisputes(): Promise<LoadDispute[]> {
    if (isFirebasePlaceholder) {
      return getLocalData<LoadDispute[]>('disputes', []);
    }

    try {
      const snapshot = await getDocs(collection(db, 'disputes'));
      const list: LoadDispute[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as LoadDispute);
      });
      return list;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'disputes');
      return [];
    }
  },

  async persistDispute(dispute: LoadDispute): Promise<void> {
    if (isFirebasePlaceholder) {
      const disputes = getLocalData<LoadDispute[]>('disputes', []);
      disputes.push(dispute);
      setLocalData('disputes', disputes);
      return;
    }

    try {
      await setDoc(doc(db, 'disputes', dispute.disputeId), sanitizeForFirestore({ ...dispute, ownerUid: dispute.createdBy }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `disputes/${dispute.disputeId}`);
    }
  },

  // --- FLEET MARKETPLACE SECTION ---
  async fetchFleetPosts(): Promise<FleetMarketPost[]> {
    if (isFirebasePlaceholder) {
      return getLocalData<FleetMarketPost[]>('fleet_posts', []);
    }

    try {
      const snapshot = await getDocs(collection(db, 'fleet_posts'));
      const list: FleetMarketPost[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as FleetMarketPost);
      });
      return list;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'fleet_posts');
      return [];
    }
  },

  async persistFleetPost(post: FleetMarketPost): Promise<void> {
    if (isFirebasePlaceholder) {
      const posts = getLocalData<FleetMarketPost[]>('fleet_posts', []);
      const idx = posts.findIndex(p => p.postId === post.postId);
      if (idx >= 0) {
        posts[idx] = post;
      } else {
        posts.push(post);
      }
      setLocalData('fleet_posts', posts);
      return;
    }

    try {
      await setDoc(doc(db, 'fleet_posts', post.postId), sanitizeForFirestore({ ...post, ownerUid: post.userId }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `fleet_posts/${post.postId}`);
    }
  },

  async deleteFleetPost(postId: string): Promise<void> {
    if (isFirebasePlaceholder) {
      const posts = getLocalData<FleetMarketPost[]>('fleet_posts', []);
      const updated = posts.filter(p => p.postId !== postId);
      setLocalData('fleet_posts', updated);
      return;
    }

    try {
      await deleteDoc(doc(db, 'fleet_posts', postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `fleet_posts/${postId}`);
    }
  },

  async fetchFleetMessages(postId: string): Promise<FleetMessage[]> {
    if (isFirebasePlaceholder) {
      const msgs = getLocalData<FleetMessage[]>('fleet_messages', []);
      return msgs.filter(m => m.postId === postId);
    }

    try {
      const snapshot = await getDocs(collection(db, `fleet_posts/${postId}/messages`));
      const list: FleetMessage[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as FleetMessage);
      });
      return list;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `fleet_posts/${postId}/messages`);
      return [];
    }
  },

  async persistFleetMessage(postId: string, message: FleetMessage): Promise<void> {
    if (isFirebasePlaceholder) {
      const msgs = getLocalData<FleetMessage[]>('fleet_messages', []);
      msgs.push(message);
      setLocalData('fleet_messages', msgs);
      return;
    }

    try {
      await setDoc(doc(db, `fleet_posts/${postId}/messages`, message.messageId), sanitizeForFirestore({ ...message, ownerUid: message.senderId }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `fleet_posts/${postId}/messages/${message.messageId}`);
    }
  },

  // --- NEWS FEED SECTION ---
  async fetchNewsFeedPosts(): Promise<NewsFeedPost[]> {
    if (isFirebasePlaceholder) {
      return getLocalData<NewsFeedPost[]>('news_feed_posts', []);
    }

    try {
      const snapshot = await getDocs(collection(db, 'news_feed'));
      const list: NewsFeedPost[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as NewsFeedPost);
      });
      return list;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'news_feed');
      return [];
    }
  },

  async persistNewsFeedPost(post: NewsFeedPost): Promise<void> {
    if (isFirebasePlaceholder) {
      const posts = getLocalData<NewsFeedPost[]>('news_feed_posts', []);
      const idx = posts.findIndex(p => p.postId === post.postId);
      if (idx >= 0) {
        posts[idx] = post;
      } else {
        posts.push(post);
      }
      setLocalData('news_feed_posts', posts);
      return;
    }

    try {
      await setDoc(doc(db, 'news_feed', post.postId), sanitizeForFirestore({ ...post, ownerUid: post.userId }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `news_feed/${post.postId}`);
    }
  },

  async deleteNewsFeedPost(postId: string): Promise<void> {
    if (isFirebasePlaceholder) {
      const posts = getLocalData<NewsFeedPost[]>('news_feed_posts', []);
      const updated = posts.filter(p => p.postId !== postId);
      setLocalData('news_feed_posts', updated);
      return;
    }

    try {
      await deleteDoc(doc(db, 'news_feed', postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `news_feed/${postId}`);
    }
  },

  async toggleLikeNewsFeedPost(postId: string, userId: string): Promise<NewsFeedPost | null> {
    if (isFirebasePlaceholder) {
      const posts = getLocalData<NewsFeedPost[]>('news_feed_posts', []);
      const idx = posts.findIndex(p => p.postId === postId);
      if (idx >= 0) {
        const post = posts[idx];
        const likes = post.likes || [];
        const userLikedIndex = likes.indexOf(userId);
        if (userLikedIndex >= 0) {
          likes.splice(userLikedIndex, 1);
        } else {
          likes.push(userId);
        }
        post.likes = likes;
        post.updatedAt = new Date().toISOString();
        posts[idx] = post;
        setLocalData('news_feed_posts', posts);
        return post;
      }
      return null;
    }

    try {
      const postRef = doc(db, 'news_feed', postId);
      const docSnap = await getDoc(postRef);
      if (docSnap.exists()) {
        const post = docSnap.data() as NewsFeedPost;
        const likes = post.likes || [];
        const userLikedIndex = likes.indexOf(userId);
        if (userLikedIndex >= 0) {
          likes.splice(userLikedIndex, 1);
        } else {
          likes.push(userId);
        }
        const updatedFields = {
          likes,
          updatedAt: new Date().toISOString()
        };
        await updateDoc(postRef, updatedFields);
        return {
          ...post,
          ...updatedFields
        };
      }
      return null;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `news_feed/${postId}`);
      return null;
    }
  }
};
