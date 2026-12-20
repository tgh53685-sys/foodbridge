import type {
  Donation,
  GeoPoint,
  LifecycleStatus,
  NgMatchResult,
  RoutePlan,
  UserProfile,
} from '../types';

export const LIFECYCLE_STEPS: Array<{ key: LifecycleStatus; label: string; short: string }> = [
  { key: 'listed', label: 'Food listed', short: 'Listed' },
  { key: 'ngo_notified', label: 'NGO notified', short: 'Notified' },
  { key: 'accepted', label: 'Donation accepted', short: 'Accepted' },
  { key: 'pickup_assigned', label: 'Pickup assigned', short: 'Assigned' },
  { key: 'picked_up', label: 'Food picked up', short: 'Picked up' },
  { key: 'delivered', label: 'Food delivered', short: 'Delivered' },
  { key: 'completed', label: 'Donation completed', short: 'Completed' },
];

export const ALLERGEN_OPTIONS = [
  'Dairy',
  'Gluten',
  'Nuts',
  'Peanuts',
  'Soy',
  'Eggs',
  'Sesame',
  'Mustard',
  'Shellfish',
];

export const STORAGE_META = {
  hot_holding: { label: 'Hot holding (> 60 °C)', short: 'Hot >60 °C' },
  refrigerated: { label: 'Refrigerated (≤ 5 °C)', short: 'Chilled ≤5 °C' },
  ambient_cool: { label: 'Cool & dry ambient', short: 'Cool / Dry' },
  frozen: { label: 'Frozen (≤ -18 °C)', short: 'Frozen' },
} as const;

export const CAMPUS_AREAS: Array<{ label: string; location: GeoPoint }> = [
  { label: 'North Campus — Student Union', location: { lat: 12.9912, lng: 77.5946 } },
  { label: 'Indiranagar — 12th Main', location: { lat: 12.9719, lng: 77.6412 } },
  { label: 'MG Road — Central', location: { lat: 12.9756, lng: 77.6066 } },
  { label: 'Faculty Commons — Block C', location: { lat: 12.9562, lng: 77.6118 } },
  { label: 'Koramangala — 4th Block', location: { lat: 12.9352, lng: 77.6245 } },
  { label: 'Jayanagar — East End', location: { lat: 12.9279, lng: 77.5937 } },
  { label: 'Malleshwaram — 8th Cross', location: { lat: 13.0031, lng: 77.5643 } },
  { label: 'HSR Layout — Sector 2', location: { lat: 12.9121, lng: 77.6446 } },
];

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 100) / 100;
}

export function estimateDriveMinutes(distanceKm: number): number {
  return Math.max(4, Math.round((distanceKm / 24) * 60));
}

export function remainingMinutes(deadlineIso: string, now = Date.now()): number {
  return Math.round((new Date(deadlineIso).getTime() - now) / 60000);
}

export function isPastDeadline(donation: Donation, now = Date.now()): boolean {
  if (
    donation.lifecycleStatus === 'completed' ||
    donation.lifecycleStatus === 'delivered'
  ) {
    return false;
  }
  const ms = new Date(donation.deadline).getTime();
  return Number.isFinite(ms) && ms < now;
}

export function isUrgentPriority(donation: Donation, now = Date.now()): boolean {
  if (donation.status !== 'available') return false;
  const mins = remainingMinutes(donation.deadline, now);
  return mins > 0 && mins <= 150;
}

