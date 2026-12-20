import type {
  ActivityEvent,
  ComplaintItem,
  Donation,
  FoodCategory,
  NotificationItem,
  RatingItem,
  UserProfile,
} from '../types';

const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;

export function generatePickupOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function createSampleUsers(now = Date.now()): UserProfile[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  return [
    {
      id: 'u-donor-1', email: 'donor@foodbridge.demo', role: 'donor',
      name: 'Aarav Mehta', orgName: 'TechFest Hospitality & Canteen', orgType: 'College event',
      phone: '+91 98200 11204 (demo)', area: 'North Campus — Student Union',
      address: 'Student Union Hall, East Service Gate, Bay 2',
      location: { lat: 12.9912, lng: 77.5946 },
      verificationStatus: 'verified', verificationNote: 'Campus reference checked (demo)',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 10, ratingAvg: 4.8, ratingCount: 12, suspended: false,
      createdAt: iso(-30 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-donor-2', email: 'bakery@foodbridge.demo', role: 'donor',
      name: 'Neha Kulkarni', orgName: 'Green Oven Bakery', orgType: 'Local bakery',
      phone: '+91 98102 33210 (demo)', area: 'Indiranagar — 12th Main',
      address: '14 Market Street, Rear pickup door',
      location: { lat: 12.9719, lng: 77.6412 },
      verificationStatus: 'verified', verificationNote: 'Registered local bakery (demo)',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 10, ratingAvg: 4.9, ratingCount: 9, suspended: false,
      createdAt: iso(-22 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-donor-3', email: 'bistro@foodbridge.demo', role: 'donor',
      name: 'Priya Nair', orgName: 'Oakwood Bistro', orgType: 'Restaurant',
      phone: '+91 99001 54820 (demo)', area: 'MG Road — Central',
      address: '42 MG Road, Reception Pickup Counter',
      location: { lat: 12.9756, lng: 77.6066 },
      verificationStatus: 'pending', verificationNote: 'Awaiting FSSAI review (demo)',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [], pickupAvailable: true,
      maxDistanceKm: 10, ratingAvg: 4.5, ratingCount: 4, suspended: false,
      createdAt: iso(-10 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-1', email: 'ngo@foodbridge.demo', role: 'ngo',
      name: 'Maya Deshmukh', orgName: 'Community Plate NGO', orgType: 'Registered NGO',
      phone: '+91 98111 40922 (demo)', area: 'Koramangala — 4th Block',
      address: '18, 4th Block Community Center, Koramangala',
      location: { lat: 12.9352, lng: 77.6245 },
      verificationStatus: 'verified', verificationNote: 'NGO Darpan ID verified (demo)',
      capacityKg: 85, requiredQuantityKg: 45,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery', 'meat'],
      pickupAvailable: true, maxDistanceKm: 12, ratingAvg: 4.9, ratingCount: 18,
      suspended: false, createdAt: iso(-40 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-2', email: 'harbor@foodbridge.demo', role: 'ngo',
      name: 'Vikram Rao', orgName: 'Harbor Hope Shelter', orgType: 'Night shelter',
      phone: '+91 98451 90821 (demo)', area: 'Jayanagar — East End',
      address: '29 East End Road, Shelter Courtyard',
      location: { lat: 12.9279, lng: 77.5937 },
      verificationStatus: 'verified', verificationNote: 'Municipal shelter verified (demo)',
      capacityKg: 55, requiredQuantityKg: 30,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 9, ratingAvg: 4.7, ratingCount: 11,
      suspended: false, createdAt: iso(-35 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-3', email: 'asha@foodbridge.demo', role: 'ngo',
      name: 'Kavya Reddy', orgName: 'Asha Meals Trust', orgType: 'Student volunteer NGO',
      phone: '+91 97390 22014 (demo)', area: 'Malleshwaram — 8th Cross',
      address: '7th Cross Youth Hall, Malleshwaram',
      location: { lat: 13.0031, lng: 77.5643 },
      verificationStatus: 'pending', verificationNote: 'Trust certificate pending admin approval',
      capacityKg: 40, requiredQuantityKg: 22,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'],
      pickupAvailable: true, maxDistanceKm: 10, ratingAvg: 4.6, ratingCount: 3,
      suspended: false, createdAt: iso(-5 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-ngo-4', email: 'citycare@foodbridge.demo', role: 'ngo',
      name: 'Farhan Siddiqui', orgName: 'CityCare Soup Circle', orgType: 'Community kitchen',
      phone: '+91 96112 71005 (demo)', area: 'HSR Layout — Sector 2',
      address: 'Sector 2 Park Annex, HSR Layout',
      location: { lat: 12.9121, lng: 77.6446 },
      verificationStatus: 'unverified', verificationNote: 'Documents not uploaded yet',
      capacityKg: 28, requiredQuantityKg: 18,
      dietaryPrefs: ['vegetarian', 'meat', 'bakery'],
      pickupAvailable: false, maxDistanceKm: 7, ratingAvg: 0, ratingCount: 0,
      suspended: false, createdAt: iso(-2 * 24 * HOUR), isDemo: true,
    },
    {
      id: 'u-admin-1', email: 'admin@foodbridge.demo', role: 'admin',
      name: 'Riya Menon', orgName: 'FoodBridge Ops Desk', orgType: 'Platform Admin',
      phone: '+91 90000 00001 (demo)', area: 'Central Command',
      address: 'FoodBridge Verification Hub',
      location: { lat: 12.9716, lng: 77.5946 },
      verificationStatus: 'verified', verificationNote: 'Internal administrator',
      capacityKg: 0, requiredQuantityKg: 0, dietaryPrefs: [],
      pickupAvailable: true, maxDistanceKm: 20, ratingAvg: 5, ratingCount: 1,
      suspended: false, createdAt: iso(-60 * 24 * HOUR), isDemo: true,
    },
  ];
}

export function createSampleDonations(now = Date.now()): Donation[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();

  return [
    {
      id: 'fb-demo-101', code: 'FB-101', donorId: 'u-donor-1',
      title: 'Campus Tech Fest Veg Biryani Trays',
      description: 'Aromatic vegetable biryani with cucumber raita and roasted spiced carrots from our student symposium. Stored in sealed food-grade catering trays.',
      servings: 60, weightKg: 24.5, quantityLabel: '3 large insulated trays (~24.5 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy', 'Cashews'],
      storageReq: 'hot_holding', preparedAt: iso(-80 * MIN), pickupWindowStart: iso(-40 * MIN),
      deadline: iso(190 * MIN), pickupArea: 'North Campus — Student Union',
      pickupAddress: 'Student Union Hall, East Service Gate, Bay 2',
      location: { lat: 12.9912, lng: 77.5946 },
      donorName: 'TechFest Hospitality & Canteen', donorType: 'College event',
      donorContact: 'Aarav Mehta · +91 98200 11204 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'TechFest Hospitality & Canteen', note: 'Posted 60 servings (~24.5 kg).', timestamp: iso(-45 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Smart Matcher', note: 'Matched & notified nearby verified NGOs.', timestamp: iso(-42 * MIN) },
      ],
      createdAt: iso(-45 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-102', code: 'FB-102', donorId: 'u-donor-2',
      title: 'Warm Sourdough Loaves & Croissants',
      description: 'End-of-day artisan bakery surplus packed cleanly in parchment-lined kraft boxes: 12 sourdough loaves, 20 croissants, and 12 oat muffins.',
      servings: 38, weightKg: 12.8, quantityLabel: '4 kraft donation boxes (~12.8 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy', 'Eggs'],
      storageReq: 'ambient_cool', preparedAt: iso(-3 * HOUR), pickupWindowStart: iso(-60 * MIN),
      deadline: iso(5 * HOUR), pickupArea: 'Indiranagar — 12th Main',
      pickupAddress: 'Green Oven Bakery, 14 Market Street (Rear pickup door)',
      location: { lat: 12.9719, lng: 77.6412 },
      donorName: 'Green Oven Bakery', donorType: 'Local bakery',
      donorContact: 'Neha Kulkarni · +91 98102 33210 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Green Oven Bakery', note: '4 kraft boxes ready for pickup.', timestamp: iso(-70 * MIN) },
      ],
      createdAt: iso(-70 * MIN), image: '/images/bakery.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-103', code: 'FB-103', donorId: 'u-donor-1',
      title: 'Chickpea Curry & Greens Meal Bowls',
      description: 'Plant-based protein bowls with spiced chickpeas, broccoli, cherry tomatoes, and lemon-herb dressing in compostable containers.',
      servings: 45, weightKg: 17.5, quantityLabel: '45 sealed meal bowls (~17.5 kg)',
      category: 'vegan', vegType: 'vegan', allergens: ['Sesame'],
      storageReq: 'refrigerated', preparedAt: iso(-65 * MIN), pickupWindowStart: iso(-25 * MIN),
      deadline: iso(115 * MIN), pickupArea: 'Faculty Commons — Block C',
      pickupAddress: 'Block C Dining Terrace, Loading Desk',
      location: { lat: 12.9562, lng: 77.6118 },
      donorName: 'Leaf & Ladle Canteen', donorType: 'College canteen',
      donorContact: 'Rohan Iyer · +91 98450 33019 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Leaf & Ladle Canteen', note: 'Individually sealed vegan bowls.', timestamp: iso(-35 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Urgent Priority Engine', note: 'Flagged urgent (< 2h window) and alerted nearest NGOs.', timestamp: iso(-32 * MIN) },
      ],
      createdAt: iso(-35 * MIN), image: '/images/vegan.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-104', code: 'FB-104', donorId: 'u-donor-3',
      title: 'Grilled Chicken Wrap Platters',
      description: 'Unused conference lunch platters containing whole-wheat grilled chicken wraps, potato wedges, and sealed mustard dips. Kept chilled.',
      servings: 28, weightKg: 10.6, quantityLabel: '28 wraps + 2 side boxes (~10.6 kg)',
      category: 'meat', vegType: 'non-veg', allergens: ['Gluten', 'Mustard'],
      storageReq: 'refrigerated', preparedAt: iso(-2 * HOUR), pickupWindowStart: iso(-30 * MIN),
      deadline: iso(88 * MIN), pickupArea: 'MG Road — Central',
      pickupAddress: 'Oakwood Bistro, 42 MG Road, Reception Pickup Counter',
      location: { lat: 12.9756, lng: 77.6066 },
      donorName: 'Oakwood Bistro', donorType: 'Restaurant',
      donorContact: 'Priya Nair · +91 99001 54820 (demo)', donorVerification: 'pending',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'ngo_notified',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Oakwood Bistro', note: 'Chilled non-veg platters awaiting quick pickup.', timestamp: iso(-55 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Urgent Priority Engine', note: 'Matched only to NGOs accepting non-veg items.', timestamp: iso(-52 * MIN) },
      ],
      createdAt: iso(-55 * MIN), image: '/images/meat.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-105', code: 'FB-105', donorId: 'u-donor-1',
      title: 'Fresh Fruit Cups & Oat Muffins',
      description: 'Crisp cut apples, orange halves, green grapes, sealed mixed-fruit cups, and lightly sweetened oat muffins from morning welcome table.',
      servings: 40, weightKg: 14.0, quantityLabel: '2 ventilated produce crates (~14 kg)',
      category: 'vegan', vegType: 'vegan', allergens: ['Gluten'],
      storageReq: 'ambient_cool', preparedAt: iso(-130 * MIN), pickupWindowStart: iso(-45 * MIN),
      deadline: iso(6 * HOUR), pickupArea: 'Jayanagar — Botanical Pavilion',
      pickupAddress: 'Botanical Pavilion Cafe, Courtyard Desk',
      location: { lat: 12.9416, lng: 77.5844 },
      donorName: 'Civic Design Workshop', donorType: 'Event organizer',
      donorContact: 'Kabir Sharma · +91 98220 44108 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Civic Design Workshop', note: 'Produce crates packed separately from muffins.', timestamp: iso(-100 * MIN) },
      ],
      createdAt: iso(-100 * MIN), image: '/images/fruit_box.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-106', code: 'FB-106', donorId: 'u-donor-1',
      title: 'Pumpkin Soup & Soft Dinner Rolls',
      description: 'Warm spiced roasted pumpkin vegetable soup in insulated containers paired with soft dinner rolls from tonight’s faculty reception.',
      servings: 32, weightKg: 13.4, quantityLabel: '2 insulated urns + 32 rolls (~13.4 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-4 * HOUR), pickupWindowStart: iso(-2 * HOUR),
      deadline: iso(4 * HOUR), pickupArea: 'Koramangala — Mess Annex',
      pickupAddress: 'Central Hostel Mess Annex, Warden Entry',
      location: { lat: 12.9438, lng: 77.6215 },
      donorName: 'Central Hostel Kitchen', donorType: 'College canteen',
      donorContact: 'Suresh Pillai · +91 97400 88211 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'pickup_assigned',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Central Hostel Kitchen', note: 'Hot holding urns prepared.', timestamp: iso(-150 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Smart Matcher', note: 'High match with Community Plate NGO (~1.0 km away).', timestamp: iso(-145 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Community Plate NGO', note: 'Claimed for evening meal distribution.', timestamp: iso(-30 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Maya Deshmukh', note: 'Runner Arjun assigned (demo). Pickup OTP issued.', timestamp: iso(-24 * MIN) },
      ],
      claim: {
        ngoId: 'u-ngo-1', organizationName: 'Community Plate NGO',
        contactPerson: 'Maya Deshmukh', contactDetails: '+91 98111 40922 (demo)',
        pickupNote: 'Volunteer van arriving in 20 minutes with insulated carriers.',
        pickupPartnerName: 'Arjun — Campus Runner (demo)',
        pickupPartnerPhone: '+91 98800 55411 (demo)',
        scheduledPickupAt: iso(20 * MIN),
        claimedAt: iso(-30 * MIN), pickupOtp: '482910', otpVerified: false,
      },
      createdAt: iso(-150 * MIN), image: '/images/soup_rolls.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-107', code: 'FB-107', donorId: 'u-donor-1',
      title: 'Spiced Rice & Roasted Veg Boxes',
      description: 'Fifty freshly packed vegetarian meal boxes prepared for an evening seminar. Verified and delivered to Harbor Hope Shelter.',
      servings: 50, weightKg: 21.0, quantityLabel: '50 boxed meals (~21 kg)',
      category: 'vegetarian', vegType: 'veg', allergens: ['Dairy'],
      storageReq: 'hot_holding', preparedAt: iso(-6 * HOUR), pickupWindowStart: iso(-4 * HOUR),
      deadline: iso(2 * HOUR), pickupArea: 'Jayanagar — Innovation Auditorium',
      pickupAddress: 'Innovation Auditorium, West Logistics Gate',
      location: { lat: 12.9312, lng: 77.5902 },
      donorName: 'Campus Seminar Committee', donorType: 'College event',
      donorContact: 'Diya Banerjee · +91 96200 77341 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'claimed', lifecycleStatus: 'completed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Campus Seminar Committee', note: '50 boxed meals sealed.', timestamp: iso(-240 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Smart Matcher', note: 'Matched with Harbor Hope Shelter.', timestamp: iso(-230 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Harbor Hope Shelter', note: 'Accepted for family dinner.', timestamp: iso(-175 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Vikram Rao', note: 'Shelter van dispatched.', timestamp: iso(-160 * MIN) },
        { step: 'picked_up', label: 'Food picked up', actor: 'Vikram Rao', note: 'OTP 739154 verified on handoff.', timestamp: iso(-110 * MIN) },
        { step: 'delivered', label: 'Food delivered', actor: 'Harbor Hope Shelter', note: 'Arrived warm and intact.', timestamp: iso(-72 * MIN) },
        { step: 'completed', label: 'Donation completed', actor: 'Harbor Hope Shelter', note: '50 meals logged & rated.', timestamp: iso(-64 * MIN) },
      ],
      claim: {
        ngoId: 'u-ngo-2', organizationName: 'Harbor Hope Shelter',
        contactPerson: 'Vikram Rao', contactDetails: '+91 98451 90821 (demo)',
        pickupNote: 'Completed for tonight’s family dinner service.',
        pickupPartnerName: 'Ramesh — Shelter Van (demo)',
        claimedAt: iso(-175 * MIN), pickupOtp: '739154', otpVerified: true, verifiedAt: iso(-110 * MIN),
      },
      createdAt: iso(-240 * MIN), image: '/images/vegetarian.jpg', isDemo: true,
    },
    {
      id: 'fb-demo-108', code: 'FB-108', donorId: 'u-donor-2',
      title: 'Morning Bakery Buns & Tea Cakes',
      description: 'Leftover breakfast buns and sliced tea cakes. Distribution deadline has ended — automatically blocked from claiming.',
      servings: 22, weightKg: 7.2, quantityLabel: '2 pastry trays (~7.2 kg)',
      category: 'bakery', vegType: 'veg', allergens: ['Gluten', 'Dairy'],
      storageReq: 'ambient_cool', preparedAt: iso(-10 * HOUR), pickupWindowStart: iso(-9 * HOUR),
      deadline: iso(-60 * MIN), pickupArea: 'Main Library — Atrium Cafe',
      pickupAddress: 'Main Library Atrium Cafe, Counter 3',
      location: { lat: 12.9821, lng: 77.5712 },
      donorName: 'Library Atrium Cafe', donorType: 'Campus cafe',
      donorContact: 'Ananya Verma · +91 95350 61209 (demo)', donorVerification: 'verified',
      safetyConfirmed: true, status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [
        { step: 'listed', label: 'Food listed', actor: 'Library Atrium Cafe', note: 'Safe pickup window has passed.', timestamp: iso(-9 * HOUR) },
      ],
      createdAt: iso(-9 * HOUR), image: '/images/bakery.jpg', isDemo: true,
    },
  ];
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

