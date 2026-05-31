export type UserRole = 'individual_shipper' | 'corporate_shipper' | 'owner_driver' | 'fleet_manager' | 'admin';
export type KYCStatus = 'pending' | 'verified' | 'rejected';
export type LoadStatus = 'pending' | 'bidding' | 'assigned' | 'escrow_locked' | 'collected' | 'delivered' | 'confirmed' | 'disputed';
export type BidStatus = 'pending' | 'accepted' | 'rejected' | 'countered';
export type DisputeStatus = 'active' | 'arbitrating' | 'resolved';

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
