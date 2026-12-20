import type { Donation, DonationStatus, FoodCategory } from '../types';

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
    value: 'vegetarian',
    label: 'Vegetarian',
    shortLabel: 'Vegetarian',
    color: '#2FB074',
    bg: 'rgba(47, 176, 116, 0.16)',
    text: '#7EE5B3',
    description: 'Plant-based meals that may include dairy or eggs.',
  },
  vegan: {
    value: 'vegan',
    label: 'Vegan',
    shortLabel: 'Vegan',
    color: '#9BE055',
    bg: 'rgba(155, 224, 85, 0.16)',
    text: '#C8F494',
    description: '100% plant-based, no meat, dairy, or eggs.',
  },
  meat: {
    value: 'meat',
    label: 'Contains meat',
    shortLabel: 'Contains meat',
    color: '#F28C4B',
    bg: 'rgba(242, 140, 75, 0.17)',
    text: '#FBB587',
    description: 'Savory dishes containing poultry, meat, or seafood.',
  },
  bakery: {
    value: 'bakery',
    label: 'Bakery / Other',
    shortLabel: 'Bakery / Other',
    color: '#D4A86A',
    bg: 'rgba(212, 168, 106, 0.17)',
    text: '#ECCE9C',
    description: 'Breads, pastries, dry goods, snacks, or mixed items.',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = [
  CATEGORY_META.vegetarian,
  CATEGORY_META.vegan,
  CATEGORY_META.meat,
  CATEGORY_META.bakery,
];

export function getEffectiveStatus(
  donation: Donation,
  now = Date.now()
): DonationStatus {
  if (donation.status === 'claimed') return 'claimed';
  const deadlineMs = new Date(donation.deadline).getTime();
  if (Number.isFinite(deadlineMs) && deadlineMs < now) return 'expired';
  return 'available';
}

export function isUrgentDeadline(
  donation: Donation,
  now = Date.now()
): boolean {
  if (getEffectiveStatus(donation, now) !== 'available') return false;
  const remaining = new Date(donation.deadline).getTime() - now;
  return remaining > 0 && remaining <= 2.2 * 60 * 60 * 1000;
}

export function formatOtpDisplay(otp: string): string {
  const digits = otp.replace(/\D/g, '').slice(0, 6);
  if (digits.length <= 3) return digits;
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

export function formatTimeRemaining(
  deadlineIso: string,
  now = Date.now()
): string {
  const diff = new Date(deadlineIso).getTime() - now;
  if (!Number.isFinite(diff)) return 'Schedule unavailable';
  if (diff <= 0) {
    const agoMins = Math.abs(Math.round(diff / 60000));
    if (agoMins < 60) return `Ended ${agoMins}m ago`;
    const agoHrs = Math.floor(agoMins / 60);
    return `Ended ${agoHrs}h ago`;
  }
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${mins}m left`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs >= 24) {
    const days = Math.floor(hrs / 24);
    return `${days}d ${hrs % 24}h left`;
  }
  return remMins > 0 ? `${hrs}h ${remMins}m left` : `${hrs}h left`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatClockTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const diff = now - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return '';
  const mins = Math.max(0, Math.round(diff / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function toLocalDateTimeInput(offsetMs = 0): string {
  const d = new Date(Date.now() + offsetMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function computeImpactStats(donations: Donation[]) {
  const now = Date.now();
  const totalPosted = donations.length;
  const claimedList = donations.filter((d) => d.status === 'claimed');
  const verifiedList = claimedList.filter((d) => d.claim?.otpVerified);
  const otpPendingList = claimedList.filter((d) => !d.claim?.otpVerified);
  const availableList = donations.filter(
    (d) => getEffectiveStatus(d, now) === 'available'
  );
  const expiredList = donations.filter(
    (d) => getEffectiveStatus(d, now) === 'expired'
  );

  const totalClaimed = claimedList.length;
  const totalVerified = verifiedList.length;
  const totalOtpPending = otpPendingList.length;
  const servingsRescued = claimedList.reduce((sum, d) => sum + d.servings, 0);
  const servingsVerified = verifiedList.reduce((sum, d) => sum + d.servings, 0);
  const servingsAvailable = availableList.reduce(
    (sum, d) => sum + d.servings,
    0
  );
  const totalServingsPosted = donations.reduce((sum, d) => sum + d.servings, 0);

  const uniqueOrgs = new Set<string>();
  donations.forEach((d) => {
    if (d.donorName.trim()) uniqueOrgs.add(d.donorName.trim().toLowerCase());
    if (d.claim?.organizationName.trim()) {
      uniqueOrgs.add(d.claim.organizationName.trim().toLowerCase());
    }
  });

  const estimatedKgRescued = Math.round(servingsRescued * 0.45 * 10) / 10;

  const byCategory = CATEGORY_LIST.map((meta) => {
    const catDonations = donations.filter((d) => d.category === meta.value);
    const rescued = catDonations
      .filter((d) => d.status === 'claimed')
      .reduce((sum, d) => sum + d.servings, 0);
    const available = catDonations
      .filter((d) => getEffectiveStatus(d, now) === 'available')
      .reduce((sum, d) => sum + d.servings, 0);
    return {
      ...meta,
      count: catDonations.length,
      rescued,
      available,
      total: rescued + available,
    };
  });

  return {
    totalPosted,
    totalClaimed,
    totalVerified,
    totalOtpPending,
    totalAvailable: availableList.length,
    totalExpired: expiredList.length,
    servingsRescued,
    servingsVerified,
    servingsAvailable,
    totalServingsPosted,
    partnerOrganizations: uniqueOrgs.size,
    estimatedKgRescued,
    claimRate: totalPosted > 0 ? Math.round((totalClaimed / totalPosted) * 100) : 0,
    byCategory,
  };
}
