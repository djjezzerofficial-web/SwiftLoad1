import { 
  FreightLoad, 
  TransportTask, 
  FleetTruck, 
  SupplyMessage, 
  InvoiceDoc, 
  MarketplacePost, 
  PlatformExtension 
} from '../types';

/**
 * CENTRALIZED API SERVICE (WEB)
 * All backend interactions for the web platform are routed through this service
 * to ensure consistency, testability, and separation of concerns.
 */
class ApiService {
  private static instance: ApiService;
  
  private constructor() {}

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  // Simulated DB / Backend State
  private tasks: TransportTask[] = [
    { id: 'TX-902', cargo: 'Refined Botswana Salt', origin: 'Sua Pan', destination: 'Durban Corridor', weight: '22 MT', status: 'TRANSIT', timestamp: '04 Jun, 12:30' },
    { id: 'TX-344', cargo: 'Bulk Coals', origin: 'Morupule Mine', destination: 'Gaborone East', weight: '34 MT', status: 'REQUEST', timestamp: '04 Jun, 09:12' },
    { id: 'TX-881', cargo: 'Medicinals & Supps', origin: 'O.R. Tambo', destination: 'Francistown Central', weight: '5 MT', status: 'COMPLETED', timestamp: '03 Jun, 15:45' }
  ];

  private trucks: FleetTruck[] = [
    { id: 'TR-102', company: 'Kalahari Logistics Group', rate: 'P8,500/day', type: 'Heavy', rating: 4.9, trustScore: 98 },
    { id: 'TR-544', company: 'Mmamashia Cold Storage', rate: 'P6,200/day', type: 'Refrigerated', rating: 4.7, trustScore: 95 },
    { id: 'TR-392', company: 'Okavango Tipper Carriers', rate: 'P9,100/day', type: 'Tipper', rating: 4.5, trustScore: 91 },
    { id: 'TR-881', company: 'Naledi Express Couriers', rate: 'P3,900/day', type: 'Box Carrier', rating: 4.8, trustScore: 96 }
  ];

  private docs: InvoiceDoc[] = [
    { id: 'DOC-112', title: 'E-Invoice-TX-881.pdf', category: 'Invoice', size: '184 KB', date: '03 Jun, 2026', status: 'Validated' },
    { id: 'DOC-908', title: 'ProofOfDelivery_KanyeExpress.pdf', category: 'POD', size: '482 KB', date: '02 Jun, 2026', status: 'Pending' },
    { id: 'DOC-344', title: 'SADC_Transit_Clearance_SuaPan.pdf', category: 'Clearance', size: '1.2 MB', date: '01 Jun, 2026', status: 'Validated' }
  ];

  private escrowActivity = [
    { id: 'ACT-001', amount: 12500, type: 'Funds Locked', cargo: 'Refined Botswana Salt', status: 'Secured', time: '04 Jun, 16:30' },
    { id: 'ACT-002', amount: 8000, type: 'Pending Release', cargo: 'Morupule Coals Routing', status: 'Awaiting Signoff', time: '04 Jun, 12:12' },
    { id: 'ACT-003', amount: 4000, type: 'Successfully Cleared', cargo: 'Medicinals Francistown', status: 'Transferred', time: '03 Jun, 15:45' }
  ];

  private marketplacePosts: MarketplacePost[] = [
    { 
      id: 'POST-441', 
      type: 'Load', 
      title: 'Couch Removal & Bulk Cargo', 
      description: 'L-shaped sectional and 4 boxes. Requires careful handling. Tail-lift preferred.', 
      location: 'Gaborone West', 
      distance: '1.2 mi away',
      weight: '450kg',
      timeframe: 'Today, 2-4 PM',
      highestBid: 'P850',
      postedBy: 'Sarah P.', 
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
      imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',
      mapUrl: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400&q=80',
      timestamp: '12 mins ago' 
    },
    { 
      id: 'POST-882', 
      type: 'Load', 
      title: '50 MT Soda Ash - Sua Pan', 
      description: 'Bulk transport from Sua Pan to Johannesburg. Requires skip loaders.', 
      location: 'Sua Pan, BW', 
      distance: '240 mi away',
      weight: '50,000kg',
      timeframe: 'Starting Monday',
      highestBid: 'P12,500',
      postedBy: 'Kalahari Mining', 
      avatar: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop',
      imageUrl: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=800&q=80',
      mapUrl: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=400&q=80',
      timestamp: '2 hrs ago' 
    },
    { 
      id: 'POST-344', 
      type: 'Vacancy', 
      title: 'Senior Fleet Controller', 
      description: 'Experience with regional SADC border logistics required. Class B/EC.', 
      location: 'Francistown', 
      budget: 'P25k - P30k', 
      postedBy: 'Naledi Express', 
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
      timestamp: '1 day ago' 
    }
  ];

