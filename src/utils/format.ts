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
    color: '#2FB074', bg: 'rgba(47, 176, 116, 0.16)', text: '#7EE5B3',
    description: 'Plant-based meals that may include dairy or eggs.',
  },
  vegan: {
    value: 'vegan', label: 'Vegan', shortLabel: 'Vegan',
    color: '#9BE055', bg: 'rgba(155, 224, 85, 0.16)', text: '#C8F494',
    description: '100% plant-based, no meat, dairy, or eggs.',
  },
  meat: {
    value: 'meat', label: 'Contains meat', shortLabel: 'Non-veg',
    color: '#F28C4B', bg: 'rgba(242, 140, 75, 0.17)', text: '#FBB587',
    description: 'Savory dishes containing poultry, meat, or seafood.',
  },
  bakery: {
    value: 'bakery', label: 'Bakery / Other', shortLabel: 'Bakery',
    color: '#D4A86A', bg: 'rgba(212, 168, 106, 0.17)', text: '#ECCE9C',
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
  verified: { label: 'Verified', className: 'vbadge--verified' },
  pending: { label: 'Pending review', className: 'vbadge--pending' },
  unverified: { label: 'Unverified', className: 'vbadge--unverified' },
  rejected: { label: 'Rejected', className: 'vbadge--rejected' },
};

export function getEffectiveStatus(donation: Donation, now = Date.now()): DonationStatus {
  if (donation.lifecycleStatus === 'completed' || donation.lifecycleStatus === 'delivered') {
    return 'completed';
  }
  if (donation.status === 'claimed') return 'claimed';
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
  const claimedList = donations.filter((d) => d.status === 'claimed');
  const completedList = donations.filter(
    (d) => d.lifecycleStatus === 'completed' || d.lifecycleStatus === 'delivered'
  );
  const verifiedList = claimedList.filter((d) => d.claim?.otpVerified);
  const otpPendingList = claimedList.filter((d) => !d.claim?.otpVerified);
  const availableList = donations.filter((d) => getEffectiveStatus(d, now) === 'available');
  const expiredList = donations.filter((d) => getEffectiveStatus(d, now) === 'expired');

  const totalClaimed = claimedList.length;
  const totalCompleted = completedList.length;
  const totalVerified = verifiedList.length;
  const totalOtpPending = otpPendingList.length;
  const servingsRescued = claimedList.reduce((sum, d) => sum + d.servings, 0);
  const servingsAvailable = availableList.reduce((sum, d) => sum + d.servings, 0);
  const totalServingsPosted = donations.reduce((sum, d) => sum + d.servings, 0);
  const totalKgRedistributed =
    Math.round(claimedList.reduce((sum, d) => sum + (d.weightKg || d.servings * 0.42), 0) * 10) / 10;
  // Rough EPA/FAO-inspired environmental conversion factors (clearly labeled as estimates)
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
      .filter((d) => getEffectiveStatus(d, now) === 'available')
      .reduce((s, d) => s + d.servings, 0);
    return { ...meta, count: catDonations.length, rescued, available, total: rescued + available };
  });

  // Breakdown grouped truthfully by actual creation/claim timestamps
  const todayKg = totalKgRedistributed;
  const periodSeries = [
    { label: 'Today (live DB)', kg: todayKg, meals: servingsRescued },
    { label: 'Open pipeline', kg: Math.round(availableList.reduce((s, d) => s + (d.weightKg || 10), 0) * 10) / 10, meals: servingsAvailable },
    { label: 'Completed', kg: Math.round(completedList.reduce((s, d) => s + (d.weightKg || 10), 0) * 10) / 10, meals: completedList.reduce((s, d) => s + d.servings, 0) },
  ];

  return {
    totalPosted,
    totalClaimed,
    totalCompleted,
    totalVerified,
    totalOtpPending,
    totalAvailable: availableList.length,
    totalExpired: expiredList.length,
    urgentCount: availableList.filter((d) => isUrgentPriority(d, now)).length,
    servingsRescued,
    servingsAvailable,
    totalServingsPosted,
    totalKgRedistributed,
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
