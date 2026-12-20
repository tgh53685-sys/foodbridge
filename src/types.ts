export type FoodCategory = 'vegetarian' | 'vegan' | 'meat' | 'bakery';

export type DonationStatus = 'available' | 'claimed' | 'expired';

export interface ClaimInfo {
  organizationName: string;
  contactPerson: string;
  contactDetails: string;
  pickupNote?: string;
  claimedAt: string; // ISO string
  pickupOtp: string; // 6-digit demo verification code
  otpVerified: boolean;
  verifiedAt?: string; // ISO string when handoff confirmed
}

export interface Donation {
  id: string;
  code: string; // Short ops tracking code, e.g., FB-101
  title: string;
  description: string;
  servings: number;
  quantityLabel: string;
  category: FoodCategory;
  preparedAt: string; // ISO string
  pickupArea: string; // Public general area
  pickupAddress: string; // Revealed after claim
  deadline: string; // ISO string
  donorName: string;
  donorType: string;
  donorContact: string; // Kept private until claimed
  safetyConfirmed: boolean;
  status: 'available' | 'claimed';
  claim?: ClaimInfo;
  createdAt: string; // ISO string
  image: string; // Path under /images/...
  isDemo: boolean;
}

export interface ActivityEvent {
  id: string;
  type: 'posted' | 'claimed' | 'verified';
  donationId: string;
  title: string;
  actor: string;
  servings: number;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  category: 'claims' | 'posts' | 'system';
  level: 'success' | 'warning' | 'info';
  title: string;
  message: string;
  donationId?: string;
  timestamp: string;
  read: boolean;
}

export type AppPage =
  | { name: 'home' }
  | { name: 'find' }
  | { name: 'donate' }
  | { name: 'impact' }
  | { name: 'detail'; id: string };

export interface NewDonationInput {
  title: string;
  description: string;
  servings: number;
  quantityLabel: string;
  category: FoodCategory;
  preparedAt: string;
  pickupArea: string;
  pickupAddress: string;
  deadline: string;
  donorName: string;
  donorType: string;
  donorContact: string;
  safetyConfirmed: boolean;
}
