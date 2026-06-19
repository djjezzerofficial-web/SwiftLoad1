export type UserRole = 'individual_shipper' | 'corporate_shipper' | 'owner_driver' | 'fleet_manager' | 'admin';
export type KYCStatus = 'pending' | 'verified' | 'rejected';
export type LoadStatus = 'pending' | 'bidding' | 'assigned' | 'escrow_locked' | 'collected' | 'delivered' | 'confirmed' | 'disputed';
export type BidStatus = 'pending' | 'accepted' | 'rejected' | 'countered';
export type DisputeStatus = 'active' | 'arbitrating' | 'resolved';
export type MarketplacePostType = 'Load' | 'Job' | 'Vacancy' | 'RFQ' | 'Tender' | 'InvitationToTreat';

export interface MarketplacePost {
  id: string;
  type: MarketplacePostType;
  title: string;
  description: string;
  location: string;
  budget?: string;
  deadline?: string;
  postedBy: string;
  avatar?: string;
  imageUrl?: string;
  mapUrl?: string;
  distance?: string;
  weight?: string;
  timeframe?: string;
  highestBid?: string;
  timestamp: string;
}

export interface PlatformExtension {
  id: string;
  name: string;
  developer: string;
  description: string;
  version: string;
  category: 'Data Agent' | 'Logistics' | 'Security';
  isInstalled: boolean;
  repoUrl?: string;
  rating: number;
  downloads: string;
}

export interface TransportTask {
  id: string;
  cargo: string;
  origin: string;
  destination: string;
  weight: string;
  status: 'REQUEST' | 'ASSIGNED' | 'TRANSIT' | 'ARRIVED' | 'COMPLETED';
  timestamp: string;
}

export interface FleetTruck {
  id: string;
  company: string;
  rate: string;
  type: 'Heavy' | 'Refrigerated' | 'Tipper' | 'Box Carrier';
  rating: number;
  trustScore: number;
}

export interface SupplyMessage {
  senderName: string;
  text: string;
  time: string;
  isFromUser: boolean;
  isEncrypted: boolean;
}

export interface InvoiceDoc {
  id: string;
  title: string;
  category: 'Invoice' | 'POD' | 'Clearance';
  size: string;
  date: string;
  status: 'Pending' | 'Captured' | 'Validated';
}

export interface KYCDocuments {
  nationalId?: string;
  bankAccount?: string;
  businessRegistration?: string;
  driverLicense?: string;
  roadworthyCert?: string;
  insurancePolicy?: string;
  vehiclePhotoUrl?: string;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  companyName?: string;
  email: string;
  role: UserRole;
  kycStatus: KYCStatus;
  kycDocuments: KYCDocuments;
  phone?: string;
  trustScore: number; // 0-100 rating
  createdAt: string;
}

export interface GpsCoordinates {
  lat: number;
  lng: number;
  timestamp: string;
}

export interface FreightLoad {
  loadId: string;
  shipperId: string;
  cargoType: string;
  weightTons: number;
  vehicleType: 'Light Truck' | 'Medium Truck' | 'Heavy Truck' | 'Extra Heavy';
  bodyType: 'Closed Van' | 'Open Flatbed' | 'Refrigerated' | 'Box Body' | 'Curtain-sider' | 'Side Tipper' | 'Flatbed Interlink' | 'Tote Liner' | 'Bulker';
  pickupLocation: string;
  deliveryLocation: string;
  earliestPickupDate: string;
  openingPrice: number; // in BWP
  fmvRangeLower: number; // calculated suggestion
  fmvRangeUpper: number; // calculated suggestion
  agreedPrice?: number;
  carrierId?: string;
  status: LoadStatus;
  paymentMethod?: 'Orange Money' | 'MyZaka' | 'Smega' | 'Cash Send' | 'Bank Transfer' | 'Debit/Credit Card';
  escrowReference?: string;
  trackingGps?: GpsCoordinates;
  podPhotoUrl?: string;
  podVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CarrierBid {
  bidId: string;
  loadId: string;
  carrierId: string;
  carrierName: string;
  carrierTrustScore: number;
  bidAmount: number; // in BWP
  etaHours: number;
  status: BidStatus;
  createdAt: string;
}

export interface LoadDispute {
  disputeId: string;
  loadId: string;
  createdBy: string;
  reason: string;
  evidenceUrl?: string;
  status: DisputeStatus;
  resolution?: string;
  createdAt: string;
}

export type FleetPostType = 'driver_wanted' | 'truck_for_rent';
export type FleetVerificationStatus = 'unverified' | 'uploaded' | 'verified' | 'rejected';

export interface FleetMarketPost {
  postId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  type: FleetPostType;
  title: string;
  vehicleType: 'Light Truck' | 'Medium Truck' | 'Heavy Truck' | 'Extra Heavy';
  locationType: 'Gaborone' | 'Regional';
  duration: string; // e.g. "Long-Term Monthly", "1 Week Rental", "Daily"
  experienceRequiredOrOffered: string; // e.g. "3+ Years Class EC", "Clean record"
  rateBwp: number; // in BWP
  vehicleSpec?: string; // registration details/make/model for rentals
  driverRequirements?: string; // license details, age, certificates
  verificationStatus: FleetVerificationStatus;
  verifiedDocuments?: {
    uploadedFileName?: string;
    registrationNumber?: string;
    licenseNumber?: string;
    timestamp?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface FleetMessage {
  messageId: string;
  postId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export type NewsFeedCategory = 'available_load' | 'truck_for_rent' | 'driver_needed';

export interface NewsFeedPost {
  postId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  category: NewsFeedCategory;
  title: string;
  content: string;
  // Details depending on category
  origin?: string;         // For loads, rentals, where available
  destination?: string;    // For loads
  cargoType?: string;      // For loads
  weightTons?: number;     // For loads
  cargoSize?: 'Full Truckload' | 'LTL'; // For loads classification
  truckModel?: string;     // For truck rentals
  rateBwp?: number;        // For truck rentals / loads / driver pay
  experienceRequired?: string; // For drivers needed
  licenseClass?: string;   // For drivers needed
  duration?: string;       // E.g., short-term, long-term
  likes?: string[];        // Array of userIds who liked this post
  createdAt: string;
  updatedAt: string;
}

