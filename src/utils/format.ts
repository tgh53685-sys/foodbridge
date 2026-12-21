import type { Donation, DonationStatus, FoodCategory, UserProfile, VerificationStatus } from '../types';
import { isPastDeadline, isUrgentPriority } from './intelligence';

export interface CategoryMeta {
  value: FoodCategory;
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  text: string;
  description: string;
}

export const CATEGORY_META: Record<FoodCategory, CategoryMeta> = {
  vegetarian: {
    value: 'vegetarian', label: 'Vegetarian', shortLabel: 'Vegetarian',
    color: '#2F7D4C', bg: '#E6F4E9', text: '#1B4D30',
    description: 'Plant-based meals that may include dairy or eggs.',
  },
  vegan: {
    value: 'vegan', label: 'Vegan', shortLabel: 'Vegan',
    color: '#6BB32C', bg: '#EDF7DC', text: '#2E5411',
    description: '100% plant-based, no meat, dairy, or eggs.',
  },
  meat: {
    value: 'meat', label: 'Contains meat', shortLabel: 'Contains meat',
    color: '#D96B2B', bg: '#FDECE1', text: '#8C3B10',
    description: 'Meals containing chicken, meat, or seafood.',
  },
  bakery: {
    value: 'bakery', label: 'Bakery / Other', shortLabel: 'Bakery / Other',
    color: '#9C6B32', bg: '#F6EDE0', text: '#5A3A15',
    description: 'Breads, pastries, dry goods, snacks, or mixed items.',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = [
  CATEGORY_META.vegetarian,
  CATEGORY_META.vegan,
  CATEGORY_META.meat,
  CATEGORY_META.bakery,
];

export const VERIFICATION_META: Record<VerificationStatus, { label: string; className: string }> = {
  verified: { label: 'Demo verified', className: 'vbadge--verified' },
  pending: { label: 'Demo pending', className: 'vbadge--pending' },
  unverified: { label: 'Unverified (demo)', className: 'vbadge--unverified' },
  rejected: { label: 'Rejected (demo)', className: 'vbadge--rejected' },
};

export const STATUS_META: Record<DonationStatus, { label: string; badgeClass: string }> = {
  available: { label: 'Available', badgeClass: 'badge--available' },
  claimed: { label: 'Claimed', badgeClass: 'badge--otp-pending' },
  pickup_scheduled: { label: 'Pickup scheduled', badgeClass: 'badge--scheduled' },
  collected: { label: 'Collected', badgeClass: 'badge--verified' },
  expired: { label: 'Expired', badgeClass: 'badge--expired' },
};

export function getEffectiveStatus(donation: Donation, now = Date.now()): DonationStatus {
  if (
    donation.lifecycleStatus === 'completed' ||
    donation.lifecycleStatus === 'delivered' ||
    donation.lifecycleStatus === 'picked_up' ||
    donation.claim?.otpVerified
  ) {
    return 'collected';
  }
  if (donation.status === 'claimed') {
    if (
      donation.lifecycleStatus === 'pickup_assigned' ||
      Boolean(donation.claim?.scheduledPickupAt)
    ) {
      return 'pickup_scheduled';
    }
    return 'claimed';
  }
  if (isPastDeadline(donation, now)) return 'expired';
  return 'available';
}

export function isUrgentDeadline(donation: Donation, now = Date.now()): boolean {
  return isUrgentPriority(donation, now);
}

export function formatOtpDisplay(otp: string): string {
  const digits = otp.replace(/\D/g, '').slice(0, 6);
  if (digits.length <= 3) return digits;
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

export function formatTimeRemaining(deadlineIso: string, now = Date.now()): string {
  const diff = new Date(deadlineIso).getTime() - now;
  if (!Number.isFinite(diff)) return 'Schedule unavailable';
  if (diff <= 0) {
    const agoMins = Math.abs(Math.round(diff / 60000));
    if (agoMins < 60) return `Ended ${agoMins}m ago`;
    return `Ended ${Math.floor(agoMins / 60)}h ago`;
  }
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${mins}m left`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs >= 24) return `${Math.floor(hrs / 24)}d ${hrs % 24}h left`;
  return remMins > 0 ? `${hrs}h ${remMins}m left` : `${hrs}h left`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function formatClockTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const diff = now - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return '';
  const mins = Math.max(0, Math.round(diff / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function toLocalDateTimeInput(offsetMs = 0): string {
  const d = new Date(Date.now() + offsetMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function computeImpactStats(donations: Donation[], users: UserProfile[] = []) {
  const now = Date.now();
  const totalPosted = donations.length;
  const statusOf = (d: Donation) => getEffectiveStatus(d, now);

  const availableList = donations.filter((d) => statusOf(d) === 'available');
  const claimedOnlyList = donations.filter((d) => statusOf(d) === 'claimed');
  const pickupScheduledList = donations.filter((d) => statusOf(d) === 'pickup_scheduled');
  const collectedList = donations.filter((d) => statusOf(d) === 'collected');
  const expiredList = donations.filter((d) => statusOf(d) === 'expired');

  const claimedList = donations.filter((d) => d.status === 'claimed');
  const verifiedList = claimedList.filter((d) => d.claim?.otpVerified);
  const otpPendingList = claimedList.filter((d) => !d.claim?.otpVerified);

  const totalClaimed = claimedList.length;
  const totalClaimedOnly = claimedOnlyList.length;
  const totalPickupScheduled = pickupScheduledList.length;
  const totalCollected = collectedList.length;
  const totalCompleted = totalCollected;
  const totalVerified = verifiedList.length;
  const totalOtpPending = otpPendingList.length;

  const servingsRescued = claimedList.reduce((sum, d) => sum + d.servings, 0);
  const servingsCollected = collectedList.reduce((sum, d) => sum + d.servings, 0);
  const servingsAvailable = availableList.reduce((sum, d) => sum + d.servings, 0);
  const totalServingsPosted = donations.reduce((sum, d) => sum + d.servings, 0);
  const totalKgRedistributed =
    Math.round(claimedList.reduce((sum, d) => sum + (d.weightKg || d.servings * 0.42), 0) * 10) / 10;
  const foodWasteAvoidedKg = totalKgRedistributed;

  // Kept only for optional secondary textbook context (never presented as audited carbon credits)
  const co2PreventedKg = Math.round(totalKgRedistributed * 2.5 * 10) / 10;
  const waterSavedLiters = Math.round(totalKgRedistributed * 1000);

  const uniqueOrgs = new Set<string>();
  donations.forEach((d) => {
    if (d.donorName.trim()) uniqueOrgs.add(d.donorName.trim().toLowerCase());
    if (d.claim?.organizationName.trim()) uniqueOrgs.add(d.claim.organizationName.trim().toLowerCase());
  });

  const activeNgos = users.length
    ? users.filter((u) => u.role === 'ngo' && !u.suspended).length
    : 4;
  const activeDonors = users.length
    ? users.filter((u) => u.role === 'donor' && !u.suspended).length
    : 3;

  const byCategory = CATEGORY_LIST.map((meta) => {
    const catDonations = donations.filter((d) => d.category === meta.value);
    const rescued = catDonations.filter((d) => d.status === 'claimed').reduce((s, d) => s + d.servings, 0);
    const available = catDonations
      .filter((d) => statusOf(d) === 'available')
      .reduce((s, d) => s + d.servings, 0);
    return { ...meta, count: catDonations.length, rescued, available, total: rescued + available };
  });

  const periodSeries = [
    { label: 'Available (awaiting NGO)', kg: Math.round(availableList.reduce((s, d) => s + (d.weightKg || 10), 0) * 10) / 10, meals: servingsAvailable },
    { label: 'Claimed / pickup scheduled', kg: Math.round([...claimedOnlyList, ...pickupScheduledList].reduce((s, d) => s + (d.weightKg || 10), 0) * 10) / 10, meals: [...claimedOnlyList, ...pickupScheduledList].reduce((s, d) => s + d.servings, 0) },
    { label: 'Collected (demo handoff)', kg: Math.round(collectedList.reduce((s, d) => s + (d.weightKg || 10), 0) * 10) / 10, meals: servingsCollected },
  ];

  return {
    totalPosted,
    totalClaimed,
    totalClaimedOnly,
    totalPickupScheduled,
    totalCollected,
    totalCompleted,
    totalVerified,
    totalOtpPending,
    totalAvailable: availableList.length,
    totalExpired: expiredList.length,
    urgentCount: availableList.filter((d) => isUrgentPriority(d, now)).length,
    servingsRescued,
    servingsCollected,
    servingsAvailable,
    totalServingsPosted,
    totalKgRedistributed,
    foodWasteAvoidedKg,
    estimatedKgRescued: totalKgRedistributed,
    co2PreventedKg,
    waterSavedLiters,
    activeNgos,
    activeDonors,
    partnerOrganizations: Math.max(uniqueOrgs.size, activeNgos + activeDonors),
    claimRate: totalPosted > 0 ? Math.round((totalClaimed / totalPosted) * 100) : 0,
    byCategory,
    periodSeries,
  };
}