export function createSampleNotifications(now = Date.now()): NotificationItem[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  return [
    {
      id: 'n-104', audience: 'ngo', category: 'urgent', level: 'danger',
      title: 'URGENT: Pickup closes in < 90m',
      message: 'FB-104 (Grilled Chicken Wrap Platters, 10.6 kg) prioritized for nearby NGOs accepting non-veg items.',
      donationId: 'fb-demo-104', timestamp: iso(-15 * MIN), read: false,
    },
    {
      id: 'n-103', audience: 'ngo', category: 'urgent', level: 'warning',
      title: 'Urgent vegan bowls nearby',
      message: 'FB-103 (45 bowls, 17.5 kg) closes in under 2 hours at Faculty Commons.',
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
      title: 'Sample handoff completed',
      message: 'FB-107 (50 meals, 21 kg est.) marked delivered to Harbor Hope Shelter.',
      donationId: 'fb-demo-107', timestamp: iso(-64 * MIN), read: true,
    },
    {
      id: 'n-sys', audience: 'all', category: 'system', level: 'info',
      title: 'FoodBridge demo ready',
      message: 'Try posting surplus food, checking why nearby NGOs fit, finding a shorter pickup order, and confirming a demo handoff code.',
      timestamp: iso(-6 * MIN), read: true,
    },
  ];
}

export function createSampleRatings(now = Date.now()): RatingItem[] {
  return [
    {
      id: 'r-107', donationId: 'fb-demo-107', donationCode: 'FB-107',
      fromName: 'Harbor Hope Shelter', fromRole: 'ngo',
      toOrgId: 'u-donor-1', toOrgName: 'Campus Seminar Committee',
      score: 5, comment: 'Cleanly sealed meal boxes, labeled prep time, and fast gate handoff.',
      createdAt: new Date(now - 58 * MIN).toISOString(),
    },
  ];
}

export function createSampleComplaints(now = Date.now()): ComplaintItem[] {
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