export function matchNgosForDonation(
  donation: Donation,
  users: UserProfile[],
  now = Date.now()
): NgMatchResult[] {
  const ngos = users.filter((u) => u.role === 'ngo' && !u.suspended);
  const minsLeft = remainingMinutes(donation.deadline, now);
  const urgent = minsLeft > 0 && minsLeft <= 150;
  const weightKg = Number(donation.weightKg) || Math.round(donation.servings * 0.42);

  return ngos
    .map((ngo) => {
      const distanceKm = haversineKm(donation.location, ngo.location);
      const estimatedDriveMins = estimateDriveMinutes(distanceKm);
      const reasons: string[] = [];
      const warnings: string[] = [];

      const maxDist = Math.max(ngo.maxDistanceKm || 10, 3);
      let distanceScore = 0;
      if (distanceKm <= 2) {
        distanceScore = 30;
        reasons.push(`Close proximity (${distanceKm.toFixed(1)} km, ~${estimatedDriveMins} min)`);
      } else if (distanceKm <= maxDist) {
        distanceScore = Math.round(30 - ((distanceKm - 2) / (maxDist - 2)) * 18);
        reasons.push(`Within ${maxDist} km radius (${distanceKm.toFixed(1)} km)`);
      } else {
        distanceScore = Math.max(2, Math.round(12 - (distanceKm - maxDist) * 1.5));
        warnings.push(`Outside preferred ${maxDist} km radius (${distanceKm.toFixed(1)} km)`);
      }

      const cap = Math.max(ngo.capacityKg || 0, 1);
      let capacityScore = 0;
      if (cap >= weightKg) {
        capacityScore = weightKg / cap >= 0.35 ? 22 : 18;
        reasons.push(`Capacity covers ${weightKg} kg (${cap} kg available)`);
      } else {
        capacityScore = Math.max(4, Math.round((cap / weightKg) * 16));
        warnings.push(`Exceeds listed capacity (${weightKg} kg vs ${cap} kg)`);
      }

      const prefs = ngo.dietaryPrefs || [];
      const vegConflict = donation.vegType === 'non-veg' && !prefs.includes('meat');
      const acceptsCat = prefs.length === 0 || prefs.includes(donation.category);
      let dietaryScore = 0;
      if (vegConflict) {
        dietaryScore = 0;
        warnings.push('Does not accept non-veg donations');
      } else if (acceptsCat) {
        dietaryScore = 22;
        reasons.push(`Dietary match (${donation.category})`);
      } else {
        dietaryScore = 8;
        warnings.push(`Prefers ${prefs.join(', ') || 'other types'}`);
      }

      const availabilityScore = ngo.pickupAvailable ? 14 : 3;
      if (ngo.pickupAvailable) {
        reasons.push('Pickup volunteer available');
      } else {
        warnings.push('Pickup currently marked unavailable');
      }

      let urgencyScore = 6;
      if (urgent) {
        if (ngo.pickupAvailable && estimatedDriveMins + 10 <= Math.max(minsLeft, 15)) {
          urgencyScore = 12;
          reasons.push(`Fast response fits urgent ${minsLeft}m window`);
        } else {
          urgencyScore = 3;
          warnings.push(`Tight ${minsLeft}m window vs ~${estimatedDriveMins}m drive`);
        }
      } else if (ngo.verificationStatus === 'verified') {
        urgencyScore = 10;
      }

      if (ngo.verificationStatus === 'verified') {
        reasons.push('Verified NGO');
      } else if (ngo.verificationStatus === 'pending') {
        warnings.push('Verification pending');
      } else {
        warnings.push('Unverified organization');
      }

      const raw = distanceScore + capacityScore + dietaryScore + availabilityScore + urgencyScore;
      const eligible = !vegConflict && minsLeft > 0;
      const score = eligible ? Math.min(100, raw) : Math.min(35, raw);

      return {
        ngo,
        score,
        distanceKm,
        estimatedDriveMins,
        eligible,
        reasons,
        warnings,
        breakdown: {
          distance: distanceScore,
          capacity: capacityScore,
          dietary: dietaryScore,
          availability: availabilityScore,
          urgency: urgencyScore,
        },
      };
    })
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      if (b.score !== a.score) return b.score - a.score;
      return a.distanceKm - b.distanceKm;
    });
}

function pathDist(points: GeoPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineKm(points[i - 1], points[i]);
  }
  return Math.round(total * 100) / 100;
}

