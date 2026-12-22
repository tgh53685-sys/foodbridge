export type CityId = 'bengaluru' | 'delhi' | 'mumbai';

export type UserRole = 'donor' | 'ngo' | 'admin';

export type VerificationStatus = 'verified' | 'pending' | 'unverified' | 'rejected';

export type FoodCategory = 'vegetarian' | 'vegan' | 'meat' | 'bakery';

export type VegClassification = 'veg' | 'vegan' | 'non-veg' | 'mixed';

export type StorageRequirement = 'hot_holding' | 'refrigerated' | 'ambient_cool' | 'frozen';

export type LifecycleStatus =
  | 'listed'
  | 'ngo_notified'
  | 'accepted'
  | 'pickup_assigned'
  | 'picked_up'
  | 'delivered'
  | 'completed';

export type DonationStatus =
  | 'available'
  | 'claimed'
  | 'pickup_scheduled'
  | 'collected'
  | 'expired';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  orgName: string;
  orgType: string;
  phone: string;
  area: string;
  address: string;
  location: GeoPoint;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  capacityKg: number; // meaningful for NGOs
  requiredQuantityKg: number; // daily target need for NGOs
  dietaryPrefs: FoodCategory[];
  pickupAvailable: boolean;
  maxDistanceKm: number;
  ratingAvg: number;
  ratingCount: number;
  suspended: boolean;
  createdAt: string;
  isDemo: boolean;
  city?: CityId;
}

export interface LifecycleEvent {
  step: LifecycleStatus;
  label: string;
  actor: string;
  note?: string;
  timestamp: string;
}

export interface AIAnalysisResult {
  engine: 'gemini-vision' | 'heuristic-demo';
  engineLabel: string;
  suggestedTitle: string;
  suggestedCategory: FoodCategory;
  vegType: VegClassification;
  estimatedServings: number;
  estimatedWeightKg: number;
  confidence: number; // 0..1
  spoilageSignals: string[];
  visualNotes: string[];
  storagePrecautions: string[];
  recommendedStorage: StorageRequirement;
  suggestedAllergens: string[];
  requiresHumanInspection: true;
  autoApproved: false;
  safetyDisclaimer: string;
  analyzedAt: string;
}

export interface ClaimInfo {
  ngoId?: string;
  organizationName: string;
  contactPerson: string;
  contactDetails: string;
  pickupNote?: string;
  pickupPartnerName?: string;
  pickupPartnerPhone?: string;
  scheduledPickupAt?: string;
  claimedAt: string;
  pickupOtp: string;
  otpVerified: boolean;
  verifiedAt?: string;
}

export interface Donation {
  id: string;
  code: string;
  title: string;
  description: string;
  servings: number;
  weightKg: number;
  quantityLabel: string;
  category: FoodCategory;
  vegType: VegClassification;
  allergens: string[];
  storageReq: StorageRequirement;
  preparedAt: string;
  pickupWindowStart: string;
  deadline: string;
  pickupArea: string;
  pickupAddress: string;
  location: GeoPoint;
  donorId?: string;
  donorName: string;
  donorType: string;
  donorContact: string;
  donorVerification: VerificationStatus;
  safetyConfirmed: boolean;
  status: 'available' | 'claimed';
  lifecycleStatus: LifecycleStatus;
  lifecycleHistory: LifecycleEvent[];
  claim?: ClaimInfo;
  aiAnalysis?: AIAnalysisResult;
  createdAt: string;
  image: string;
  photoDataUrl?: string;
  isDemo: boolean;
  city?: CityId;
}

export interface NgMatchResult {
  ngo: UserProfile;
  score: number; // 0..100
  distanceKm: number;
  estimatedDriveMins: number;
  eligible: boolean;
  reasons: string[];
  warnings: string[];
  breakdown: {
    distance: number;
    capacity: number;
    dietary: number;
    availability: number;
    urgency: number;
  };
}

export interface RouteStop {
  donation: Donation;
  order: number;
  distanceFromPrevKm: number;
  cumulativeKm: number;
  etaMinutes: number;
  urgencyScore: number;
  meetsDeadline: boolean;
}

export interface RoutePlan {
  ngo: UserProfile;
  stops: RouteStop[];
  totalDistanceKm: number;
  unoptimizedDistanceKm: number;
  savedDistanceKm: number;
  totalEtaMinutes: number;
  savedMinutes: number;
  orderedPoints: Array<{ label: string; kind: 'start' | 'pickup' | 'destination'; lat: number; lng: number; code?: string; urgent?: boolean }>;
  isSimulated: true;
  disclaimer: string;
}

export interface RatingItem {
  id: string;
  donationId: string;
  donationCode: string;
  fromName: string;
  fromRole: UserRole;
  toOrgId?: string;
  toOrgName: string;
  score: number;
  comment: string;
  createdAt: string;
}

