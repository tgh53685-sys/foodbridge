import type {
  ActivityEvent,
  CityId,
  ComplaintItem,
  Donation,
  FoodCategory,
  NotificationItem,
  RatingItem,
  UserProfile,
} from '../types';
import { DEFAULT_CITY } from './cities';

const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;

export function generatePickupOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function createBengaluruUsers(iso: (offsetMs: number) => string): UserProfile[] {
  return [
    {
      id: 'u-donor-1', email: 'donor@foodbridge.demo', role: 'donor', city: 'bengaluru',
      name: 'Aarav Mehta', orgName: 'TechFest Hospitality & Canteen', orgType: 'College event',
      phone: '+91 98200 11204 (demo)', area: 'North Campus — Student Union',
      address: 'Student Union Hall, East Service Gate, Bay 2, Bengaluru',
      location: { lat: 12.9912, lng: 77.5946 },
      verificationStatus: 'verified', verificationNote: 'Campus reference checked (demo)',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 10, ratingAvg: 4.8, ratingCount: 12, suspended: false,
      createdAt: iso(-30 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-donor-2', email: 'bakery@foodbridge.demo', role: 'donor', city: 'bengaluru',
      name: 'Neha Kulkarni', orgName: 'Green Oven Bakery', orgType: 'Local bakery',
      phone: '+91 98102 33210 (demo)', area: 'Indiranagar — 12th Main',
      address: '14 Market Street, 12th Main, Indiranagar, Bengaluru',
      location: { lat: 12.9719, lng: 77.6412 },
      verificationStatus: 'verified', verificationNote: 'Sample local bakery',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 10, ratingAvg: 4.9, ratingCount: 9, suspended: false,
      createdAt: iso(-22 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-donor-3', email: 'bistro@foodbridge.demo', role: 'donor', city: 'bengaluru',
      name: 'Priya Nair', orgName: 'Oakwood Bistro', orgType: 'Restaurant',
      phone: '+91 99001 54820 (demo)', area: 'MG Road — Central',
      address: '42 MG Road, Reception Pickup Counter, Bengaluru',
      location: { lat: 12.9756, lng: 77.6066 },
      verificationStatus: 'pending', verificationNote: 'Awaiting review (demo)',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 10, ratingAvg: 4.5, ratingCount: 4, suspended: false,
      createdAt: iso(-10 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-1', email: 'ngo@foodbridge.demo', role: 'ngo', city: 'bengaluru',
      name: 'Maya Deshmukh', orgName: 'Community Plate NGO', orgType: 'Sample NGO',
      phone: '+91 98111 40922 (demo)', area: 'Koramangala — 4th Block',
      address: '18, 4th Block Community Center, Koramangala, Bengaluru',
      location: { lat: 12.9352, lng: 77.6245 },
      verificationStatus: 'verified', verificationNote: 'Sample verified NGO profile',
      capacityKg: 85, requiredQuantityKg: 45,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery', 'meat'],
      pickupAvailable: true, maxDistanceKm: 12, ratingAvg: 4.9, ratingCount: 18,
      suspended: false, createdAt: iso(-40 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-2', email: 'harbor@foodbridge.demo', role: 'ngo', city: 'bengaluru',
      name: 'Vikram Rao', orgName: 'Harbor Hope Shelter', orgType: 'Sample shelter',
      phone: '+91 98451 90821 (demo)', area: 'Jayanagar — East End',
      address: '29 East End Road, Shelter Courtyard, Jayanagar, Bengaluru',
      location: { lat: 12.9279, lng: 77.5937 },
      verificationStatus: 'verified', verificationNote: 'Sample verified shelter profile',
      capacityKg: 55, requiredQuantityKg: 30,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 9, ratingAvg: 4.7, ratingCount: 11,
      suspended: false, createdAt: iso(-35 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-3', email: 'asha@foodbridge.demo', role: 'ngo', city: 'bengaluru',
      name: 'Kavya Reddy', orgName: 'Asha Meals Trust', orgType: 'Sample volunteer NGO',
      phone: '+91 97390 22014 (demo)', area: 'Malleshwaram — 8th Cross',
      address: '7th Cross Youth Hall, Malleshwaram, Bengaluru',
      location: { lat: 13.0031, lng: 77.5643 },
      verificationStatus: 'pending', verificationNote: 'Pending admin review (demo)',
      capacityKg: 40, requiredQuantityKg: 22,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 10, ratingAvg: 4.6, ratingCount: 3,
      suspended: false, createdAt: iso(-5 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-4', email: 'citycare@foodbridge.demo', role: 'ngo', city: 'bengaluru',
      name: 'Farhan Siddiqui', orgName: 'CityCare Soup Circle', orgType: 'Sample community kitchen',
      phone: '+91 96112 71005 (demo)', area: 'HSR Layout — Sector 2',
      address: 'Sector 2 Park Annex, HSR Layout, Bengaluru',
      location: { lat: 12.9121, lng: 77.6446 },
      verificationStatus: 'unverified', verificationNote: 'Documents not uploaded yet (demo)',
      capacityKg: 28, requiredQuantityKg: 18,
      dietaryPrefs: ['vegetarian', 'meat', 'bakery'],
      pickupAvailable: false, maxDistanceKm: 7, ratingAvg: 0, ratingCount: 0,
      suspended: false, createdAt: iso(-2 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-admin-1', email: 'admin@foodbridge.demo', role: 'admin', city: 'bengaluru',
      name: 'Riya Menon', orgName: 'FoodBridge Ops Desk', orgType: 'Demo Admin',
      phone: '+91 90000 00001 (demo)', area: 'Central Bengaluru (Demo)',
      address: 'FoodBridge Demo Review Desk',
      location: { lat: 12.9716, lng: 77.5946 },
      verificationStatus: 'verified', verificationNote: 'Demo administrator',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [],
      pickupAvailable: true, maxDistanceKm: 20, ratingAvg: 5, ratingCount: 1,
      suspended: false, createdAt: iso(-60 * 24 * HOUR), isDemo: true,
    },
  ];
}

function createDelhiUsers(iso: (offsetMs: number) => string): UserProfile[] {
  return [
    {
      id: 'u-del-donor-1', email: 'donor.delhi@foodbridge.demo', role: 'donor', city: 'delhi',
      name: 'Siddharth Jain', orgName: 'Ridge Fest Hospitality Desk', orgType: 'College event',
      phone: '+91 98100 22410 (demo)', area: 'North Campus — Kamla Nagar',
      address: 'Kamla Nagar Seminar Courtyard, Gate 1, Delhi',
      location: { lat: 28.6814, lng: 77.2044 },
      verificationStatus: 'verified', verificationNote: 'Sample verified donor',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 12, ratingAvg: 4.8, ratingCount: 10, suspended: false,
      createdAt: iso(-28 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-del-donor-2', email: 'bakery.delhi@foodbridge.demo', role: 'donor', city: 'delhi',
      name: 'Meera Kapoor', orgName: 'Connaught Oven Bakery', orgType: 'Local bakery',
      phone: '+91 98104 77102 (demo)', area: 'Connaught Place — Inner Circle',
      address: 'Block B Service Lane, Inner Circle, Delhi',
      location: { lat: 28.6315, lng: 77.2167 },
      verificationStatus: 'verified', verificationNote: 'Sample local bakery',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 12, ratingAvg: 4.9, ratingCount: 7, suspended: false,
      createdAt: iso(-20 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-del-donor-3', email: 'bistro.delhi@foodbridge.demo', role: 'donor', city: 'delhi',
      name: 'Karan Arora', orgName: 'Lajpat Terrace Bistro', orgType: 'Restaurant',
      phone: '+91 98711 60530 (demo)', area: 'Lajpat Nagar — Central Market',
      address: 'Market Link Road, Rear Counter, Lajpat Nagar, Delhi',
      location: { lat: 28.5677, lng: 77.2433 },
      verificationStatus: 'pending', verificationNote: 'Awaiting review (demo)',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 12, ratingAvg: 4.4, ratingCount: 3, suspended: false,
      createdAt: iso(-8 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-del-ngo-1', email: 'ngo.delhi@foodbridge.demo', role: 'ngo', city: 'delhi',
      name: 'Anjali Verma', orgName: 'Yamuna Table NGO', orgType: 'Sample NGO',
      phone: '+91 98118 33091 (demo)', area: 'South Extension — Part II',
      address: '21 Community Hall, South Extension II, Delhi',
      location: { lat: 28.5681, lng: 77.2212 },
      verificationStatus: 'verified', verificationNote: 'Sample verified NGO profile',
      capacityKg: 80, requiredQuantityKg: 42,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery', 'meat'],
      pickupAvailable: true, maxDistanceKm: 14, ratingAvg: 4.9, ratingCount: 15,
      suspended: false, createdAt: iso(-38 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-del-ngo-2', email: 'shelter.delhi@foodbridge.demo', role: 'ngo', city: 'delhi',
      name: 'Rajesh Bansal', orgName: 'Aravalli Hope Shelter', orgType: 'Sample shelter',
      phone: '+91 98180 51920 (demo)', area: 'Hauz Khas — Institutional Area',
      address: '12 Institutional Lane, Hauz Khas, Delhi',
      location: { lat: 28.5494, lng: 77.2001 },
      verificationStatus: 'verified', verificationNote: 'Sample verified shelter profile',
      capacityKg: 50, requiredQuantityKg: 28,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 11, ratingAvg: 4.7, ratingCount: 9,
      suspended: false, createdAt: iso(-31 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-del-ngo-3', email: 'youth.delhi@foodbridge.demo', role: 'ngo', city: 'delhi',
      name: 'Nandini Seth', orgName: 'Kamla Youth Meals', orgType: 'Sample volunteer NGO',
      phone: '+91 99101 44812 (demo)', area: 'North Campus — Kamla Nagar',
      address: 'Youth Annex, Bungalow Road, Kamla Nagar, Delhi',
      location: { lat: 28.6814, lng: 77.2044 },
      verificationStatus: 'pending', verificationNote: 'Pending admin review (demo)',
      capacityKg: 42, requiredQuantityKg: 20,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 11, ratingAvg: 4.5, ratingCount: 4,
      suspended: false, createdAt: iso(-6 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-del-ngo-4', email: 'circle.delhi@foodbridge.demo', role: 'ngo', city: 'delhi',
      name: 'Imran Qureshi', orgName: 'Mayur Soup Circle', orgType: 'Sample community kitchen',
      phone: '+91 98992 10455 (demo)', area: 'Mayur Vihar — Phase 1',
      address: 'Pocket 2 Courtyard, Mayur Vihar Phase 1, Delhi',
      location: { lat: 28.6048, lng: 77.295 },
      verificationStatus: 'unverified', verificationNote: 'Documents not uploaded yet (demo)',
      capacityKg: 26, requiredQuantityKg: 16,
      dietaryPrefs: ['vegetarian', 'meat', 'bakery'],
      pickupAvailable: false, maxDistanceKm: 8, ratingAvg: 0, ratingCount: 0,
      suspended: false, createdAt: iso(-2 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-admin-1', email: 'admin@foodbridge.demo', role: 'admin', city: 'delhi',
      name: 'Riya Menon', orgName: 'FoodBridge Ops Desk', orgType: 'Demo Admin',
      phone: '+91 90000 00001 (demo)', area: 'Delhi Demo Desk',
      address: 'FoodBridge Demo Review Desk',
      location: { lat: 28.6139, lng: 77.209 },
      verificationStatus: 'verified', verificationNote: 'Demo administrator',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [],
      pickupAvailable: true, maxDistanceKm: 20, ratingAvg: 5, ratingCount: 1,
      suspended: false, createdAt: iso(-60 * 24 * HOUR), isDemo: true,
    },
  ];
}

function createMumbaiUsers(iso: (offsetMs: number) => string): UserProfile[] {
  return [
    {
      id: 'u-mum-donor-1', email: 'donor.mumbai@foodbridge.demo', role: 'donor', city: 'mumbai',
      name: 'Devika Joshi', orgName: 'Powai TechFest Canteen', orgType: 'College event',
      phone: '+91 98210 31804 (demo)', area: 'Powai — Campus Lakeside',
      address: 'Lakeside Auditorium, Loading Bay 1, Powai, Mumbai',
      location: { lat: 19.1197, lng: 72.9051 },
      verificationStatus: 'verified', verificationNote: 'Sample verified donor',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 13, ratingAvg: 4.8, ratingCount: 11, suspended: false,
      createdAt: iso(-29 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-mum-donor-2', email: 'bakery.mumbai@foodbridge.demo', role: 'donor', city: 'mumbai',
      name: 'Sohail Merchant', orgName: 'Dadar Hearth Bakehouse', orgType: 'Local bakery',
      phone: '+91 98204 51092 (demo)', area: 'Dadar West — Shivaji Park',
      address: 'Ranade Road Corner, Rear Pickup Gate, Dadar, Mumbai',
      location: { lat: 19.0283, lng: 72.8384 },
      verificationStatus: 'verified', verificationNote: 'Sample local bakery',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 12, ratingAvg: 4.9, ratingCount: 8, suspended: false,
      createdAt: iso(-19 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-mum-donor-3', email: 'bistro.mumbai@foodbridge.demo', role: 'donor', city: 'mumbai',
      name: 'Tara D’Souza', orgName: 'Parel Spice Bistro', orgType: 'Restaurant',
      phone: '+91 99201 77412 (demo)', area: 'Lower Parel — Mill District',
      address: 'Mill Compound Gate 4, Lower Parel, Mumbai',
      location: { lat: 18.9977, lng: 72.8286 },
      verificationStatus: 'pending', verificationNote: 'Awaiting review (demo)',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 12, ratingAvg: 4.5, ratingCount: 5, suspended: false,
      createdAt: iso(-9 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-mum-ngo-1', email: 'ngo.mumbai@foodbridge.demo', role: 'ngo', city: 'mumbai',
      name: 'Pooja Sawant', orgName: 'Harbourline Meal Trust', orgType: 'Sample NGO',
      phone: '+91 98208 66104 (demo)', area: 'Dadar West — Shivaji Park',
      address: '9 Park Annex Lane, Dadar West, Mumbai',
      location: { lat: 19.0283, lng: 72.8384 },
      verificationStatus: 'verified', verificationNote: 'Sample verified NGO profile',
      capacityKg: 90, requiredQuantityKg: 48,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery', 'meat'],
      pickupAvailable: true, maxDistanceKm: 15, ratingAvg: 4.9, ratingCount: 16,
      suspended: false, createdAt: iso(-42 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-mum-ngo-2', email: 'shelter.mumbai@foodbridge.demo', role: 'ngo', city: 'mumbai',
      name: 'Rohan Kulkarni', orgName: 'Seafront Night Shelter', orgType: 'Sample shelter',
      phone: '+91 98332 14098 (demo)', area: 'Bandra West — Pali Hill',
      address: '15 Pali Link Courtyard, Bandra West, Mumbai',
      location: { lat: 19.0607, lng: 72.8362 },
      verificationStatus: 'verified', verificationNote: 'Sample verified shelter profile',
      capacityKg: 52, requiredQuantityKg: 28,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 12, ratingAvg: 4.7, ratingCount: 10,
      suspended: false, createdAt: iso(-33 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-mum-ngo-3', email: 'pantry.mumbai@foodbridge.demo', role: 'ngo', city: 'mumbai',
      name: 'Aditi Parab', orgName: 'Matunga Student Pantry', orgType: 'Sample volunteer NGO',
      phone: '+91 97690 88211 (demo)', area: 'Matunga East — College Road',
      address: 'College Road Youth Room, Matunga East, Mumbai',
      location: { lat: 19.0269, lng: 72.8553 },
      verificationStatus: 'pending', verificationNote: 'Pending admin review (demo)',
      capacityKg: 38, requiredQuantityKg: 20,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 10, ratingAvg: 4.6, ratingCount: 2,
      suspended: false, createdAt: iso(-4 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-mum-ngo-4', email: 'circle.mumbai@foodbridge.demo', role: 'ngo', city: 'mumbai',
      name: 'Zaid Shaikh', orgName: 'Pant Nagar Soup Circle', orgType: 'Sample community kitchen',
      phone: '+91 98193 44019 (demo)', area: 'Ghatkopar East — Pant Nagar',
      address: 'Sector 4 Hall, Pant Nagar, Ghatkopar East, Mumbai',
      location: { lat: 19.079, lng: 72.908 },
      verificationStatus: 'unverified', verificationNote: 'Documents not uploaded yet (demo)',
      capacityKg: 24, requiredQuantityKg: 15,
      dietaryPrefs: ['vegetarian', 'meat', 'bakery'],
      pickupAvailable: false, maxDistanceKm: 8, ratingAvg: 0, ratingCount: 0,
      suspended: false, createdAt: iso(-3 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-admin-1', email: 'admin@foodbridge.demo', role: 'admin', city: 'mumbai',
      name: 'Riya Menon', orgName: 'FoodBridge Ops Desk', orgType: 'Demo Admin',
      phone: '+91 90000 00001 (demo)', area: 'Mumbai Demo Desk',
      address: 'FoodBridge Demo Review Desk',
      location: { lat: 19.076, lng: 72.8777 },
      verificationStatus: 'verified', verificationNote: 'Demo administrator',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [],
      pickupAvailable: true, maxDistanceKm: 20, ratingAvg: 5, ratingCount: 1,
      suspended: false, createdAt: iso(-60 * 24 * HOUR), isDemo: true,
    },
  ];
}

export function createSampleUsers(city: CityId = DEFAULT_CITY, now = Date.now()): UserProfile[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  if (city === 'delhi') return createDelhiUsers(iso);
  if (city === 'mumbai') return createMumbaiUsers(iso);
  return createBengaluruUsers(iso);
}

function createBengaluruDonations(iso: (offsetMs: number) => string): Donation[] {
  return [
    {
      id: 'fb-demo-101', code: 'FB-101', city: 'bengaluru', donorId: 'u-donor-1',
      title: 'Large tray · Event veg biryani & raita',
      description: 'Aromatic vegetable biryani with cucumber raita and roasted spiced carrots from our student symposium. Stored in sealed food-grade catering trays.',
      servings: 60, weightKg: 24.5, quantityLabel: '3 large insulated trays (~24.5 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy', 'Cashews'],
      storageReq: 'hot_holding', preparedAt: iso(-80 * MIN), pickupWindowStart: iso(-40 * MIN),
      deadline: iso(190 * MIN), pickupArea: 'North Campus — Student Union',
      pickupAddress: 'Student Union Hall, East Service Gate, Bay 2, Bengaluru',
      location: { lat: 12.9912, lng: 77.5946 },
      donorName: 'TechFest Hospitality & Canteen', donorType: 'College event',
      donorContact: 'Aarav Mehta · +91 98200 11204 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'TechFest Hospitality & Canteen', note: 'Posted 60 servings (~24.5 kg).', timestamp: iso(-45 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with nearby sample NGOs.', timestamp: iso(-42 * MIN) },
      ],
      createdAt: iso(-45 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-102', code: 'FB-102', city: 'bengaluru', donorId: 'u-donor-2',
      title: 'Café surplus · Sourdough & croissant trays',
      description: 'End-of-day café bakery surplus arranged on covered reusable baking trays: 12 sourdough loaves, 20 croissants, and 12 oat muffins.',
      servings: 38, weightKg: 12.8, quantityLabel: '3 covered bakery trays (~12.8 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy', 'Eggs'],
      storageReq: 'ambient_cool', preparedAt: iso(-3 * HOUR), pickupWindowStart: iso(-60 * MIN),
      deadline: iso(5 * HOUR), pickupArea: 'Indiranagar — 12th Main',
      pickupAddress: 'Green Oven Bakery, 14 Market Street, Indiranagar, Bengaluru',
      location: { lat: 12.9719, lng: 77.6412 },
      donorName: 'Green Oven Bakery', donorType: 'Local bakery',
      donorContact: 'Neha Kulkarni · +91 98102 33210 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Green Oven Bakery', note: '3 covered bakery trays ready at closing.', timestamp: iso(-70 * MIN) },
      ],
      createdAt: iso(-70 * MIN), image: '/images/bakery.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-103', code: 'FB-103', city: 'bengaluru', donorId: 'u-donor-1',
      title: 'Canteen batch · Chickpea curry & greens trays',
      description: 'Extra canteen batch of spiced chickpea curry and steamed greens stored in covered stainless food-grade catering trays.',
      servings: 45, weightKg: 17.5, quantityLabel: '3 covered steel catering trays (~17.5 kg)',
      category: 'vegan', vegType: 'vegan', allergens: ['Sesame'],
      storageReq: 'refrigerated', preparedAt: iso(-65 * MIN), pickupWindowStart: iso(-25 * MIN),
      deadline: iso(115 * MIN), pickupArea: 'Faculty Commons — Block C',
      pickupAddress: 'Block C Dining Terrace, Loading Desk, Bengaluru',
      location: { lat: 12.9562, lng: 77.6118 },
      donorName: 'Leaf & Ladle Canteen', donorType: 'College canteen',
      donorContact: 'Rohan Iyer · +91 98450 33019 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Leaf & Ladle Canteen', note: 'Bulk covered vegan catering trays sealed.', timestamp: iso(-35 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Deadline reminder', note: 'Flagged pickup soon (< 2h window) for sample NGOs.', timestamp: iso(-32 * MIN) },
      ],
      createdAt: iso(-35 * MIN), image: '/images/vegan.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-104', code: 'FB-104', city: 'bengaluru', donorId: 'u-donor-3',
      title: 'Event platter · Grilled chicken wraps',
      description: 'Unused conference lunch platters containing whole-wheat grilled chicken wraps, potato wedges, and sealed mustard dips. Kept chilled.',
      servings: 28, weightKg: 10.6, quantityLabel: '28 wraps + 2 side boxes (~10.6 kg)',
      category: 'meat', vegType: 'non-veg', allergens: ['Gluten', 'Mustard'],
      storageReq: 'refrigerated', preparedAt: iso(-2 * HOUR), pickupWindowStart: iso(-30 * MIN),
      deadline: iso(88 * MIN), pickupArea: 'MG Road — Central',
      pickupAddress: 'Oakwood Bistro, 42 MG Road, Reception Counter, Bengaluru',
      location: { lat: 12.9756, lng: 77.6066 },
      donorName: 'Oakwood Bistro', donorType: 'Restaurant',
      donorContact: 'Priya Nair · +91 99001 54820 (demo)', donorVerification: 'pending',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Oakwood Bistro', note: 'Chilled non-veg platters awaiting quick pickup.', timestamp: iso(-55 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Deadline reminder', note: 'Matched only to NGOs accepting non-veg items.', timestamp: iso(-52 * MIN) },
      ],
      createdAt: iso(-55 * MIN), image: '/images/meat.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-105', code: 'FB-105', city: 'bengaluru', donorId: 'u-donor-1',
      title: 'Produce crate · Fresh fruit & muffin tray',
      description: 'Whole seasonal apples, oranges, bunches of green grapes, and a parchment-lined tray of oat muffins from our morning hospitality table.',
      servings: 40, weightKg: 14.0, quantityLabel: '2 ventilated produce crates (~14 kg)',
      category: 'vegan', vegType: 'vegan', allergens: ['Gluten'],
      storageReq: 'ambient_cool', preparedAt: iso(-130 * MIN), pickupWindowStart: iso(-45 * MIN),
      deadline: iso(6 * HOUR), pickupArea: 'Jayanagar — Botanical Pavilion',
      pickupAddress: 'Botanical Pavilion Cafe, Courtyard Desk, Jayanagar, Bengaluru',
      location: { lat: 12.9416, lng: 77.5844 },
      donorName: 'Civic Design Workshop', donorType: 'Event organizer',
      donorContact: 'Kabir Sharma · +91 98220 44108 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Civic Design Workshop', note: 'Bulk produce crate kept separate from muffin tray.', timestamp: iso(-100 * MIN) },
      ],
      createdAt: iso(-100 * MIN), image: '/images/fruit_box.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-106', code: 'FB-106', city: 'bengaluru', donorId: 'u-donor-1',
      title: 'Canteen batch · Pumpkin soup urns & rolls',
      description: 'Warm spiced roasted pumpkin vegetable soup in insulated containers paired with soft dinner rolls from tonight’s faculty reception.',
      servings: 32, weightKg: 13.4, quantityLabel: '2 insulated urns + 32 rolls (~13.4 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-4 * HOUR), pickupWindowStart: iso(-2 * HOUR),
      deadline: iso(4 * HOUR), pickupArea: 'Koramangala — Mess Annex',
      pickupAddress: 'Central Hostel Mess Annex, Warden Entry, Koramangala, Bengaluru',
      location: { lat: 12.9438, lng: 77.6215 },
      donorName: 'Central Hostel Kitchen', donorType: 'College canteen',
      donorContact: 'Suresh Pillai · +91 97400 88211 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'pickup_assigned',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Central Hostel Kitchen', note: 'Hot holding urns prepared.', timestamp: iso(-150 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Close match with Community Plate NGO.', timestamp: iso(-145 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Community Plate NGO', note: 'Claimed for evening meal distribution (demo).', timestamp: iso(-30 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Maya Deshmukh', note: 'Helper Arjun assigned (demo). Demo pickup code ready.', timestamp: iso(-24 * MIN) },
      ],
      claim: {
        ngoId: 'u-ngo-1', organizationName: 'Community Plate NGO',
        contactPerson: 'Maya Deshmukh', contactDetails: '+91 98111 40922 (demo)',
        pickupNote: 'Volunteer van arriving in 20 minutes with insulated carriers.',
        pickupPartnerName: 'Arjun — Campus Helper (demo)',
        pickupPartnerPhone: '+91 98800 55411 (demo)',
        scheduledPickupAt: iso(20 * MIN),
        claimedAt: iso(-30 * MIN), pickupOtp: '482910', otpVerified: false,
      },
      createdAt: iso(-150 * MIN), image: '/images/soup_rolls.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-107', code: 'FB-107', city: 'bengaluru', donorId: 'u-donor-1',
      title: 'Event surplus · Spiced rice & veg trays',
      description: 'Fifty surplus portions of spiced rice and roasted vegetables from an evening seminar buffet, held in covered steel-lined trays. Demo collection confirmed with Harbor Hope Shelter.',
      servings: 50, weightKg: 21.0, quantityLabel: '4 covered catering trays (~21 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-6 * HOUR), pickupWindowStart: iso(-4 * HOUR),
      deadline: iso(2 * HOUR), pickupArea: 'Jayanagar — Innovation Auditorium',
      pickupAddress: 'Innovation Auditorium, West Logistics Gate, Jayanagar, Bengaluru',
      location: { lat: 12.9312, lng: 77.5902 },
      donorName: 'Campus Seminar Committee', donorType: 'College event',
      donorContact: 'Diya Banerjee · +91 96200 77341 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'completed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Campus Seminar Committee', note: '4 catering trays covered for collection.', timestamp: iso(-240 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with Harbor Hope Shelter.', timestamp: iso(-230 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Harbor Hope Shelter', note: 'Claimed for family dinner (demo).', timestamp: iso(-175 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Vikram Rao', note: 'Shelter van assigned (demo).', timestamp: iso(-160 * MIN) },
        { step: 'picked_up', label: 'Food picked up', actor: 'Vikram Rao', note: 'Demo pickup code 739154 confirmed.', timestamp: iso(-110 * MIN) },
        { step: 'delivered', label: 'Food delivered', actor: 'Harbor Hope Shelter', note: 'Arrived warm and intact (demo).', timestamp: iso(-72 * MIN) },
        { step: 'completed', label: 'Donation completed', actor: 'Harbor Hope Shelter', note: '50 surplus portions collected & logged (demo).', timestamp: iso(-64 * MIN) },
      ],
      claim: {
        ngoId: 'u-ngo-2', organizationName: 'Harbor Hope Shelter',
        contactPerson: 'Vikram Rao', contactDetails: '+91 98451 90821 (demo)',
        pickupNote: 'Completed for tonight’s family dinner service (demo).',
        pickupPartnerName: 'Ramesh — Shelter Van (demo)',
        claimedAt: iso(-175 * MIN), pickupOtp: '739154', otpVerified: true, verifiedAt: iso(-110 * MIN),
      },
      createdAt: iso(-240 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-108', code: 'FB-108', city: 'bengaluru', donorId: 'u-donor-2',
      title: 'Café surplus · Buns & tea cake trays',
      description: 'Leftover breakfast buns and sliced tea cakes. Pickup deadline has ended — automatically blocked from claiming.',
      servings: 22, weightKg: 7.2, quantityLabel: '2 pastry trays (~7.2 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'ambient_cool', preparedAt: iso(-10 * HOUR), pickupWindowStart: iso(-9 * HOUR),
      deadline: iso(-60 * MIN), pickupArea: 'Malleshwaram — Atrium Cafe',
      pickupAddress: 'Library Atrium Cafe, 8th Cross, Malleshwaram, Bengaluru',
      location: { lat: 12.9821, lng: 77.5712 },
      donorName: 'Library Atrium Cafe', donorType: 'Campus cafe',
      donorContact: 'Ananya Verma · +91 95350 61209 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Library Atrium Cafe', note: 'Pickup window has passed.', timestamp: iso(-9 * HOUR) },
      ],
      createdAt: iso(-9 * HOUR), image: '/images/bakery.jpg', isDemo: true,
    },
  ];
}

function createDelhiDonations(iso: (offsetMs: number) => string): Donation[] {
  return [
    {
      id: 'dl-demo-101', code: 'DL-101', city: 'delhi', donorId: 'u-del-donor-1',
      title: 'Dal Makhani & Jeera Rice Trays',
      description: 'Extra vegetarian lunch trays from a student conference in Kamla Nagar. Packed warm inside covered steel-foil catering pans.',
      servings: 55, weightKg: 23.0, quantityLabel: '3 insulated catering pans (~23 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-75 * MIN), pickupWindowStart: iso(-35 * MIN),
      deadline: iso(175 * MIN), pickupArea: 'North Campus — Kamla Nagar',
      pickupAddress: 'Kamla Nagar Seminar Courtyard, Gate 1, Delhi',
      location: { lat: 28.6814, lng: 77.2044 },
      donorName: 'Ridge Fest Hospitality Desk', donorType: 'College event',
      donorContact: 'Siddharth Jain · +91 98100 22410 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Ridge Fest Hospitality Desk', note: 'Posted 55 servings (~23 kg).', timestamp: iso(-40 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with nearby Delhi sample NGOs.', timestamp: iso(-37 * MIN) },
      ],
      createdAt: iso(-40 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'dl-demo-102', code: 'DL-102', city: 'delhi', donorId: 'u-del-donor-2',
      title: 'Multigrain Loaves & Veg Puffs',
      description: 'Closing-time café bakery surplus on covered reusable racks: multigrain loaves, sesame buns, and savoury vegetable puffs.',
      servings: 42, weightKg: 13.6, quantityLabel: '3 covered bakery trays (~13.6 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy', 'Sesame'],
      storageReq: 'ambient_cool', preparedAt: iso(-160 * MIN), pickupWindowStart: iso(-50 * MIN),
      deadline: iso(5.5 * HOUR), pickupArea: 'Connaught Place — Inner Circle',
      pickupAddress: 'Block B Service Lane, Connaught Place, Delhi',
      location: { lat: 28.6315, lng: 77.2167 },
      donorName: 'Connaught Oven Bakery', donorType: 'Local bakery',
      donorContact: 'Meera Kapoor · +91 98104 77102 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Connaught Oven Bakery', note: '4 sealed boxes ready for pickup.', timestamp: iso(-55 * MIN) },
      ],
      createdAt: iso(-55 * MIN), image: '/images/bakery.jpg', isDemo: true,
    },
    {
      id: 'dl-demo-103', code: 'DL-103', city: 'delhi', donorId: 'u-del-donor-1',
      title: 'Rajma & Millet Salad Bowls',
      description: 'Extra chilled canteen batch of kidney bean and millet salad stored in covered stainless pans ready for bulk collection.',
      servings: 40, weightKg: 16.0, quantityLabel: '3 covered stainless pans (~16 kg)',
      category: 'vegan', vegType: 'vegan', allergens: [],
      storageReq: 'refrigerated', preparedAt: iso(-70 * MIN), pickupWindowStart: iso(-30 * MIN),
      deadline: iso(108 * MIN), pickupArea: 'Hauz Khas — Institutional Area',
      pickupAddress: 'Hostel Block D Pantry, Hauz Khas, Delhi',
      location: { lat: 28.5494, lng: 77.2001 },
      donorName: 'Lotus Bowl Hostel Mess', donorType: 'College canteen',
      donorContact: 'Nikita Rao · +91 98114 90233 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Lotus Bowl Hostel Mess', note: 'Sealed plant-based bowls chilled.', timestamp: iso(-32 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Deadline reminder', note: 'Marked pickup soon (< 2h window).', timestamp: iso(-29 * MIN) },
      ],
      createdAt: iso(-32 * MIN), image: '/images/vegan.jpg', isDemo: true,
    },
    {
      id: 'dl-demo-104', code: 'DL-104', city: 'delhi', donorId: 'u-del-donor-3',
      title: 'Tandoori Chicken Kathi Roll Boxes',
      description: 'Unused corporate workshop platters with whole-wheat chicken rolls and sealed mint chutney. Kept refrigerated since packing.',
      servings: 26, weightKg: 10.2, quantityLabel: '26 rolls in 2 chilled crates (~10.2 kg)',
      category: 'meat', vegType: 'non-veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'refrigerated', preparedAt: iso(-115 * MIN), pickupWindowStart: iso(-25 * MIN),
      deadline: iso(82 * MIN), pickupArea: 'Lajpat Nagar — Central Market',
      pickupAddress: 'Lajpat Terrace Bistro, Rear Counter, Delhi',
      location: { lat: 28.5677, lng: 77.2433 },
      donorName: 'Lajpat Terrace Bistro', donorType: 'Restaurant',
      donorContact: 'Karan Arora · +91 98711 60530 (demo)', donorVerification: 'pending',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Lajpat Terrace Bistro', note: 'Chilled non-veg crates waiting for pickup.', timestamp: iso(-48 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Deadline reminder', note: 'Matched only to NGOs accepting non-veg items.', timestamp: iso(-45 * MIN) },
      ],
      createdAt: iso(-48 * MIN), image: '/images/meat.jpg', isDemo: true,
    },
    {
      id: 'dl-demo-105', code: 'DL-105', city: 'delhi', donorId: 'u-del-donor-1',
      title: 'Seasonal Fruit Packs & Bran Muffins',
      description: 'Extra breakfast produce crates with sliced apples, sweet lime, grapes, and bran muffins from a morning seminar table.',
      servings: 36, weightKg: 12.5, quantityLabel: '2 ventilated crates (~12.5 kg)',
      category: 'vegan', vegType: 'vegan', allergens: ['Gluten'],
      storageReq: 'ambient_cool', preparedAt: iso(-120 * MIN), pickupWindowStart: iso(-40 * MIN),
      deadline: iso(6.5 * HOUR), pickupArea: 'South Extension — Part II',
      pickupAddress: 'Design Studio Lobby, South Extension II, Delhi',
      location: { lat: 28.5681, lng: 77.2212 },
      donorName: 'South Ex Workshop Desk', donorType: 'Event organizer',
      donorContact: 'Arjun Malhotra · +91 98109 64210 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'South Ex Workshop Desk', note: 'Packed separately for cool ambient pickup.', timestamp: iso(-90 * MIN) },
      ],
      createdAt: iso(-90 * MIN), image: '/images/fruit_box.jpg', isDemo: true,
    },
    {
      id: 'dl-demo-106', code: 'DL-106', city: 'delhi', donorId: 'u-del-donor-1',
      title: 'Tomato Vegetable Soup & Soft Buns',
      description: 'Hot spiced tomato-lentil soup in sealed thermal flasks paired with soft dinner buns from an evening campus talk.',
      servings: 30, weightKg: 12.6, quantityLabel: '2 thermal urns + 30 buns (~12.6 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-3.5 * HOUR), pickupWindowStart: iso(-90 * MIN),
      deadline: iso(4 * HOUR), pickupArea: 'Saket — District Centre',
      pickupAddress: 'Campus Annex Mess, East Entry, Saket, Delhi',
      location: { lat: 28.5245, lng: 77.2066 },
      donorName: 'Saket Campus Mess Annex', donorType: 'College canteen',
      donorContact: 'Sunita Sharma · +91 98115 30988 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'pickup_assigned',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Saket Campus Mess Annex', note: 'Insulated thermal urns ready for evening collection.', timestamp: iso(-130 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with Yamuna Table NGO (sample).', timestamp: iso(-124 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Yamuna Table NGO', note: 'Claimed for evening meal distribution (demo).', timestamp: iso(-28 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Anjali Verma', note: 'Helper Deepak assigned (demo). Demo code ready.', timestamp: iso(-22 * MIN) },
      ],
      claim: {
        ngoId: 'u-del-ngo-1', organizationName: 'Yamuna Table NGO',
        contactPerson: 'Anjali Verma', contactDetails: '+91 98118 33091 (demo)',
        pickupNote: 'Sample volunteer vehicle arriving in 25 minutes.',
        pickupPartnerName: 'Deepak — Sample Runner (demo)',
        pickupPartnerPhone: '+91 98712 44091 (demo)',
        scheduledPickupAt: iso(25 * MIN),
        claimedAt: iso(-28 * MIN), pickupOtp: '593412', otpVerified: false,
      },
      createdAt: iso(-130 * MIN), image: '/images/soup_rolls.jpg', isDemo: true,
    },
    {
      id: 'dl-demo-107', code: 'DL-107', city: 'delhi', donorId: 'u-del-donor-1',
      title: 'Paneer Pulao & Cucumber Raita Boxes',
      description: 'Surplus vegetarian buffet trays from a seminar luncheon. Demo collection completed with Aravalli Hope Shelter.',
      servings: 48, weightKg: 20.2, quantityLabel: '48 sealed boxes (~20.2 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-5.5 * HOUR), pickupWindowStart: iso(-4 * HOUR),
      deadline: iso(2 * HOUR), pickupArea: 'Karol Bagh — Pusa Road',
      pickupAddress: 'Seminar Hall Annex, Pusa Road, Karol Bagh, Delhi',
      location: { lat: 28.6448, lng: 77.1892 },
      donorName: 'Pusa Seminar Committee', donorType: 'College event',
      donorContact: 'Manish Gupta · +91 98103 66218 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'completed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Pusa Seminar Committee', note: '4 covered catering trays ready.', timestamp: iso(-230 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with Aravalli Hope Shelter.', timestamp: iso(-220 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Aravalli Hope Shelter', note: 'Claimed for dinner service (demo).', timestamp: iso(-170 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Rajesh Bansal', note: 'Pickup helper dispatched (demo).', timestamp: iso(-150 * MIN) },
        { step: 'picked_up', label: 'Food picked up', actor: 'Rajesh Bansal', note: 'Demo pickup code 241890 confirmed.', timestamp: iso(-105 * MIN) },
        { step: 'delivered', label: 'Food delivered', actor: 'Aravalli Hope Shelter', note: 'Delivered warm (demo).', timestamp: iso(-70 * MIN) },
        { step: 'completed', label: 'Donation completed', actor: 'Aravalli Hope Shelter', note: '48 meals logged & rated (demo).', timestamp: iso(-60 * MIN) },
      ],
      claim: {
        ngoId: 'u-del-ngo-2', organizationName: 'Aravalli Hope Shelter',
        contactPerson: 'Rajesh Bansal', contactDetails: '+91 98180 51920 (demo)',
        pickupNote: 'Completed for tonight’s dinner distribution (demo).',
        pickupPartnerName: 'Harish — Sample Van (demo)',
        claimedAt: iso(-170 * MIN), pickupOtp: '241890', otpVerified: true, verifiedAt: iso(-105 * MIN),
      },
      createdAt: iso(-230 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'dl-demo-108', code: 'DL-108', city: 'delhi', donorId: 'u-del-donor-2',
      title: 'Evening Rusk & Tea Cake Trays',
      description: 'Leftover cafe tea cakes and butter rusks. Pickup deadline has ended — automatically blocked from claiming.',
      servings: 20, weightKg: 6.5, quantityLabel: '2 trays (~6.5 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'ambient_cool', preparedAt: iso(-10 * HOUR), pickupWindowStart: iso(-9 * HOUR),
      deadline: iso(-55 * MIN), pickupArea: 'Mayur Vihar — Phase 1',
      pickupAddress: 'Atrium Study Cafe, Pocket 1, Mayur Vihar, Delhi',
      location: { lat: 28.6048, lng: 77.295 },
      donorName: 'Atrium Study Cafe', donorType: 'Campus cafe',
      donorContact: 'Sonal Bedi · +91 98715 22901 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Atrium Study Cafe', note: 'Pickup window has passed.', timestamp: iso(-9 * HOUR) },
      ],
      createdAt: iso(-9 * HOUR), image: '/images/bakery.jpg', isDemo: true,
    },
  ];
}

function createMumbaiDonations(iso: (offsetMs: number) => string): Donation[] {
  return [
    {
      id: 'mb-demo-101', code: 'MB-101', city: 'mumbai', donorId: 'u-mum-donor-1',
      title: 'Pav Bhaji & Masala Rice Trays',
      description: 'Hot vegetarian catering surplus from a campus robotics showcase near Powai lake. Packed in sealed steel-lined trays.',
      servings: 64, weightKg: 26.8, quantityLabel: '3 large insulated trays (~26.8 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy', 'Gluten'],
      storageReq: 'hot_holding', preparedAt: iso(-70 * MIN), pickupWindowStart: iso(-30 * MIN),
      deadline: iso(200 * MIN), pickupArea: 'Powai — Campus Lakeside',
      pickupAddress: 'Lakeside Auditorium, Loading Bay 1, Powai, Mumbai',
      location: { lat: 19.1197, lng: 72.9051 },
      donorName: 'Powai TechFest Canteen', donorType: 'College event',
      donorContact: 'Devika Joshi · +91 98210 31804 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Powai TechFest Canteen', note: 'Posted 64 servings (~26.8 kg).', timestamp: iso(-38 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with nearby Mumbai sample NGOs.', timestamp: iso(-35 * MIN) },
      ],
      createdAt: iso(-38 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'mb-demo-102', code: 'MB-102', city: 'mumbai', donorId: 'u-mum-donor-2',
      title: 'Whole-Wheat Pav & Croissant Boxes',
      description: 'Closing-time bakehouse surplus from Shivaji Park: whole-wheat pav, multigrain loaves, and croissants on covered reusable trays.',
      servings: 44, weightKg: 14.2, quantityLabel: '3 covered bakery trays (~14.2 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy', 'Eggs'],
      storageReq: 'ambient_cool', preparedAt: iso(-170 * MIN), pickupWindowStart: iso(-55 * MIN),
      deadline: iso(5 * HOUR), pickupArea: 'Dadar West — Shivaji Park',
      pickupAddress: 'Ranade Road Corner, Dadar West, Mumbai',
      location: { lat: 19.0283, lng: 72.8384 },
      donorName: 'Dadar Hearth Bakehouse', donorType: 'Local bakery',
      donorContact: 'Sohail Merchant · +91 98204 51092 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Dadar Hearth Bakehouse', note: '3 covered bakery trays ready at closing.', timestamp: iso(-60 * MIN) },
      ],
      createdAt: iso(-60 * MIN), image: '/images/bakery.jpg', isDemo: true,
    },
    {
      id: 'mb-demo-103', code: 'MB-103', city: 'mumbai', donorId: 'u-mum-donor-1',
      title: 'Chana Masala & Brown Rice Bowls',
      description: 'Chilled surplus plant-based curry and grain trays after a coastal sustainability meetup in Bandra West, stored in reusable containers.',
      servings: 42, weightKg: 16.8, quantityLabel: '3 covered stainless trays (~16.8 kg)',
      category: 'vegan', vegType: 'vegan', allergens: [],
      storageReq: 'refrigerated', preparedAt: iso(-60 * MIN), pickupWindowStart: iso(-20 * MIN),
      deadline: iso(112 * MIN), pickupArea: 'Bandra West — Pali Hill',
      pickupAddress: 'Pali Link Canteen, Side Gate, Bandra West, Mumbai',
      location: { lat: 19.0607, lng: 72.8362 },
      donorName: 'Bandra Greens Canteen', donorType: 'College canteen',
      donorContact: 'Nisha Shetty · +91 98206 19450 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Bandra Greens Canteen', note: 'Bulk covered vegan catering trays sealed.', timestamp: iso(-30 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Deadline reminder', note: 'Marked pickup soon (< 2h window).', timestamp: iso(-27 * MIN) },
      ],
      createdAt: iso(-30 * MIN), image: '/images/vegan.jpg', isDemo: true,
    },
    {
      id: 'mb-demo-104', code: 'MB-104', city: 'mumbai', donorId: 'u-mum-donor-3',
      title: 'Chicken Malai Wrap Platters',
      description: 'Unserved conference lunch platters with whole-wheat chicken wraps and sealed side dips. Held refrigerated in Lower Parel.',
      servings: 30, weightKg: 11.4, quantityLabel: '30 wraps in 2 chilled trays (~11.4 kg)',
      category: 'meat', vegType: 'non-veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'refrigerated', preparedAt: iso(-120 * MIN), pickupWindowStart: iso(-30 * MIN),
      deadline: iso(86 * MIN), pickupArea: 'Lower Parel — Mill District',
      pickupAddress: 'Mill Compound Gate 4, Lower Parel, Mumbai',
      location: { lat: 18.9977, lng: 72.8286 },
      donorName: 'Parel Spice Bistro', donorType: 'Restaurant',
      donorContact: 'Tara D’Souza · +91 99201 77412 (demo)', donorVerification: 'pending',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Parel Spice Bistro', note: 'Chilled non-veg platters awaiting quick pickup.', timestamp: iso(-50 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Deadline reminder', note: 'Matched only to NGOs accepting non-veg items.', timestamp: iso(-47 * MIN) },
      ],
      createdAt: iso(-50 * MIN), image: '/images/meat.jpg', isDemo: true,
    },
    {
      id: 'mb-demo-105', code: 'MB-105', city: 'mumbai', donorId: 'u-mum-donor-1',
      title: 'Banana Muffins & Cut Fruit Cups',
      description: 'Morning workshop table surplus: sealed fruit cups with apples, oranges, and grapes plus soft oat-banana muffins.',
      servings: 34, weightKg: 11.9, quantityLabel: '2 ventilated crates (~11.9 kg)',
      category: 'vegan', vegType: 'vegan', allergens: ['Gluten'],
      storageReq: 'ambient_cool', preparedAt: iso(-125 * MIN), pickupWindowStart: iso(-45 * MIN),
      deadline: iso(6 * HOUR), pickupArea: 'Colaba — Causeway',
      pickupAddress: 'Harbour Hall Reception, Causeway Lane, Colaba, Mumbai',
      location: { lat: 18.922, lng: 72.8333 },
      donorName: 'Colaba Design Forum', donorType: 'Event organizer',
      donorContact: 'Kunal Patwardhan · +91 98212 88310 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Colaba Design Forum', note: 'Packed separately for cool pickup.', timestamp: iso(-95 * MIN) },
      ],
      createdAt: iso(-95 * MIN), image: '/images/fruit_box.jpg', isDemo: true,
    },
    {
      id: 'mb-demo-106', code: 'MB-106', city: 'mumbai', donorId: 'u-mum-donor-1',
      title: 'Sweet Corn Soup & Dinner Rolls',
      description: 'Insulated commercial soup urns of hot sweet corn soup alongside a covered pan of soft dinner rolls from an evening hostel canteen batch.',
      servings: 34, weightKg: 13.8, quantityLabel: '2 thermal urns + 34 rolls (~13.8 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-3.5 * HOUR), pickupWindowStart: iso(-100 * MIN),
      deadline: iso(4 * HOUR), pickupArea: 'Matunga East — College Road',
      pickupAddress: 'Matunga Hostel Mess, Rear Gate, Mumbai',
      location: { lat: 19.0269, lng: 72.8553 },
      donorName: 'Matunga Hostel Mess', donorType: 'College canteen',
      donorContact: 'Milind Naik · +91 98207 44012 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'pickup_assigned',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Matunga Hostel Mess', note: 'Clamped thermal urns ready for collection.', timestamp: iso(-140 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with Harbourline Meal Trust (sample).', timestamp: iso(-134 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Harbourline Meal Trust', note: 'Claimed for evening meal distribution (demo).', timestamp: iso(-29 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Pooja Sawant', note: 'Helper Sameer assigned (demo). Demo code ready.', timestamp: iso(-21 * MIN) },
      ],
      claim: {
        ngoId: 'u-mum-ngo-1', organizationName: 'Harbourline Meal Trust',
        contactPerson: 'Pooja Sawant', contactDetails: '+91 98208 66104 (demo)',
        pickupNote: 'Sample volunteer car arriving in 20 minutes.',
        pickupPartnerName: 'Sameer — Sample Helper (demo)',
        pickupPartnerPhone: '+91 98219 77031 (demo)',
        scheduledPickupAt: iso(20 * MIN),
        claimedAt: iso(-29 * MIN), pickupOtp: '618204', otpVerified: false,
      },
      createdAt: iso(-140 * MIN), image: '/images/soup_rolls.jpg', isDemo: true,
    },
    {
      id: 'mb-demo-107', code: 'MB-107', city: 'mumbai', donorId: 'u-mum-donor-1',
      title: 'Khichdi & Roasted Veg Meal Boxes',
      description: 'Surplus vegetarian rice-and-dal buffet trays from a daytime seminar. Demo collection confirmed with Seafront Night Shelter.',
      servings: 46, weightKg: 19.4, quantityLabel: '4 covered catering trays (~19.4 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-6 * HOUR), pickupWindowStart: iso(-4 * HOUR),
      deadline: iso(2 * HOUR), pickupArea: 'Andheri West — Veera Desai',
      pickupAddress: 'Seminar Wing B, Veera Desai Road, Andheri West, Mumbai',
      location: { lat: 19.1268, lng: 72.8367 },
      donorName: 'Veera Seminar Committee', donorType: 'College event',
      donorContact: 'Sneha Gokhale · +91 98202 33018 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'completed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Veera Seminar Committee', note: '4 covered catering trays ready.', timestamp: iso(-235 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: 'Matched with Seafront Night Shelter.', timestamp: iso(-225 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Seafront Night Shelter', note: 'Claimed for dinner service (demo).', timestamp: iso(-172 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Rohan Kulkarni', note: 'Shelter van assigned (demo).', timestamp: iso(-155 * MIN) },
        { step: 'picked_up', label: 'Food picked up', actor: 'Rohan Kulkarni', note: 'Demo pickup code 315842 confirmed.', timestamp: iso(-108 * MIN) },
        { step: 'delivered', label: 'Food delivered', actor: 'Seafront Night Shelter', note: 'Delivered warm (demo).', timestamp: iso(-74 * MIN) },
        { step: 'completed', label: 'Donation completed', actor: 'Seafront Night Shelter', note: '46 meals logged & rated (demo).', timestamp: iso(-62 * MIN) },
      ],
      claim: {
        ngoId: 'u-mum-ngo-2', organizationName: 'Seafront Night Shelter',
        contactPerson: 'Rohan Kulkarni', contactDetails: '+91 98332 14098 (demo)',
        pickupNote: 'Completed for tonight’s dinner distribution (demo).',
        pickupPartnerName: 'Prakash — Sample Van (demo)',
        claimedAt: iso(-172 * MIN), pickupOtp: '315842', otpVerified: true, verifiedAt: iso(-108 * MIN),
      },
      createdAt: iso(-235 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'mb-demo-108', code: 'MB-108', city: 'mumbai', donorId: 'u-mum-donor-2',
      title: 'Breakfast Khari & Banana Loaf',
      description: 'Leftover cafe tea snacks from early morning. Pickup deadline has ended — automatically blocked from claiming.',
      servings: 24, weightKg: 7.4, quantityLabel: '2 trays (~7.4 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'ambient_cool', preparedAt: iso(-10 * HOUR), pickupWindowStart: iso(-9 * HOUR),
      deadline: iso(-50 * MIN), pickupArea: 'Colaba — Causeway',
      pickupAddress: 'Causeway Corner Cafe, Counter 2, Colaba, Mumbai',
      location: { lat: 18.922, lng: 72.8333 },
      donorName: 'Causeway Corner Cafe', donorType: 'Campus cafe',
      donorContact: 'Farah Irani · +91 98214 55008 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Causeway Corner Cafe', note: 'Pickup window has passed.', timestamp: iso(-9 * HOUR) },
      ],
      createdAt: iso(-9 * HOUR), image: '/images/bakery.jpg', isDemo: true,
    },
  ];
}

