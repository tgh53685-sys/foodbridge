import type {
  ActivityEvent,
  Donation,
  FoodCategory,
  NotificationItem,
} from '../types';

const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;

export function generatePickupOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function createSampleDonations(now = Date.now()): Donation[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();

  return [
    {
      id: 'fb-demo-101',
      code: 'FB-101',
      title: 'Campus Tech Fest Veg Biryani Trays',
      description:
        'Freshly prepared aromatic vegetable biryani with cucumber raita and roasted spiced carrots from our afternoon student symposium. Stored in sealed food-grade catering trays.',
      servings: 60,
      quantityLabel: '3 large insulated trays (~18 kg)',
      category: 'vegetarian',
      preparedAt: iso(-90 * MIN),
      pickupArea: 'North Campus — Student Union',
      pickupAddress: 'Student Union Hall, East Service Gate, Bay 2, North Campus',
      deadline: iso(3.5 * HOUR),
      donorName: 'TechFest Hospitality Team',
      donorType: 'College event',
      donorContact: 'Aarav Mehta · +91 98200 11204 (demo)',
      safetyConfirmed: true,
      status: 'available',
      createdAt: iso(-45 * MIN),
      image: '/images/vegetarian.jpg',
      isDemo: true,
    },
    {
      id: 'fb-demo-102',
      code: 'FB-102',
      title: 'Warm Sourdough Loaves & Croissants',
      description:
        'End-of-day artisan bakery surplus packed cleanly in parchment-lined kraft boxes: 12 crusty sourdough loaves, 20 butter croissants, and 12 oat-banana muffins.',
      servings: 38,
      quantityLabel: '4 kraft donation boxes',
      category: 'bakery',
      preparedAt: iso(-3 * HOUR),
      pickupArea: 'Market Street — Riverside',
      pickupAddress: 'Green Oven Bakery, 14 Market Street (Rear pickup door)',
      deadline: iso(5 * HOUR),
      donorName: 'Green Oven Bakery',
      donorType: 'Local bakery',
      donorContact: 'Neha Kulkarni · hello@greenoven-demo.example (demo)',
      safetyConfirmed: true,
      status: 'available',
      createdAt: iso(-70 * MIN),
      image: '/images/bakery.jpg',
      isDemo: true,
    },
    {
      id: 'fb-demo-103',
      code: 'FB-103',
      title: 'Chickpea Curry & Greens Meal Bowls',
      description:
        'Plant-based protein bowls with spiced chickpeas, steamed broccoli, cherry tomatoes, and lemon-herb dressing. Individually packed in compostable containers.',
      servings: 45,
      quantityLabel: '45 sealed single-meal bowls',
      category: 'vegan',
      preparedAt: iso(-75 * MIN),
      pickupArea: 'Faculty Commons — Block C',
      pickupAddress: 'Block C Dining Terrace, Loading Desk, Ground Floor',
      deadline: iso(2.5 * HOUR),
      donorName: 'Leaf & Ladle Canteen',
      donorType: 'College canteen',
      donorContact: 'Rohan Iyer · +91 98450 33019 (demo)',
      safetyConfirmed: true,
      status: 'available',
      createdAt: iso(-35 * MIN),
      image: '/images/vegan.jpg',
      isDemo: true,
    },
    {
      id: 'fb-demo-104',
      code: 'FB-104',
      title: 'Grilled Chicken Wrap Platters',
      description:
        'Unused conference lunch platters containing whole-wheat grilled chicken wraps, roasted herb potato wedges, and sealed mustard dips. Kept chilled since lunch service.',
      servings: 28,
      quantityLabel: '28 half-cut wraps + 2 side boxes',
      category: 'meat',
      preparedAt: iso(-2 * HOUR),
      pickupArea: 'Oakwood District — MG Road',
      pickupAddress: 'Oakwood Bistro, 42 MG Road, Reception Pickup Counter',
      deadline: iso(1.8 * HOUR),
      donorName: 'Oakwood Bistro',
      donorType: 'Restaurant',
      donorContact: 'Priya Nair · +91 99001 54820 (demo)',
      safetyConfirmed: true,
      status: 'available',
      createdAt: iso(-55 * MIN),
      image: '/images/meat.jpg',
      isDemo: true,
    },
    {
      id: 'fb-demo-105',
      code: 'FB-105',
      title: 'Fresh Fruit Cups & Oat Muffins',
      description:
        'Crisp cut apples, orange halves, green grapes, sealed mixed-fruit cups, and lightly sweetened oat muffins left over from the morning workshop welcome table.',
      servings: 40,
      quantityLabel: '2 ventilated produce crates',
      category: 'vegan',
      preparedAt: iso(-2.5 * HOUR),
      pickupArea: 'Botanical Pavilion — South Wing',
      pickupAddress: 'Botanical Pavilion Cafe, South Wing Courtyard Desk',
      deadline: iso(6 * HOUR),
      donorName: 'Civic Design Workshop',
      donorType: 'Event organizer',
      donorContact: 'Kabir Sharma · events@civicworkshop-demo.example (demo)',
      safetyConfirmed: true,
      status: 'available',
      createdAt: iso(-100 * MIN),
      image: '/images/fruit_box.jpg',
      isDemo: true,
    },
    {
      id: 'fb-demo-106',
      code: 'FB-106',
      title: 'Pumpkin Soup & Soft Dinner Rolls',
      description:
        'Warm spiced roasted pumpkin vegetable soup in insulated deep containers paired with freshly baked dinner rolls from tonight’s faculty reception.',
      servings: 32,
      quantityLabel: '2 insulated urns + 32 dinner rolls',
      category: 'vegetarian',
      preparedAt: iso(-4 * HOUR),
      pickupArea: 'Central Hostel — Mess Annex',
      pickupAddress: 'Central Hostel Mess Annex, Warden Office Entry',
      deadline: iso(4 * HOUR),
      donorName: 'Central Hostel Kitchen',
      donorType: 'College canteen',
      donorContact: 'Suresh Pillai · +91 97400 88211 (demo)',
      safetyConfirmed: true,
      status: 'claimed',
      claim: {
        organizationName: 'Community Plate NGO',
        contactPerson: 'Maya Deshmukh',
        contactDetails: '+91 98111 40922 (demo)',
        pickupNote: 'Volunteer van arriving in 25 minutes with insulated carriers.',
        claimedAt: iso(-30 * MIN),
        pickupOtp: '482910',
        otpVerified: false,
      },
      createdAt: iso(-150 * MIN),
      image: '/images/soup_rolls.jpg',
      isDemo: true,
    },
    {
      id: 'fb-demo-107',
      code: 'FB-107',
      title: 'Spiced Rice & Roasted Veg Boxes',
      description:
        'Fifty freshly packed vegetarian meal boxes prepared for an evening seminar that ended with lower attendance than expected. Well sealed and ready for evening distribution.',
      servings: 50,
      quantityLabel: '50 boxed meals (~14 kg)',
      category: 'vegetarian',
      preparedAt: iso(-5 * HOUR),
      pickupArea: 'Innovation Auditorium — West Gate',
      pickupAddress: 'Innovation Auditorium, West Logistics Gate, Room 102',
      deadline: iso(2 * HOUR),
      donorName: 'Campus Seminar Committee',
      donorType: 'College event',
      donorContact: 'Diya Banerjee · +91 96200 77341 (demo)',
      safetyConfirmed: true,
      status: 'claimed',
      claim: {
        organizationName: 'Harbor Hope Shelter',
        contactPerson: 'Vikram Rao',
        contactDetails: 'coord@harborhope-demo.example (demo)',
        pickupNote: 'Picked up for tonight’s family dinner service.',
        claimedAt: iso(-95 * MIN),
        pickupOtp: '739154',
        otpVerified: true,
        verifiedAt: iso(-64 * MIN),
      },
      createdAt: iso(-210 * MIN),
      image: '/images/vegetarian.jpg',
      isDemo: true,
    },
    {
      id: 'fb-demo-108',
      code: 'FB-108',
      title: 'Morning Bakery Buns & Tea Cakes',
      description:
        'Leftover breakfast buns and sliced cardamom tea cakes from an earlier library coffee hour. Collection window has passed — shown here to demonstrate expired status handling.',
      servings: 22,
      quantityLabel: '2 small pastry trays',
      category: 'bakery',
      preparedAt: iso(-10 * HOUR),
      pickupArea: 'Main Library — Atrium Cafe',
      pickupAddress: 'Main Library Atrium Cafe, Counter 3',
      deadline: iso(-90 * MIN),
      donorName: 'Library Atrium Cafe',
      donorType: 'Campus cafe',
      donorContact: 'Ananya Verma · +91 95350 61209 (demo)',
      safetyConfirmed: true,
      status: 'available',
      createdAt: iso(-9 * HOUR),
      image: '/images/bakery.jpg',
      isDemo: true,
    },
  ];
}