  private extensions: PlatformExtension[] = [
    { 
      id: 'EXT-001', 
      name: 'Data Agent Kit Starter Pack', 
      developer: 'Gemini CLI Extensions', 
      description: 'Foundational suite for building autonomous data agents that interface with border telemetry and cargo state. Includes pre-built logic for SADC corridor monitoring.',
      version: '1.0.4',
      category: 'Data Agent',
      isInstalled: false,
      repoUrl: 'https://github.com/gemini-cli-extensions/data-agent-kit-starter-pack',
      rating: 4.9,
      downloads: '1.2k'
    },
    {
      id: 'EXT-002',
      name: 'Corridor Analytics Pro',
      developer: 'SADC Logistics Lab',
      description: 'Advanced predictive modeling for corridor delays and fuel consumption optimization across regional routes.',
      version: '2.4.0',
      category: 'Logistics',
      isInstalled: true,
      rating: 4.7,
      downloads: '5.8k'
    }
  ];

  async getExtensions(): Promise<PlatformExtension[]> {
    await this.simulateLatency();
    return [...this.extensions];
  }

  async toggleExtensionInstall(id: string): Promise<void> {
    await this.simulateLatency(1200);
    this.extensions = this.extensions.map(ext => 
      ext.id === id ? { ...ext, isInstalled: !ext.isInstalled } : ext
    );
  }

  async getMarketplacePosts(): Promise<MarketplacePost[]> {
    await this.simulateLatency();
    return [...this.marketplacePosts];
  }

  async createMarketplacePost(post: Omit<MarketplacePost, 'id' | 'timestamp'>): Promise<MarketplacePost> {
    await this.simulateLatency();
    const newPost: MarketplacePost = {
      ...post,
      id: `POST-${Math.floor(Math.random() * 1000)}`,
      timestamp: 'Just Now'
    };
    this.marketplacePosts = [newPost, ...this.marketplacePosts];
    return newPost;
  }

  async getTasks(): Promise<TransportTask[]> {
    await this.simulateLatency();
    return [...this.tasks];
  }

  async getMarketplaceTrucks(): Promise<FleetTruck[]> {
    await this.simulateLatency();
    return [...this.trucks];
  }

  async fluctuateTrustScore(): Promise<{ company: string; oldScore: number; newScore: number; thresholdAlert: boolean } | null> {
    const randomIndex = Math.floor(Math.random() * this.trucks.length);
    const truck = this.trucks[randomIndex];
    const delta = Math.floor(Math.random() * 8) - 5; // -5 to +2
    const oldScore = truck.trustScore;
    const newScore = Math.max(70, Math.min(100, oldScore + delta));
    
    if (newScore === oldScore) return null;
    
    truck.trustScore = newScore;
    const thresholdAlert = newScore < 92;
    
    return {
      company: truck.company,
      oldScore,
      newScore,
      thresholdAlert
    };
  }

  async getDocs(): Promise<InvoiceDoc[]> {
    await this.simulateLatency();
    return [...this.docs];
  }

  async getEscrowActivity() {
    await this.simulateLatency();
    return [...this.escrowActivity];
  }

  async updateDocStatus(id: string, status: InvoiceDoc['status']): Promise<void> {
    await this.simulateLatency();
    this.docs = this.docs.map(d => d.id === id ? { ...d, status } : d);
  }

  async addEscrowActivity(act: any): Promise<void> {
    await this.simulateLatency();
    this.escrowActivity = [act, ...this.escrowActivity];
  }

  async createBooking(task: Omit<TransportTask, 'status' | 'timestamp'>): Promise<TransportTask> {
    await this.simulateLatency();
    const newTask: TransportTask = {
      ...task,
      status: 'REQUEST',
      timestamp: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ', Just Now'
    };
    this.tasks = [newTask, ...this.tasks];
    return newTask;
  }

  async updateTaskStatus(id: string, status: TransportTask['status']): Promise<void> {
    await this.simulateLatency();
    this.tasks = this.tasks.map(t => t.id === id ? { ...t, status } : t);
  }

  // Authentication Mock
  async authenticate(email: string): Promise<{ success: boolean; user: any; error?: string }> {
    await this.simulateLatency(1500);
    return {
      success: true,
      user: {
        email,
        role: email.includes('carrier') ? 'CARRIER' : 'SHIPPER',
        trustLevel: 3
      }
    };
  }

  private simulateLatency(ms: number = 800) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const apiService = ApiService.getInstance();
