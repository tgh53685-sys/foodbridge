import type { ActivityEvent, Donation, NotificationItem } from '../types';
import {
  createSampleActivity,
  createSampleDonations,
  createSampleNotifications,
} from '../data/sampleData';

const STORAGE_KEY_DONATIONS = 'foodbridge_demo_donations_v2';
const STORAGE_KEY_ACTIVITY = 'foodbridge_demo_activity_v2';
const STORAGE_KEY_NOTIFICATIONS = 'foodbridge_demo_notifications_v2';

export interface LoadResult {
  donations: Donation[];
  activity: ActivityEvent[];
  notifications: NotificationItem[];
  storageError: string | null;
  recoveredFromCorruption: boolean;
}

function isValidDonation(value: unknown): value is Donation {
  if (!value || typeof value !== 'object') return false;
  const d = value as Record<string, unknown>;
  return (
    typeof d.id === 'string' &&
    typeof d.code === 'string' &&
    typeof d.title === 'string' &&
    typeof d.servings === 'number' &&
    Number.isFinite(d.servings) &&
    typeof d.category === 'string' &&
    typeof d.pickupArea === 'string' &&
    typeof d.deadline === 'string' &&
    (d.status === 'available' || d.status === 'claimed')
  );
}

export function loadAppData(): LoadResult {
  try {
    const rawDonations = window.localStorage.getItem(STORAGE_KEY_DONATIONS);
    const rawActivity = window.localStorage.getItem(STORAGE_KEY_ACTIVITY);
    const rawNotifs = window.localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);

    if (!rawDonations) {
      const donations = createSampleDonations();
      const activity = createSampleActivity(donations);
      const notifications = createSampleNotifications(donations);
      saveAppData(donations, activity, notifications);
      return {
        donations,
        activity,
        notifications,
        storageError: null,
        recoveredFromCorruption: false,
      };
    }

    const parsedDonations = JSON.parse(rawDonations);
    if (!Array.isArray(parsedDonations) || !parsedDonations.every(isValidDonation)) {
      const donations = createSampleDonations();
      const activity = createSampleActivity(donations);
      const notifications = createSampleNotifications(donations);
      saveAppData(donations, activity, notifications);
      return {
        donations,
        activity,
        notifications,
        storageError: null,
        recoveredFromCorruption: true,
      };
    }

    const activity: ActivityEvent[] = rawActivity
      ? Array.isArray(JSON.parse(rawActivity))
        ? JSON.parse(rawActivity)
        : createSampleActivity(parsedDonations)
      : createSampleActivity(parsedDonations);

    const notifications: NotificationItem[] = rawNotifs
      ? Array.isArray(JSON.parse(rawNotifs))
        ? JSON.parse(rawNotifs)
        : createSampleNotifications(parsedDonations)
      : createSampleNotifications(parsedDonations);

    return {
      donations: parsedDonations,
      activity,
      notifications,
      storageError: null,
      recoveredFromCorruption: false,
    };
  } catch {
    const donations = createSampleDonations();
    const activity = createSampleActivity(donations);
    const notifications = createSampleNotifications(donations);
    return {
      donations,
      activity,
      notifications,
      storageError:
        'Browser storage is unavailable right now. Changes will work for this session but may not persist after refresh.',
      recoveredFromCorruption: false,
    };
  }
}

export function saveAppData(
  donations: Donation[],
  activity: ActivityEvent[],
  notifications: NotificationItem[]
): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY_DONATIONS, JSON.stringify(donations));
    window.localStorage.setItem(STORAGE_KEY_ACTIVITY, JSON.stringify(activity));
    window.localStorage.setItem(
      STORAGE_KEY_NOTIFICATIONS,
      JSON.stringify(notifications)
    );
    return null;
  } catch {
    return 'Could not save changes to browser local storage. Please check storage permissions or available space.';
  }
}

export function resetAppData(): {
  donations: Donation[];
  activity: ActivityEvent[];
  notifications: NotificationItem[];
  storageError: string | null;
} {
  const donations = createSampleDonations();
  const activity = createSampleActivity(donations);
  const notifications = createSampleNotifications(donations);
  const storageError = saveAppData(donations, activity, notifications);
  return { donations, activity, notifications, storageError };
}