export function createSampleActivity(donations: Donation[]): ActivityEvent[] {
  const events: ActivityEvent[] = [];

  for (const d of donations) {
    events.push({
      id: `act-post-${d.id}`,
      type: 'posted',
      donationId: d.id,
      title: d.title,
      actor: d.donorName,
      servings: d.servings,
      timestamp: d.createdAt,
    });
    if (d.status === 'claimed' && d.claim) {
      events.push({
        id: `act-claim-${d.id}`,
        type: 'claimed',
        donationId: d.id,
        title: d.title,
        actor: d.claim.organizationName,
        servings: d.servings,
        timestamp: d.claim.claimedAt,
      });
      if (d.claim.otpVerified && d.claim.verifiedAt) {
        events.push({
          id: `act-verify-${d.id}`,
          type: 'verified',
          donationId: d.id,
          title: d.title,
          actor: d.claim.organizationName,
          servings: d.servings,
          timestamp: d.claim.verifiedAt,
        });
      }
    }
  }

  return events.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export function createSampleNotifications(
  donations: Donation[],
  now = Date.now()
): NotificationItem[] {
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  const find = (id: string) => donations.find((d) => d.id === id);
  const d106 = find('fb-demo-106');
  const d107 = find('fb-demo-107');

  const items: NotificationItem[] = [
    {
      id: 'notif-sys-1',
      category: 'system',
      level: 'info',
      title: 'Demo ops console ready',
      message:
        'Loaded 8 sample donations. SMS, push alerts, and pickup OTP verification run locally as demo simulations.',
      timestamp: iso(-12 * MIN),
      read: true,
    },
  ];

  if (d106 && d106.claim) {
    items.push({
      id: 'notif-otp-106',
      category: 'claims',
      level: 'warning',
      title: 'Pickup OTP issued (pending)',
      message: `[SIMULATED SMS] ${d106.code} claimed by ${d106.claim.organizationName}. Awaiting 6-digit handoff OTP verification.`,
      donationId: d106.id,
      timestamp: d106.claim.claimedAt,
      read: false,
    });
  }

  const d103 = find('fb-demo-103');
  if (d103) {
    items.push({
      id: 'notif-post-103',
      category: 'posts',
      level: 'success',
      title: 'New surplus posted',
      message: `${d103.donorName} posted ${d103.code} (${d103.servings} vegan servings) at ${d103.pickupArea}.`,
      donationId: d103.id,
      timestamp: d103.createdAt,
      read: false,
    });
  }

  const d104 = find('fb-demo-104');
  if (d104) {
    items.push({
      id: 'notif-urgent-104',
      category: 'posts',
      level: 'warning',
      title: 'Urgent pickup window',
      message: `${d104.code} (${d104.title}) closes in under 2 hours. Ready for immediate claim.`,
      donationId: d104.id,
      timestamp: iso(-22 * MIN),
      read: false,
    });
  }

  if (d107 && d107.claim?.verifiedAt) {
    items.push({
      id: 'notif-verify-107',
      category: 'claims',
      level: 'success',
      title: 'Handoff OTP verified',
      message: `${d107.code} pickup confirmed by ${d107.claim.organizationName}. ${d107.servings} servings logged as rescued (demo).`,
      donationId: d107.id,
      timestamp: d107.claim.verifiedAt,
      read: true,
    });
  }

  return items.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export const CATEGORY_IMAGE_MAP: Record<FoodCategory, string> = {
  vegetarian: '/images/vegetarian.jpg',
  vegan: '/images/vegan.jpg',
  meat: '/images/meat.jpg',
  bakery: '/images/bakery.jpg',
};
