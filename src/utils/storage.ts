import type {
  ActivityEvent,
  CityId,
  ComplaintItem,
  Donation,
  NotificationItem,
  RatingItem,
  UserProfile,
} from '../types';
import { DEFAULT_CITY, isCityId } from '../data/cities';
import {
  createSampleActivity,
  createSampleComplaints,
  createSampleDonations,
  createSampleNotifications,
  createSampleRatings,
  createSampleUsers,
} from '../data/sampleData';

const CITY_PREF_KEY = 'foodbridge_selected_city_v1';
const LEGACY_KEY_BLR = 'foodbridge_platform_v3';

function snapshotKey(city: CityId): string {
  return `foodbridge_platform_v4_${city}`;
}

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

export function loadSelectedCity(): CityId {
  try {
    const saved = window.localStorage.getItem(CITY_PREF_KEY);
    if (isCityId(saved)) return saved;
  } catch {
    // ignore storage read error
  }
  return DEFAULT_CITY;
}

export function saveSelectedCity(city: CityId): void {
  try {
    window.localStorage.setItem(CITY_PREF_KEY, city);
  } catch {
    // ignore storage write error
  }
}

export function createFreshSnapshot(city: CityId = DEFAULT_CITY): LocalSnapshot {
  const donations = createSampleDonations(city);
  return {
    users: createSampleUsers(city),
    donations,
    activity: createSampleActivity(donations),
    notifications: createSampleNotifications(city),
    ratings: createSampleRatings(city),
    complaints: createSampleComplaints(city),
  };
}

export function loadLocalSnapshot(city: CityId = DEFAULT_CITY): LoadResult {
  try {
    const key = snapshotKey(city);
    let raw = window.localStorage.getItem(key);
    // Seamlessly carry over any previous Bengaluru demo snapshot if present
    if (!raw && city === 'bengaluru') {
      raw = window.localStorage.getItem(LEGACY_KEY_BLR);
    }
    if (!raw) {
      const snap = createFreshSnapshot(city);
      saveLocalSnapshot(snap, city);
      return { ...snap, storageError: null };
    }
    const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
    if (!Array.isArray(parsed.donations) || !Array.isArray(parsed.users)) {
      const snap = createFreshSnapshot(city);
      saveLocalSnapshot(snap, city);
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
      ...createFreshSnapshot(city),
      storageError: 'Browser local storage is unavailable; changes persist only for this session.',
    };
  }
}

export function saveLocalSnapshot(snap: LocalSnapshot, city: CityId = DEFAULT_CITY): string | null {
  try {
    window.localStorage.setItem(snapshotKey(city), JSON.stringify(snap));
    return null;
  } catch {
    return 'Storage quota reached (tip: upload smaller photos). Changes stay active in memory.';
  }
}

export function resetLocalSnapshot(city: CityId = DEFAULT_CITY): LoadResult {
  const snap = createFreshSnapshot(city);
  const storageError = saveLocalSnapshot(snap, city);
  return { ...snap, storageError };
}
