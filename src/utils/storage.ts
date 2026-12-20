import type {
  ActivityEvent,
  ComplaintItem,
  Donation,
  NotificationItem,
  RatingItem,
  UserProfile,
} from '../types';
import {
  createSampleActivity,
  createSampleComplaints,
  createSampleDonations,
  createSampleNotifications,
  createSampleRatings,
  createSampleUsers,
} from '../data/sampleData';

const KEY = 'foodbridge_platform_v3';

export interface LocalSnapshot {
  users: UserProfile[];
  donations: Donation[];
  activity: ActivityEvent[];
  notifications: NotificationItem[];
  ratings: RatingItem[];
  complaints: ComplaintItem[];
}

export interface LoadResult extends LocalSnapshot {
  storageError: string | null;
}

export function createFreshSnapshot(): LocalSnapshot {
  const donations = createSampleDonations();
  return {
    users: createSampleUsers(),
    donations,
    activity: createSampleActivity(donations),
    notifications: createSampleNotifications(),
    ratings: createSampleRatings(),
    complaints: createSampleComplaints(),
  };
}

export function loadLocalSnapshot(): LoadResult {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const snap = createFreshSnapshot();
      saveLocalSnapshot(snap);
      return { ...snap, storageError: null };
    }
    const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
    if (!Array.isArray(parsed.donations) || !Array.isArray(parsed.users)) {
      const snap = createFreshSnapshot();
      saveLocalSnapshot(snap);
      return { ...snap, storageError: null };
    }
    return {
      users: parsed.users,
      donations: parsed.donations,
      activity: Array.isArray(parsed.activity) ? parsed.activity : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      ratings: Array.isArray(parsed.ratings) ? parsed.ratings : [],
      complaints: Array.isArray(parsed.complaints) ? parsed.complaints : [],
      storageError: null,
    };
  } catch {
    return {
      ...createFreshSnapshot(),
      storageError: 'Browser local storage is unavailable; changes persist only for this session.',
    };
  }
}

export function saveLocalSnapshot(snap: LocalSnapshot): string | null {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(snap));
    return null;
  } catch {
    return 'Storage quota reached (tip: upload smaller photos). Changes stay active in memory.';
  }
}

export function resetLocalSnapshot(): LoadResult {
  const snap = createFreshSnapshot();
  const storageError = saveLocalSnapshot(snap);
  return { ...snap, storageError };
}