export function createSampleDonations(city: CityId = DEFAULT_CITY, now = Date.now()): Donation[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  if (city === 'delhi') return createDelhiDonations(iso);
  if (city === 'mumbai') return createMumbaiDonations(iso);
  return createBengaluruDonations(iso);
}

export function createSampleActivity(donations: Donation[]): ActivityEvent[] {
  const events: ActivityEvent[] = [];
  for (const d of donations) {
    events.push({
      id: `act-post-${d.id}`, type: 'posted', donationId: d.id,
      title: d.title, actor: d.donorName, servings: d.servings, timestamp: d.createdAt,
    });
    if (d.claim) {
      events.push({
        id: `act-claim-${d.id}`, type: 'claimed', donationId: d.id,
        title: d.title, actor: d.claim.organizationName, servings: d.servings, timestamp: d.claim.claimedAt,
      });
      if (d.claim.otpVerified && d.claim.verifiedAt) {
        events.push({
          id: `act-ver-${d.id}`, type: 'verified', donationId: d.id,
          title: d.title, actor: d.claim.organizationName, servings: d.servings, timestamp: d.claim.verifiedAt,
        });
      }
    }
  }
  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function createSampleNotifications(city: CityId = DEFAULT_CITY, now = Date.now()): NotificationItem[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  if (city === 'delhi') {
    return [
      {
        id: 'n-dl-104', audience: 'ngo', category: 'urgent', level: 'danger',
        title: 'PICKUP SOON: Closes in < 90m (DL-104)',
        message: 'Sample alert: Tandoori Chicken Kathi Roll Boxes in Lajpat Nagar prioritized for NGOs accepting non-veg items.',
        donationId: 'dl-demo-104', timestamp: iso(-15 * MIN), read: false,
      },
      {
        id: 'n-dl-103', audience: 'ngo', category: 'urgent', level: 'warning',
        title: 'Vegan bowls closing soon (DL-103)',
        message: 'Sample alert: 40 bowls at Hauz Khas Institutional Area close in under 2 hours.',
        donationId: 'dl-demo-103', timestamp: iso(-22 * MIN), read: false,
      },
      {
        id: 'n-dl-106', audience: 'all', category: 'claims', level: 'warning',
        title: 'Demo handoff code ready (DL-106)',
        message: 'Sample alert (no real SMS sent): DL-106 claimed by Yamuna Table NGO. Demo pickup code: 593 412.',
        donationId: 'dl-demo-106', timestamp: iso(-24 * MIN), read: false,
      },
      {
        id: 'n-dl-trust', audience: 'admin', category: 'trust', level: 'warning',
        title: 'Sample verification review pending',
        message: 'Kamla Youth Meals (NGO) and Lajpat Terrace Bistro (Restaurant) are marked pending review.',
        timestamp: iso(-48 * MIN), read: false,
      },
      {
        id: 'n-dl-107', audience: 'all', category: 'lifecycle', level: 'success',
        title: 'Sample handoff completed (DL-107)',
        message: '48 meals marked delivered to Aravalli Hope Shelter in Hauz Khas (demo).',
        donationId: 'dl-demo-107', timestamp: iso(-60 * MIN), read: true,
      },
    ];
  }
  if (city === 'mumbai') {
    return [
      {
        id: 'n-mb-104', audience: 'ngo', category: 'urgent', level: 'danger',
        title: 'PICKUP SOON: Closes in < 90m (MB-104)',
        message: 'Sample alert: Chicken Malai Wrap Platters in Lower Parel prioritized for NGOs accepting non-veg items.',
        donationId: 'mb-demo-104', timestamp: iso(-14 * MIN), read: false,
      },
      {
        id: 'n-mb-103', audience: 'ngo', category: 'urgent', level: 'warning',
        title: 'Vegan bowls closing soon (MB-103)',
        message: 'Sample alert: 42 bowls in Bandra West — Pali Hill close in under 2 hours.',
        donationId: 'mb-demo-103', timestamp: iso(-21 * MIN), read: false,
      },
      {
        id: 'n-mb-106', audience: 'all', category: 'claims', level: 'warning',
        title: 'Demo handoff code ready (MB-106)',
        message: 'Sample alert (no real SMS sent): MB-106 claimed by Harbourline Meal Trust. Demo pickup code: 618 204.',
        donationId: 'mb-demo-106', timestamp: iso(-23 * MIN), read: false,
      },
      {
        id: 'n-mb-trust', audience: 'admin', category: 'trust', level: 'warning',
        title: 'Sample verification review pending',
        message: 'Matunga Student Pantry (NGO) and Parel Spice Bistro (Restaurant) are marked pending review.',
        timestamp: iso(-46 * MIN), read: false,
      },
      {
        id: 'n-mb-107', audience: 'all', category: 'lifecycle', level: 'success',
        title: 'Sample handoff completed (MB-107)',
        message: '46 meals marked delivered to Seafront Night Shelter in Bandra West (demo).',
        donationId: 'mb-demo-107', timestamp: iso(-62 * MIN), read: true,
      },
    ];
  }
  return [
    {
      id: 'n-104', audience: 'ngo', category: 'urgent', level: 'danger',
      title: 'PICKUP SOON: Closes in < 90m (FB-104)',
      message: 'Sample alert: Grilled Chicken Wrap Platters on MG Road prioritized for NGOs accepting non-veg items.',
      donationId: 'fb-demo-104', timestamp: iso(-15 * MIN), read: false,
    },
    {
      id: 'n-103', audience: 'ngo', category: 'urgent', level: 'warning',
      title: 'Vegan bowls closing soon (FB-103)',
      message: 'Sample alert: 45 bowls at Faculty Commons close in under 2 hours.',
      donationId: 'fb-demo-103', timestamp: iso(-22 * MIN), read: false,
    },
    {
      id: 'n-106', audience: 'all', category: 'claims', level: 'warning',
      title: 'Demo handoff code ready (FB-106)',
      message: 'Sample alert (no real SMS sent): FB-106 claimed by Community Plate NGO. Demo pickup code: 482 910.',
      donationId: 'fb-demo-106', timestamp: iso(-24 * MIN), read: false,
    },
    {
      id: 'n-trust', audience: 'admin', category: 'trust', level: 'warning',
      title: 'Sample verification review pending',
      message: 'Asha Meals Trust (NGO) and Oakwood Bistro (Restaurant) are marked pending review.',
      timestamp: iso(-48 * MIN), read: false,
    },
    {
      id: 'n-107', audience: 'all', category: 'lifecycle', level: 'success',
      title: 'Sample handoff completed (FB-107)',
      message: '50 meals marked delivered to Harbor Hope Shelter in Jayanagar (demo).',
      donationId: 'fb-demo-107', timestamp: iso(-64 * MIN), read: true,
    },
    {
      id: 'n-sys', audience: 'all', category: 'system', level: 'info',
      title: 'Bengaluru demo ready',
      message: 'Switch between Bengaluru, Delhi, and Mumbai in the header to explore sample data for each city.',
      timestamp: iso(-6 * MIN), read: true,
    },
  ];
}

export function createSampleRatings(city: CityId = DEFAULT_CITY, now = Date.now()): RatingItem[] {
  if (city === 'delhi') {
    return [
      {
        id: 'r-dl-107', donationId: 'dl-demo-107', donationCode: 'DL-107',
        fromName: 'Aravalli Hope Shelter', fromRole: 'ngo',
        toOrgId: 'u-del-donor-1', toOrgName: 'Pusa Seminar Committee',
        score: 5, comment: 'Sample review: cleanly sealed boxes and quick pickup at Pusa Road.',
        createdAt: new Date(now - 56 * MIN).toISOString(),
      },
    ];
  }
  if (city === 'mumbai') {
    return [
      {
        id: 'r-mb-107', donationId: 'mb-demo-107', donationCode: 'MB-107',
        fromName: 'Seafront Night Shelter', fromRole: 'ngo',
        toOrgId: 'u-mum-donor-1', toOrgName: 'Veera Seminar Committee',
        score: 5, comment: 'Sample review: covered catering trays clearly labeled right at the seminar gate.',
        createdAt: new Date(now - 58 * MIN).toISOString(),
      },
    ];
  }
  return [
    {
      id: 'r-107', donationId: 'fb-demo-107', donationCode: 'FB-107',
      fromName: 'Harbor Hope Shelter', fromRole: 'ngo',
      toOrgId: 'u-donor-1', toOrgName: 'Campus Seminar Committee',
      score: 5, comment: 'Sample review: cleanly covered bulk trays, labeled prep time, and respectful gate handoff.',
      createdAt: new Date(now - 58 * MIN).toISOString(),
    },
  ];
}

export function createSampleComplaints(city: CityId = DEFAULT_CITY, now = Date.now()): ComplaintItem[] {
  if (city === 'delhi') {
    return [
      {
        id: 'cmp-dl-1', donationId: 'dl-demo-104', donationCode: 'DL-104',
        reporterName: 'Mayur Soup Circle', reporterRole: 'ngo',
        targetOrgName: 'Lajpat Terrace Bistro', reason: 'Pickup gate delay',
        details: 'Demo sample report: helper waited 10 minutes at main entrance instead of rear counter.',
        status: 'open', adminNote: 'Pending admin review during demo.',
        createdAt: new Date(now - 3 * HOUR).toISOString(),
      },
    ];
  }
  if (city === 'mumbai') {
    return [
      {
        id: 'cmp-mb-1', donationId: 'mb-demo-104', donationCode: 'MB-104',
        reporterName: 'Pant Nagar Soup Circle', reporterRole: 'ngo',
        targetOrgName: 'Parel Spice Bistro', reason: 'Pickup gate delay',
        details: 'Demo sample report: helper directed from Gate 1 to Gate 4 during evening shift.',
        status: 'open', adminNote: 'Pending admin review during demo.',
        createdAt: new Date(now - 3 * HOUR).toISOString(),
      },
    ];
  }
  return [
    {
      id: 'cmp-1', donationId: 'fb-demo-104', donationCode: 'FB-104',
      reporterName: 'CityCare Soup Circle', reporterRole: 'ngo',
      targetOrgName: 'Oakwood Bistro', reason: 'Pickup gate delay',
      details: 'Demo sample report: volunteer waited 10 minutes at main reception instead of service counter.',
      status: 'open', adminNote: 'Pending admin review during demo.',
      createdAt: new Date(now - 3 * HOUR).toISOString(),
    },
  ];
}

export const CATEGORY_IMAGE_MAP: Record<FoodCategory, string> = {
  vegetarian: '/images/vegetarian.jpg',
  vegan: '/images/vegan.jpg',
  meat: '/images/meat.jpg',
  bakery: '/images/bakery.jpg',
};
