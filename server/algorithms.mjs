// Shared geospatial matching and route optimization algorithms for FoodBridge server

export function haversineKm(a, b) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 100) / 100;
}

export function estimateDriveMinutes(distanceKm) {
  // Realistic urban pickup speed (~24 km/h average with traffic signals)
  return Math.max(4, Math.round((distanceKm / 24) * 60));
}

export function isExpired(donation, now = Date.now()) {
  if (donation.lifecycleStatus === 'completed' || donation.lifecycleStatus === 'delivered') {
    return false;
  }
  const ms = new Date(donation.deadline).getTime();
  return Number.isFinite(ms) && ms < now;
}

export function remainingMinutes(deadlineIso, now = Date.now()) {
  const ms = new Date(deadlineIso).getTime() - now;
  return Math.round(ms / 60000);
}

export function isUrgentDonation(donation, now = Date.now()) {
  if (donation.status !== 'available') return false;
  const mins = remainingMinutes(donation.deadline, now);
  return mins > 0 && mins <= 150;
}

export function matchNgosForDonation(donation, users, now = Date.now()) {
  const ngos = users.filter((u) => u.role === 'ngo' && !u.suspended);
  const minsLeft = remainingMinutes(donation.deadline, now);
  const urgent = minsLeft > 0 && minsLeft <= 150;
  const weightKg = Number(donation.weightKg) || Math.round((donation.servings || 20) * 0.42);

  return ngos
    .map((ngo) => {
      const distanceKm = haversineKm(donation.location, ngo.location);
      const estimatedDriveMins = estimateDriveMinutes(distanceKm);
      const reasons = [];
      const warnings = [];

      // 1. Distance score (0..30)
      const maxDist = Math.max(ngo.maxDistanceKm || 10, 3);
      let distanceScore = 0;
      if (distanceKm <= 2) {
        distanceScore = 30;
        reasons.push(`Very close pickup (${distanceKm.toFixed(1)} km, ~${estimatedDriveMins} min)`);
      } else if (distanceKm <= maxDist) {
        distanceScore = Math.round(30 - ((distanceKm - 2) / (maxDist - 2)) * 18);
        reasons.push(`Within service radius (${distanceKm.toFixed(1)} km / ${maxDist} km max)`);
      } else {
        distanceScore = Math.max(2, Math.round(12 - (distanceKm - maxDist) * 1.5));
        warnings.push(`Outside preferred ${maxDist} km radius (${distanceKm.toFixed(1)} km)`);
      }

      // 2. Capacity & demand score (0..22)
      let capacityScore = 0;
      const cap = Math.max(ngo.capacityKg || 0, 1);
      if (cap >= weightKg) {
        const fitRatio = weightKg / cap;
        capacityScore = fitRatio >= 0.35 ? 22 : 18;
        reasons.push(`Capacity covers ${weightKg} kg batch (${cap} kg available)`);
      } else {
        capacityScore = Math.max(4, Math.round((cap / weightKg) * 16));
        warnings.push(`Batch (${weightKg} kg) exceeds listed capacity (${cap} kg)`);
      }

      // 3. Dietary compatibility (0..22)
      const prefs = Array.isArray(ngo.dietaryPrefs) ? ngo.dietaryPrefs : [];
      const acceptsCategory = prefs.length === 0 || prefs.includes(donation.category);
      const vegConflict = donation.vegType === 'non-veg' && !prefs.includes('meat');
      let dietaryScore = 0;
      if (vegConflict) {
        dietaryScore = 0;
        warnings.push('Does not list non-vegetarian meals in dietary preferences');
      } else if (acceptsCategory) {
        dietaryScore = 22;
        reasons.push(`Matches dietary profile (${donation.category})`);
      } else {
        dietaryScore = 8;
        warnings.push(`Prefers ${prefs.join(', ') || 'other categories'}`);
      }

      // 4. Pickup availability (0..14)
      let availabilityScore = ngo.pickupAvailable ? 14 : 3;
      if (ngo.pickupAvailable) {
        reasons.push('Pickup volunteer/vehicle currently available');
      } else {
        warnings.push('Currently marked unavailable for immediate pickup');
      }

      // 5. Urgency & trust priority (0..12)
      let urgencyScore = 6;
      if (urgent) {
        if (ngo.pickupAvailable && estimatedDriveMins + 10 <= Math.max(minsLeft, 15)) {
          urgencyScore = 12;
          reasons.push(`Can collect within urgent ${minsLeft}m window`);
        } else {
          urgencyScore = 3;
          warnings.push(`Tight ${minsLeft}m deadline vs ~${estimatedDriveMins}m drive`);
        }
      } else if (ngo.verificationStatus === 'verified') {
        urgencyScore = 10;
      }

      if (ngo.verificationStatus === 'verified') {
        reasons.push('Verified NGO profile');
      } else if (ngo.verificationStatus === 'pending') {
        warnings.push('Verification pending admin review');
      } else {
        warnings.push('Unverified organization');
      }

      const rawScore = distanceScore + capacityScore + dietaryScore + availabilityScore + urgencyScore;
      const eligible = !vegConflict && minsLeft > 0;
      const score = eligible ? Math.min(100, rawScore) : Math.min(35, rawScore);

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

function pathDistance(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineKm(points[i - 1], points[i]);
  }
  return Math.round(total * 100) / 100;
}

export function optimizePickupRoute(ngo, selectedDonations, now = Date.now()) {
  const usable = selectedDonations.filter(Boolean);
  if (usable.length === 0) {
    return {
      ngo,
      stops: [],
      totalDistanceKm: 0,
      unoptimizedDistanceKm: 0,
      savedDistanceKm: 0,
      totalEtaMinutes: 0,
      savedMinutes: 0,
      orderedPoints: [{ label: ngo.orgName, kind: 'start', lat: ngo.location.lat, lng: ngo.location.lng }],
      isSimulated: true,
      disclaimer: 'Simulated straight-line Haversine + 2-opt route model (urban average ~24 km/h). Not live GPS traffic.',
    };
  }

  const start = ngo.location;
  // Baseline unoptimized order (exact input order)
  const baselinePoints = [start, ...usable.map((d) => d.location), start];
  const unoptimizedDistanceKm = pathDistance(baselinePoints);

  // Urgency-aware nearest neighbor construction
  const remaining = [...usable];
  const route = [];
  let cursor = start;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestCost = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i];
      const dist = haversineKm(cursor, cand.location);
      const minsLeft = Math.max(remainingMinutes(cand.deadline, now), 10);
      // Urgent items (< 150m) receive lower effective cost to pull them forward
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

  // 2-opt improvement passes respecting tight deadline feasibility
  const totalDistOf = (arr) => pathDistance([start, ...arr.map((d) => d.location), start]);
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

  // Build ordered stop telemetry
  let prev = start;
  let cumulativeKm = 0;
  let cumulativeMins = 0;
  const stops = route.map((donation, idx) => {
    const legKm = haversineKm(prev, donation.location);
    const legMins = estimateDriveMinutes(legKm);
    cumulativeKm = Math.round((cumulativeKm + legKm) * 100) / 100;
    cumulativeMins += legMins + (idx > 0 ? 6 : 0); // 6m loading dwell per previous stop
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

  // Add return leg to NGO hub
  const returnLegKm = haversineKm(prev, start);
  const totalDistanceKm = Math.round((cumulativeKm + returnLegKm) * 100) / 100;
  const totalEtaMinutes = cumulativeMins + estimateDriveMinutes(returnLegKm) + 6;
  const baseEtaMinutes =
    estimateDriveMinutes(unoptimizedDistanceKm) + usable.length * 6;

  const savedDistanceKm = Math.max(
    0,
    Math.round((unoptimizedDistanceKm - totalDistanceKm) * 100) / 100
  );
  const savedMinutes = Math.max(0, baseEtaMinutes - totalEtaMinutes);

  const orderedPoints = [
    { label: `${ngo.orgName} (Hub)`, kind: 'start', lat: start.lat, lng: start.lng },
    ...stops.map((s) => ({
      label: s.donation.pickupArea,
      kind: 'pickup',
      lat: s.donation.location.lat,
      lng: s.donation.location.lng,
      code: s.donation.code,
      urgent: isUrgentDonation(s.donation, now),
    })),
    { label: `${ngo.orgName} (Drop-off)`, kind: 'destination', lat: start.lat, lng: start.lng },
  ];

  return {
    ngo,
    stops,
    totalDistanceKm,
    unoptimizedDistanceKm,
    savedDistanceKm,
    totalEtaMinutes,
    savedMinutes,
    orderedPoints,
    isSimulated: true,
    disclaimer:
      'Simulated Haversine + urgency-weighted 2-opt route model (~24 km/h urban avg, +6m dwell per pickup). Not live GPS traffic.',
  };
}