export function optimizePickupRoute(
  ngo: UserProfile,
  selectedDonations: Donation[],
  now = Date.now()
): RoutePlan {
  if (selectedDonations.length === 0) {
    return {
      ngo,
      stops: [],
      totalDistanceKm: 0,
      unoptimizedDistanceKm: 0,
      savedDistanceKm: 0,
      totalEtaMinutes: 0,
      savedMinutes: 0,
      orderedPoints: [
        { label: `${ngo.orgName} (Hub)`, kind: 'start', lat: ngo.location.lat, lng: ngo.location.lng },
      ],
      isSimulated: true,
      disclaimer:
        'Simulated Haversine + urgency-weighted 2-opt route model (~24 km/h urban avg, +6m loading dwell per stop). Not live GPS traffic.',
    };
  }

  const start = ngo.location;
  const unoptimizedDistanceKm = pathDist([
    start,
    ...selectedDonations.map((d) => d.location),
    start,
  ]);

  const remaining = [...selectedDonations];
  const route: Donation[] = [];
  let cursor = start;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestCost = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i];
      const dist = haversineKm(cursor, cand.location);
      const minsLeft = Math.max(remainingMinutes(cand.deadline, now), 10);
      const urgencyFactor = minsLeft <= 150 ? 0.62 : minsLeft <= 240 ? 0.85 : 1.0;
      const cost = dist * urgencyFactor;
      if (cost < bestCost) {
        bestCost = cost;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    route.push(picked);
    cursor = picked.location;
  }

  const totalDistOf = (arr: Donation[]) =>
    pathDist([start, ...arr.map((d) => d.location), start]);

  let improved = true;
  let guard = 0;
  while (improved && guard < 12) {
    improved = false;
    guard++;
    for (let i = 0; i < route.length - 1; i++) {
      for (let j = i + 1; j < route.length; j++) {
        const candidate = [
          ...route.slice(0, i),
          ...route.slice(i, j + 1).reverse(),
          ...route.slice(j + 1),
        ];
        if (totalDistOf(candidate) + 0.05 < totalDistOf(route)) {
          route.splice(0, route.length, ...candidate);
          improved = true;
        }
      }
    }
  }

  let prev = start;
  let cumulativeKm = 0;
  let cumulativeMins = 0;
  const stops = route.map((donation, idx) => {
    const legKm = haversineKm(prev, donation.location);
    const legMins = estimateDriveMinutes(legKm);
    cumulativeKm = Math.round((cumulativeKm + legKm) * 100) / 100;
    cumulativeMins += legMins + (idx > 0 ? 6 : 0);
    const minsLeft = remainingMinutes(donation.deadline, now);
    const urgencyScore = Math.max(0, Math.min(100, Math.round(100 - minsLeft / 4)));
    prev = donation.location;
    return {
      donation,
      order: idx + 1,
      distanceFromPrevKm: legKm,
      cumulativeKm,
      etaMinutes: cumulativeMins,
      urgencyScore,
      meetsDeadline: minsLeft >= cumulativeMins,
    };
  });

  const returnLegKm = haversineKm(prev, start);
  const totalDistanceKm = Math.round((cumulativeKm + returnLegKm) * 100) / 100;
  const totalEtaMinutes = cumulativeMins + estimateDriveMinutes(returnLegKm) + 6;
  const baseEtaMinutes =
    estimateDriveMinutes(unoptimizedDistanceKm) + selectedDonations.length * 6;

  return {
    ngo,
    stops,
    totalDistanceKm,
    unoptimizedDistanceKm,
    savedDistanceKm: Math.max(0, Math.round((unoptimizedDistanceKm - totalDistanceKm) * 100) / 100),
    totalEtaMinutes,
    savedMinutes: Math.max(0, baseEtaMinutes - totalEtaMinutes),
    orderedPoints: [
      { label: `${ngo.orgName} (Hub)`, kind: 'start', lat: start.lat, lng: start.lng },
      ...stops.map((s) => ({
        label: s.donation.pickupArea,
        kind: 'pickup' as const,
        lat: s.donation.location.lat,
        lng: s.donation.location.lng,
        code: s.donation.code,
        urgent: isUrgentPriority(s.donation, now),
      })),
      { label: `${ngo.orgName} (Drop-off)`, kind: 'destination', lat: start.lat, lng: start.lng },
    ],
    isSimulated: true,
    disclaimer:
      'Simulated Haversine + urgency-weighted 2-opt route model (~24 km/h urban avg, +6m loading dwell per stop). Not live GPS traffic.',
  };
}