export interface ComplaintItem {
  id: string;
  donationId?: string;
  donationCode?: string;
  reporterName: string;
  reporterRole: UserRole;
  targetOrgName: string;
  reason: string;
  details: string;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  adminNote?: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  type: 'posted' | 'claimed' | 'verified' | 'status' | 'complaint' | 'rating' | 'verification';
  donationId?: string;
  title: string;
  actor: string;
  servings?: number;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  audience: 'all' | UserRole;
  category: 'claims' | 'posts' | 'urgent' | 'lifecycle' | 'system' | 'trust';
  level: 'success' | 'warning' | 'info' | 'danger';
  title: string;
  message: string;
  donationId?: string;
  timestamp: string;
  read: boolean;
}

export type CampaignCategory =
  | 'food_relief'
  | 'money_donations'
  | 'clothing_toys'
  | 'groceries'
  | 'education'
  | 'health_community';

export type SupportKind = 'food' | 'items' | 'money';

export interface CommunityCampaign {
  id: string;
  city: CityId;
  category: CampaignCategory;
  supportKind: SupportKind;
  title: string;
  summary: string;
  fullStory: string;
  orgName: string;
  area: string;
  targetLabel: string;
  progressLabel: string;
  progressPct: number;
  contents: string[];
  coordinationSteps: string[];
  demoUpdate: string;
  suggestedAmounts?: number[];
  defaultUnitCount?: number;
  ctaLabel: string;
  accent: 'green' | 'lime' | 'orange' | 'sage' | 'amber' | 'teal';
  isDemo: true;
}

export interface SupportPackage {
  id: string;
  category: Exclude<CampaignCategory, 'money_donations'>;
  title: string;
  shortDesc: string;
  demoCostInr: number;
  unitLabel: string;
  includes: string[];
  accent: 'green' | 'orange' | 'sage' | 'amber' | 'teal';
  isDemo: true;
}

export type SpotlightTag = 'campaign_sponsor' | 'impact_partner';

export type RecognitionMode = 'private' | 'display_name' | 'featured_spotlight';

export type SpotlightDuration = '30_days' | '90_days' | 'until_removed';

export type PlaceholderPortraitId = 'portrait_warm' | 'portrait_sage' | 'portrait_navy';

export interface SupporterEntry {
  id: string;
  city: CityId;
  campaignId: string;
  campaignTitle: string;
  supportKind: SupportKind;
  recognitionMode: RecognitionMode;
  displayName: string;
  isAnonymous: boolean;
  showAmount: boolean;
  amountInr?: number;
  itemCount?: number;
  category?: CampaignCategory;
  itemSummary?: string;
  note?: string;
  spotlightTag?: SpotlightTag;
  usePhoto?: boolean;
  placeholderPortraitId?: PlaceholderPortraitId;
  customPhotoDataUrl?: string;
  displayDuration?: SpotlightDuration;
  consentConfirmedAt?: string;
  isUserPreview?: boolean;
  createdAt: string;
  isDemo: true;
}

export interface VolunteerOpportunity {
  id: string;
  city: CityId;
  title: string;
  category: CampaignCategory;
  area: string;
  schedule: string;
  commitment: string;
  summary: string;
  tasks: string[];
  spotsDemo: string;
  isDemo: true;
}

export interface VolunteerInterest {
  id: string;
  city: CityId;
  opportunityId: string;
  opportunityTitle: string;
  name: string;
  availability: string;
  note?: string;
  createdAt: string;
}

export interface CommunityStory {
  id: string;
  city: CityId;
  category: CampaignCategory;
  dateLabel: string;
  title: string;
  excerpt: string;
  area: string;
  isDemo: true;
}

export type AppPage =
  | { name: 'home' }
  | { name: 'find' }
  | { name: 'donate' }
  | { name: 'campaigns'; initialCategory?: CampaignCategory | 'all' }
  | { name: 'campaign-detail'; id: string }
  | { name: 'featured-recognition' }
  | { name: 'volunteer' }
  | { name: 'impact' }
  | { name: 'routes' }
  | { name: 'donor-dashboard' }
  | { name: 'ngo-dashboard' }
  | { name: 'admin-dashboard' }
  | { name: 'auth' }
  | { name: 'detail'; id: string };

export interface NewDonationInput {
  title: string;
  description: string;
  servings: number;
  weightKg: number;
  quantityLabel: string;
  category: FoodCategory;
  vegType: VegClassification;
  allergens: string[];
  storageReq: StorageRequirement;
  preparedAt: string;
  pickupWindowStart: string;
  deadline: string;
  pickupArea: string;
  pickupAddress: string;
  location: GeoPoint;
  donorName: string;
  donorType: string;
  donorContact: string;
  safetyConfirmed: boolean;
  photoDataUrl?: string;
  aiAnalysis?: AIAnalysisResult;
  city?: CityId;
}
