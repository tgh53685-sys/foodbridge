import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ActivityEvent,
  AppPage,
  CityId,
  ClaimInfo,
  CommunityCampaign,
  ComplaintItem,
  Donation,
  LifecycleStatus,
  NewDonationInput,
  NotificationItem,
  RatingItem,
  SupporterEntry,
  SupportPackage,
  UserProfile,
  VerificationStatus,
  VolunteerInterest,
  VolunteerOpportunity,
} from './types';
import { getCityConfig } from './data/cities';
import { CATEGORY_IMAGE_MAP } from './data/sampleData';
import {
  createCityCampaigns,
  loadSupporters,
  loadVolunteerInterests,
  resetSupporters,
  resetVolunteerInterests,
  saveSupporters,
  saveVolunteerInterests,
} from './data/campaigns';
import {
  loadLocalSnapshot,
  loadSelectedCity,
  resetLocalSnapshot,
  saveLocalSnapshot,
  saveSelectedCity,
} from './utils/storage';
import { apiFetch, getAuthToken, probeApi, setAuthToken } from './utils/api';
import { getEffectiveStatus } from './utils/format';
import { LIFECYCLE_STEPS, isUrgentPriority } from './utils/intelligence';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ClaimModal } from './components/ClaimModal';
import { CampaignSupportModal } from './components/CampaignSupportModal';
import { VolunteerModal } from './components/VolunteerModal';
import { ResetModal } from './components/ResetModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { ToastContainer, type ToastItem } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { FindFoodPage } from './pages/FindFoodPage';
import { DonateFoodPage } from './pages/DonateFoodPage';
import { DonationDetailPage } from './pages/DonationDetailPage';
import { ImpactDashboardPage } from './pages/ImpactDashboardPage';
import { RouteOptimizerPage } from './pages/RouteOptimizerPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { CampaignDetailPage } from './pages/CampaignDetailPage';
import { FeaturedRecognitionPage } from './pages/FeaturedRecognitionPage';
import { VolunteerPage } from './pages/VolunteerPage';
import { AuthPage } from './pages/AuthPage';
import {
  AdminDashboardPage,
  DonorDashboardPage,
  NgoDashboardPage,
} from './pages/RoleDashboards';

function parseHashRoute(hash: string): AppPage {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') return { name: 'home' };
  if (clean === 'find') return { name: 'find' };
  if (clean === 'donate') return { name: 'donate' };
  if (clean === 'campaigns' || clean === 'support') return { name: 'campaigns' };
  if (clean === 'featured-recognition' || clean === 'recognition') return { name: 'featured-recognition' };
  if (clean === 'volunteer') return { name: 'volunteer' };
  if (clean === 'impact') return { name: 'impact' };
  if (clean === 'routes') return { name: 'routes' };
  if (clean === 'auth') return { name: 'auth' };
  if (clean === 'donor') return { name: 'donor-dashboard' };
  if (clean === 'ngo') return { name: 'ngo-dashboard' };
  if (clean === 'admin') return { name: 'admin-dashboard' };
  if (clean.startsWith('campaign/')) {
    const id = decodeURIComponent(clean.slice('campaign/'.length));
    if (id) return { name: 'campaign-detail', id };
  }
  if (clean.startsWith('donation/')) {
    const id = decodeURIComponent(clean.slice('donation/'.length));
    if (id) return { name: 'detail', id };
  }
  return { name: 'home' };
}

function toHashRoute(page: AppPage): string {
  switch (page.name) {
    case 'home': return '#/';
    case 'find': return '#/find';
    case 'donate': return '#/donate';
    case 'campaigns': return '#/campaigns';
    case 'campaign-detail': return `#/campaign/${encodeURIComponent(page.id)}`;
    case 'featured-recognition': return '#/featured-recognition';
    case 'volunteer': return '#/volunteer';
    case 'impact': return '#/impact';
    case 'routes': return '#/routes';
    case 'auth': return '#/auth';
    case 'donor-dashboard': return '#/donor';
    case 'ngo-dashboard': return '#/ngo';
    case 'admin-dashboard': return '#/admin';
    case 'detail': return `#/donation/${encodeURIComponent(page.id)}`;
  }
}

const DEMO_PASSWORDS: Record<string, string> = {
  'donor@foodbridge.demo': 'Donor@123',
  'bakery@foodbridge.demo': 'Donor@123',
  'bistro@foodbridge.demo': 'Donor@123',
  'ngo@foodbridge.demo': 'Ngo@1234',
  'harbor@foodbridge.demo': 'Ngo@1234',
  'asha@foodbridge.demo': 'Ngo@1234',
  'citycare@foodbridge.demo': 'Ngo@1234',
  'donor.delhi@foodbridge.demo': 'Donor@123',
  'bakery.delhi@foodbridge.demo': 'Donor@123',
  'bistro.delhi@foodbridge.demo': 'Donor@123',
  'ngo.delhi@foodbridge.demo': 'Ngo@1234',
  'shelter.delhi@foodbridge.demo': 'Ngo@1234',
  'youth.delhi@foodbridge.demo': 'Ngo@1234',
  'circle.delhi@foodbridge.demo': 'Ngo@1234',
  'donor.mumbai@foodbridge.demo': 'Donor@123',
  'bakery.mumbai@foodbridge.demo': 'Donor@123',
  'bistro.mumbai@foodbridge.demo': 'Donor@123',
  'ngo.mumbai@foodbridge.demo': 'Ngo@1234',
  'shelter.mumbai@foodbridge.demo': 'Ngo@1234',
  'pantry.mumbai@foodbridge.demo': 'Ngo@1234',
  'circle.mumbai@foodbridge.demo': 'Ngo@1234',
  'admin@foodbridge.demo': 'Admin@123',
};

export function App() {
  const [selectedCity, setSelectedCity] = useState<CityId>(() =>
    typeof window !== 'undefined' ? loadSelectedCity() : 'bengaluru'
  );
  const [apiBase, setApiBase] = useState<string | null>(null);
  const [apiMode, setApiMode] = useState<'sqlite-api' | 'local-demo'>('local-demo');
  const [aiLiveConfigured, setAiLiveConfigured] = useState(false);

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [ratings, setRatings] = useState<RatingItem[]>([]);
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [supporters, setSupporters] = useState<SupporterEntry[]>(() =>
    typeof window !== 'undefined' ? loadSupporters(loadSelectedCity()) : []
  );
  const [volunteerInterests, setVolunteerInterests] = useState<VolunteerInterest[]>(() =>
    typeof window !== 'undefined' ? loadVolunteerInterests(loadSelectedCity()) : []
  );
  const [storageError, setStorageError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState<AppPage>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { name: 'home' }
  );
  const [claimTarget, setClaimTarget] = useState<Donation | null>(null);
  const [campaignTarget, setCampaignTarget] = useState<CommunityCampaign | null>(null);
  const [campaignSubMode, setCampaignSubMode] = useState<'default' | 'money'>('default');
  const [packageTarget, setPackageTarget] = useState<SupportPackage | null>(null);
  const [volunteerTarget, setVolunteerTarget] = useState<VolunteerOpportunity | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadFromApi = useCallback(async (base: string, city: CityId = selectedCity) => {
    const boot = await apiFetch<{
      donations: Donation[];
      users: UserProfile[];
      notifications: NotificationItem[];
      ratings: RatingItem[];
      complaints: ComplaintItem[];
      activity: ActivityEvent[];
    }>(base, `/api/bootstrap?city=${encodeURIComponent(city)}`);
    setDonations(boot.donations);
    setUsers(boot.users);
    setNotifications(boot.notifications);
    setRatings(boot.ratings);
    setComplaints(boot.complaints);
    setActivity(boot.activity);
    setStorageError(null);
    return boot;
  }, [selectedCity]);

  useEffect(() => {
    let active = true;
    const initialCity = typeof window !== 'undefined' ? loadSelectedCity() : 'bengaluru';
    (async () => {
      const probed = await probeApi();
      if (!active) return;
      if (probed) {
        setApiBase(probed.base);
        setApiMode('sqlite-api');
        setAiLiveConfigured(probed.health.aiLiveConfigured);
        try {
          if (getAuthToken()) {
            try {
              const me = await apiFetch<{ user: UserProfile }>(probed.base, '/api/auth/me');
              if (active) setCurrentUser(me.user);
            } catch {
              setAuthToken(null);
            }
          }
          await loadFromApi(probed.base, initialCity);
          return;
        } catch {
          // fallback cleanly if bootstrap fails
        }
      }
      const snap = loadLocalSnapshot(initialCity);
      setUsers(snap.users);
      setDonations(snap.donations);
      setActivity(snap.activity);
      setNotifications(snap.notifications);
      setRatings(snap.ratings);
      setComplaints(snap.complaints);
      setStorageError(snap.storageError);
    })();
    return () => {
      active = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
    const nextHash = toHashRoute(page);
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCityChange = useCallback(async (nextCity: CityId) => {
    setSelectedCity(nextCity);
    saveSelectedCity(nextCity);
    setClaimTarget(null);
    setCampaignTarget(null);
    setPackageTarget(null);
    setVolunteerTarget(null);
    setSupporters(loadSupporters(nextCity));
    setVolunteerInterests(loadVolunteerInterests(nextCity));
    const nextLabel = getCityConfig(nextCity).label;

    if (apiBase !== null && apiMode === 'sqlite-api') {
      try {
        const boot = await loadFromApi(apiBase, nextCity);
        if (currentUser && currentUser.role !== 'admin' && !boot.users.some((u) => u.id === currentUser.id)) {
          setAuthToken(null);
          setCurrentUser(null);
        }
      } catch {
        const snap = loadLocalSnapshot(nextCity);
        setUsers(snap.users);
        setDonations(snap.donations);
        setActivity(snap.activity);
        setNotifications(snap.notifications);
        setRatings(snap.ratings);
        setComplaints(snap.complaints);
        setStorageError(snap.storageError);
      }
    } else {
      const snap = loadLocalSnapshot(nextCity);
      setUsers(snap.users);
      setDonations(snap.donations);
      setActivity(snap.activity);
      setNotifications(snap.notifications);
      setRatings(snap.ratings);
      setComplaints(snap.complaints);
      setStorageError(snap.storageError);
      if (currentUser && currentUser.role !== 'admin') {
        const matchingRoleUser =
          snap.users.find((u) => u.role === currentUser.role && u.verificationStatus === 'verified') ||
          snap.users.find((u) => u.role === currentUser.role) ||
          null;
        setCurrentUser(matchingRoleUser);
      }
    }

    if (currentPage.name === 'detail') {
      navigate({ name: 'find' });
    }
    addToast(`Switched to ${nextLabel} sample data (not a live network).`, 'info');
  }, [apiBase, apiMode, loadFromApi, currentUser, currentPage.name, navigate, addToast]);

  const persistLocal = useCallback(
    (patch: Partial<{ users: UserProfile[]; donations: Donation[]; activity: ActivityEvent[]; notifications: NotificationItem[]; ratings: RatingItem[]; complaints: ComplaintItem[] }>) => {
      const nextUsers = patch.users ?? users;
      const nextDonations = patch.donations ?? donations;
      const nextActivity = patch.activity ?? activity;
      const nextNotifs = patch.notifications ?? notifications;
      const nextRatings = patch.ratings ?? ratings;
      const nextComplaints = patch.complaints ?? complaints;
      setUsers(nextUsers);
      setDonations(nextDonations);
      setActivity(nextActivity);
      setNotifications(nextNotifs);
      setRatings(nextRatings);
      setComplaints(nextComplaints);
      const err = saveLocalSnapshot({
        users: nextUsers,
        donations: nextDonations,
        activity: nextActivity,
        notifications: nextNotifs,
        ratings: nextRatings,
        complaints: nextComplaints,
      }, selectedCity);
      setStorageError(err);
    },
    [users, donations, activity, notifications, ratings, complaints, selectedCity]
  );

  /* Auth handlers */
  const handleLogin = useCallback(async (email: string, password: string) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      const res = await apiFetch<{ token: string; user: UserProfile }>(apiBase, '/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAuthToken(res.token);
      setCurrentUser(res.user);
      await loadFromApi(apiBase);
      addToast(`Signed in as ${res.user.orgName} (${res.user.role}).`, 'success');
      navigate(res.user.role === 'admin' ? { name: 'admin-dashboard' } : res.user.role === 'ngo' ? { name: 'ngo-dashboard' } : { name: 'donor-dashboard' });
      return;
    }
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found || (DEMO_PASSWORDS[found.email] && DEMO_PASSWORDS[found.email] !== password)) {
      throw new Error('Invalid demo credentials. Click any quick demo card to sign in.');
    }
    setCurrentUser(found);
    addToast(`Switched to ${found.orgName} (${found.role} demo mode).`, 'success');
    navigate(found.role === 'admin' ? { name: 'admin-dashboard' } : found.role === 'ngo' ? { name: 'ngo-dashboard' } : { name: 'donor-dashboard' });
  }, [apiBase, apiMode, loadFromApi, users, addToast, navigate]);

  const handleRegister = useCallback(async (payload: { email: string; password: string; role: 'donor' | 'ngo'; name: string; orgName: string; phone: string; area: string; capacityKg?: number }) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      const res = await apiFetch<{ token: string; user: UserProfile }>(apiBase, '/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...payload, city: selectedCity, lat: getCityConfig(selectedCity).center.lat, lng: getCityConfig(selectedCity).center.lng }),
      });
      setAuthToken(res.token);
      setCurrentUser(res.user);
      await loadFromApi(apiBase, selectedCity);
      addToast(`Account created for ${res.user.orgName} (Unverified until admin review).`, 'info');
      navigate(payload.role === 'ngo' ? { name: 'ngo-dashboard' } : { name: 'donor-dashboard' });
      return;
    }
    const id = `u-${Date.now()}`;
    const newUser: UserProfile = {
      id, email: payload.email.toLowerCase(), role: payload.role, city: selectedCity, name: payload.name,
      orgName: payload.orgName, orgType: payload.role === 'ngo' ? 'NGO / Shelter' : 'Restaurant / Canteen',
      phone: payload.phone, area: payload.area, address: payload.area,
      location: getCityConfig(selectedCity).center, verificationStatus: 'unverified',
      verificationNote: 'New registration — awaiting admin verification',
      capacityKg: payload.capacityKg || 0, requiredQuantityKg: payload.role === 'ngo' ? 20 : 0,
      dietaryPrefs: ['vegetarian', 'vegan', 'bakery'], pickupAvailable: true, maxDistanceKm: 10,
      ratingAvg: 0, ratingCount: 0, suspended: false, createdAt: new Date().toISOString(), isDemo: false,
    };
    const notif: NotificationItem = {
      id: `n-${Date.now()}`, audience: 'admin', category: 'trust', level: 'info',
      title: 'New account awaiting verification', message: `${newUser.orgName} (${newUser.role}) registered as Unverified.`,
      timestamp: new Date().toISOString(), read: false,
    };
    persistLocal({ users: [newUser, ...users], notifications: [notif, ...notifications] });
    setCurrentUser(newUser);
    addToast(`Registered ${newUser.orgName} (Unverified until admin review).`, 'info');
    navigate(payload.role === 'ngo' ? { name: 'ngo-dashboard' } : { name: 'donor-dashboard' });
  }, [apiBase, apiMode, loadFromApi, users, notifications, persistLocal, addToast, navigate, selectedCity]);

  const handleLogout = useCallback(async () => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      try { await apiFetch(apiBase, '/api/auth/logout', { method: 'POST' }); } catch {}
    }
    setAuthToken(null);
    setCurrentUser(null);
    if (apiBase !== null && apiMode === 'sqlite-api') {
      await loadFromApi(apiBase, selectedCity);
    }
    addToast('Signed out.', 'info');
    navigate({ name: 'home' });
  }, [apiBase, apiMode, loadFromApi, addToast, navigate, selectedCity]);

  /* Donation handlers */
  const handleAddDonation = useCallback(async (input: NewDonationInput): Promise<Donation> => {
    const cityCfg = getCityConfig(selectedCity);
    if (apiBase !== null && apiMode === 'sqlite-api') {
      const res = await apiFetch<{ donation: Donation }>(apiBase, '/api/donations', {
        method: 'POST',
        body: JSON.stringify({ ...input, city: selectedCity }),
      });
      await loadFromApi(apiBase, selectedCity);
      addToast(`Posted ${res.donation.code}: "${res.donation.title}".`, 'success');
      return res.donation;
    }
    const id = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const code = `${cityCfg.codePrefix}-${101 + donations.length}`;
    const nowIso = new Date().toISOString();
    const created: Donation = {
      id, code, ...input, city: selectedCity,
      donorId: currentUser?.id,
      donorVerification: currentUser?.verificationStatus || 'unverified',
      status: 'available', lifecycleStatus: 'listed',
      lifecycleHistory: [{ step: 'listed', label: 'Food listed', actor: input.donorName, note: `Posted ${input.servings} meals (${input.weightKg} kg).`, timestamp: nowIso }],
      createdAt: nowIso, image: CATEGORY_IMAGE_MAP[input.category], isDemo: false,
    };
    const urgent = isUrgentPriority(created);
    persistLocal({
      donations: [created, ...donations],
      activity: [{ id: `act-${Date.now()}`, type: 'posted', donationId: id, title: created.title, actor: created.donorName, servings: created.servings, timestamp: nowIso }, ...activity],
      notifications: [{ id: `n-${Date.now()}`, audience: 'ngo', category: urgent ? 'urgent' : 'posts', level: urgent ? 'warning' : 'success', title: urgent ? `PICKUP SOON: ${code} posted` : `New listing: ${code}`, message: `${created.donorName} listed ${created.servings} meals (${created.weightKg} kg) in ${cityCfg.label} — ${created.pickupArea}.`, donationId: id, timestamp: nowIso, read: false }, ...notifications],
    });
    addToast(`Posted ${code} in ${cityCfg.label}: "${created.title}".`, 'success');
    return created;
  }, [apiBase, apiMode, loadFromApi, donations, activity, notifications, currentUser, persistLocal, addToast, selectedCity]);

  const handleConfirmClaim = useCallback(async (donationId: string, claimInfo: ClaimInfo) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      try {
        await apiFetch(apiBase, `/api/donations/${encodeURIComponent(donationId)}/claim`, {
          method: 'POST',
          body: JSON.stringify(claimInfo),
        });
        await loadFromApi(apiBase);
        setClaimTarget(null);
        addToast('Donation accepted! Contact details & pickup OTP unlocked.', 'success');
        navigate({ name: 'detail', id: donationId });
      } catch (err) {
        addToast(err instanceof Error ? err.message : 'Claim failed.', 'error');
      }
      return;
    }
    const target = donations.find((d) => d.id === donationId);
    if (!target) return;
    const nowIso = claimInfo.claimedAt;
    const nextDonations = donations.map((d) =>
      d.id === donationId
        ? {
            ...d,
            status: 'claimed' as const,
            lifecycleStatus: 'accepted' as LifecycleStatus,
            claim: { ...claimInfo, ngoId: currentUser?.id },
            lifecycleHistory: [
              ...d.lifecycleHistory,
              { step: 'accepted' as LifecycleStatus, label: 'Donation accepted', actor: claimInfo.organizationName, note: 'Accepted with demo pickup OTP issued.', timestamp: nowIso },
            ],
          }
        : d
    );
    persistLocal({
      donations: nextDonations,
      activity: [{ id: `ac-${Date.now()}`, type: 'claimed', donationId, title: target.title, actor: claimInfo.organizationName, servings: target.servings, timestamp: nowIso }, ...activity],
      notifications: [{ id: `nc-${Date.now()}`, audience: 'all', category: 'claims', level: 'warning', title: `Demo handoff code ready (${target.code})`, message: `Sample alert (no real SMS sent): claimed by ${claimInfo.organizationName}. 6-digit demo pickup code generated.`, donationId, timestamp: nowIso, read: false }, ...notifications],
    });
    setClaimTarget(null);
    addToast(`${target.code} claimed! Contact details & demo handoff code unlocked.`, 'success');
    navigate({ name: 'detail', id: donationId });
  }, [apiBase, apiMode, loadFromApi, donations, activity, notifications, currentUser, persistLocal, addToast, navigate]);

  const handleVerifyOtp = useCallback(async (donationId: string, enteredOtp: string): Promise<boolean> => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      try {
        await apiFetch(apiBase, `/api/donations/${encodeURIComponent(donationId)}/verify-otp`, {
          method: 'POST',
          body: JSON.stringify({ otp: enteredOtp }),
        });
        await loadFromApi(apiBase);
        addToast('Pickup OTP verified! Status moved to Food picked up.', 'success');
        return true;
      } catch {
        return false;
      }
    }
    const target = donations.find((d) => d.id === donationId);
    if (!target?.claim || target.claim.pickupOtp !== enteredOtp) return false;
    const nowIso = new Date().toISOString();
    const nextDonations = donations.map((d) =>
      d.id === donationId && d.claim
        ? {
            ...d,
            lifecycleStatus: 'picked_up' as LifecycleStatus,
            claim: { ...d.claim, otpVerified: true, verifiedAt: nowIso },
            lifecycleHistory: [...d.lifecycleHistory, { step: 'picked_up' as LifecycleStatus, label: 'Food picked up', actor: d.claim.organizationName, note: 'Pickup OTP verified on handoff.', timestamp: nowIso }],
          }
        : d
    );
    persistLocal({
      donations: nextDonations,
      activity: [{ id: `av-${Date.now()}`, type: 'verified', donationId, title: target.title, actor: target.claim.organizationName, servings: target.servings, timestamp: nowIso }, ...activity],
      notifications: [{ id: `nv-${Date.now()}`, audience: 'all', category: 'claims', level: 'success', title: `OTP verified: ${target.code}`, message: `${target.claim.organizationName} confirmed physical pickup handoff.`, donationId, timestamp: nowIso, read: false }, ...notifications],
    });
    addToast(`${target.code} OTP verified! Food marked picked up.`, 'success');
    return true;
  }, [apiBase, apiMode, loadFromApi, donations, activity, notifications, persistLocal, addToast]);

  const handleAdvanceLifecycle = useCallback(async (donationId: string, step: LifecycleStatus, note?: string, partner?: string) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      await apiFetch(apiBase, `/api/donations/${encodeURIComponent(donationId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ step, note, actor: currentUser?.orgName || 'Ops Console', pickupPartnerName: partner }),
      });
      await loadFromApi(apiBase);
      addToast(`Lifecycle updated: ${LIFECYCLE_STEPS.find((s) => s.key === step)?.label}.`, 'success');
      return;
    }
    const nowIso = new Date().toISOString();
    const label = LIFECYCLE_STEPS.find((s) => s.key === step)?.label || step;
    const target = donations.find((d) => d.id === donationId);
    if (!target) return;
    persistLocal({
      donations: donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              lifecycleStatus: step,
              claim: d.claim && partner ? { ...d.claim, pickupPartnerName: partner } : d.claim,
              lifecycleHistory: [...d.lifecycleHistory, { step, label, actor: currentUser?.orgName || 'Ops Console', note, timestamp: nowIso }],
            }
          : d
      ),
      activity: [{ id: `as-${Date.now()}`, type: 'status', donationId, title: `${target.code}: ${label}`, actor: currentUser?.orgName || 'Ops Console', servings: target.servings, timestamp: nowIso }, ...activity],
      notifications: [{ id: `ns-${Date.now()}`, audience: 'all', category: 'lifecycle', level: 'info', title: `${target.code}: ${label}`, message: note || 'Simulated tracking update.', donationId, timestamp: nowIso, read: false }, ...notifications],
    });
    addToast(`Status updated: ${label}.`, 'success');
  }, [apiBase, apiMode, loadFromApi, donations, activity, notifications, currentUser, persistLocal, addToast]);

  const handleUpdateNgoProfile = useCallback(async (userId: string, patch: Partial<UserProfile>) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      if (!currentUser) {
        addToast('Sign in as this NGO to update profile on the SQLite backend.', 'info');
        return;
      }
      const res = await apiFetch<{ user: UserProfile }>(apiBase, `/api/users/${encodeURIComponent(userId)}/profile`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      if (currentUser.id === userId) setCurrentUser(res.user);
      await loadFromApi(apiBase);
      addToast('Capacity & matching preferences updated.', 'success');
      return;
    }
    const nextUsers = users.map((u) => (u.id === userId ? { ...u, ...patch } : u));
    persistLocal({ users: nextUsers });
    if (currentUser?.id === userId) setCurrentUser({ ...currentUser, ...patch });
    addToast('NGO capacity & dietary preferences saved.', 'success');
  }, [apiBase, apiMode, loadFromApi, currentUser, users, persistLocal, addToast]);

  const handleVerifyUser = useCallback(async (userId: string, status: VerificationStatus, suspended?: boolean) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      try {
        await apiFetch(apiBase, `/api/admin/users/${encodeURIComponent(userId)}/verify`, {
          method: 'PATCH',
          body: JSON.stringify({ status, suspended }),
        });
        await loadFromApi(apiBase);
        addToast(`Organization status updated to ${status}.`, 'success');
      } catch (err) {
        addToast(err instanceof Error ? err.message : 'Admin login required.', 'error');
      }
      return;
    }
    const nextUsers = users.map((u) =>
      u.id === userId ? { ...u, verificationStatus: status, suspended: suspended ?? u.suspended } : u
    );
    const nextDonations = donations.map((d) =>
      d.donorId === userId ? { ...d, donorVerification: status } : d
    );
    persistLocal({ users: nextUsers, donations: nextDonations });
    addToast(`Verification status updated to ${status}.`, 'success');
  }, [apiBase, apiMode, loadFromApi, users, donations, persistLocal, addToast]);

  const handleSubmitRating = useCallback(async (payload: { donationId: string; donationCode: string; toOrgId?: string; toOrgName: string; score: number; comment: string }) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      await apiFetch(apiBase, '/api/ratings', { method: 'POST', body: JSON.stringify(payload) });
      await loadFromApi(apiBase);
      addToast('Thanks for submitting feedback!', 'success');
      return;
    }
    const item: RatingItem = {
      id: `r-${Date.now()}`, ...payload,
      fromName: currentUser?.orgName || 'Community Member',
      fromRole: currentUser?.role || 'ngo',
      createdAt: new Date().toISOString(),
    };
    persistLocal({ ratings: [item, ...ratings] });
    addToast('Feedback saved.', 'success');
  }, [apiBase, apiMode, loadFromApi, currentUser, ratings, persistLocal, addToast]);

  const handleSubmitComplaint = useCallback(async (payload: { donationId: string; donationCode: string; targetOrgName: string; reason: string; details: string }) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      await apiFetch(apiBase, '/api/complaints', { method: 'POST', body: JSON.stringify(payload) });
      await loadFromApi(apiBase);
      addToast('Report submitted to Admin queue.', 'info');
      return;
    }
    const item: ComplaintItem = {
      id: `cmp-${Date.now()}`, ...payload,
      reporterName: currentUser?.orgName || 'Community Member',
      reporterRole: currentUser?.role || 'ngo',
      status: 'open', createdAt: new Date().toISOString(),
    };
    persistLocal({
      complaints: [item, ...complaints],
      notifications: [{ id: `ncmp-${Date.now()}`, audience: 'admin', category: 'trust', level: 'danger', title: 'New report submitted', message: `Complaint on ${payload.targetOrgName}: ${payload.reason}.`, donationId: payload.donationId, timestamp: item.createdAt, read: false }, ...notifications],
    });
    addToast('Report filed for Admin review.', 'info');
  }, [apiBase, apiMode, loadFromApi, currentUser, complaints, notifications, persistLocal, addToast]);

  const handleUpdateComplaint = useCallback(async (id: string, status: ComplaintItem['status'], note: string) => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      try {
        await apiFetch(apiBase, `/api/admin/complaints/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status, adminNote: note }),
        });
        await loadFromApi(apiBase);
        addToast(`Complaint marked ${status}.`, 'success');
      } catch (err) {
        addToast(err instanceof Error ? err.message : 'Admin login required.', 'error');
      }
      return;
    }
    persistLocal({
      complaints: complaints.map((c) => (c.id === id ? { ...c, status, adminNote: note } : c)),
    });
    addToast(`Complaint marked ${status}.`, 'success');
  }, [apiBase, apiMode, loadFromApi, complaints, persistLocal, addToast]);

  const handleMarkAllRead = useCallback(async () => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      await apiFetch(apiBase, '/api/notifications/mark-read', { method: 'POST' });
      await loadFromApi(apiBase);
      return;
    }
    persistLocal({ notifications: notifications.map((n) => ({ ...n, read: true })) });
  }, [apiBase, apiMode, loadFromApi, notifications, persistLocal]);

  const handleClearNotifications = useCallback(async () => {
    if (apiBase !== null && apiMode === 'sqlite-api') {
      await apiFetch(apiBase, '/api/notifications', { method: 'DELETE' });
      await loadFromApi(apiBase);
      addToast('Simulated alert log cleared.', 'info');
      return;
    }
    persistLocal({ notifications: [] });
    addToast('Simulated alert log cleared.', 'info');
  }, [apiBase, apiMode, loadFromApi, persistLocal, addToast]);

  const handleRecordSupporterPreview = useCallback((entry: SupporterEntry) => {
    setSupporters((prev) => {
      const next = [entry, ...prev];
      saveSupporters(selectedCity, next);
      return next;
    });
    addToast(
      entry.recognitionMode === 'private'
        ? 'Demo donation preview saved privately (no payment collected).'
        : 'Demo preview saved — appears only on Optional Featured Recognition.',
      'success'
    );
  }, [selectedCity, addToast]);

  const handleRemoveSupporterPreview = useCallback((id: string) => {
    setSupporters((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveSupporters(selectedCity, next);
      return next;
    });
    addToast('Preview entry removed from Featured Recognition.', 'info');
  }, [selectedCity, addToast]);

  const handleRecordVolunteerInterest = useCallback((entry: VolunteerInterest) => {
    setVolunteerInterests((prev) => {
      const next = [entry, ...prev];
      saveVolunteerInterests(selectedCity, next);
      return next;
    });
    addToast('Volunteer interest preview saved locally (no email/SMS sent).', 'success');
  }, [selectedCity, addToast]);

  const handleQuickDonate = useCallback(() => {
    const moneyCampaign = createCityCampaigns(selectedCity).find((c) => c.category === 'money_donations');
    if (moneyCampaign) {
      setPackageTarget(null);
      setCampaignSubMode('default');
      setCampaignTarget(moneyCampaign);
    }
  }, [selectedCity]);

  const handleResetDemo = useCallback(async () => {
    const cityLabel = getCityConfig(selectedCity).label;
    setSupporters(resetSupporters(selectedCity));
    setVolunteerInterests(resetVolunteerInterests(selectedCity));
    setCampaignTarget(null);
    setPackageTarget(null);
    setVolunteerTarget(null);
    if (apiBase !== null && apiMode === 'sqlite-api') {
      try {
        await apiFetch(apiBase, '/api/demo/reset', {
          method: 'POST',
          body: JSON.stringify({ city: selectedCity }),
        });
        setAuthToken(null);
        setCurrentUser(null);
        await loadFromApi(apiBase, selectedCity);
        setResetOpen(false);
        addToast(`SAATH demo data reset for ${cityLabel}.`, 'info');
        if (currentPage.name === 'detail') navigate({ name: 'find' });
        return;
      } catch {
        // Fall through to client-side demo reset if local API proxy blocks or fails
      }
    }
    const fresh = resetLocalSnapshot(selectedCity);
    setUsers(fresh.users);
    setDonations(fresh.donations);
    setActivity(fresh.activity);
    setNotifications(fresh.notifications);
    setRatings(fresh.ratings);
    setComplaints(fresh.complaints);
    setStorageError(fresh.storageError);
    setCurrentUser(null);
    setResetOpen(false);
    addToast(`${cityLabel} demo campaigns, supporters, volunteer previews, and food listings restored.`, 'info');
    if (currentPage.name === 'detail') navigate({ name: 'find' });
  }, [apiBase, apiMode, loadFromApi, addToast, currentPage.name, navigate, selectedCity]);

  const cityConfig = getCityConfig(selectedCity);

  const availableCount = useMemo(
    () => donations.filter((d) => getEffectiveStatus(d) === 'available').length,
    [donations]
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const detailDonation =
    currentPage.name === 'detail'
      ? donations.find((d) => d.id === currentPage.id)
      : undefined;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <Navbar
        currentPage={currentPage}
        currentUser={currentUser}
        selectedCity={selectedCity}
        availableCount={availableCount}
        unreadNotifications={unreadNotifications}
        apiMode={apiMode}
        onCityChange={handleCityChange}
        onNavigate={navigate}
        onQuickDonate={handleQuickDonate}
        onOpenNotifications={() => setNotifOpen(true)}
        onOpenReset={() => setResetOpen(true)}
      />

      <main id="main-content" className="main-content">
        {currentPage.name === 'home' && (
          <HomePage
            selectedCity={selectedCity}
            donations={donations}
            users={users}
            supporters={supporters}
            volunteerInterests={volunteerInterests}
            onCityChange={handleCityChange}
            onNavigate={navigate}
            onQuickDonate={handleQuickDonate}
            onOpenCampaignSupport={(cmp, mode = 'default') => {
              setPackageTarget(null);
              setCampaignSubMode(mode);
              setCampaignTarget(cmp);
            }}
            onOpenPackageSupport={(pkg) => {
              setCampaignTarget(null);
              setCampaignSubMode('default');
              setPackageTarget(pkg);
            }}
            onOpenVolunteerModal={setVolunteerTarget}
          />
        )}
        {currentPage.name === 'campaigns' && (
          <CampaignsPage
            key={`${selectedCity}-${currentPage.initialCategory ?? 'all'}`}
            selectedCity={selectedCity}
            initialCategory={currentPage.initialCategory}
            onCityChange={handleCityChange}
            onNavigate={navigate}
            onOpenCampaignSupport={(cmp, mode = 'default') => {
              setPackageTarget(null);
              setCampaignSubMode(mode);
              setCampaignTarget(cmp);
            }}
            onOpenPackageSupport={(pkg) => {
              setCampaignTarget(null);
              setCampaignSubMode('default');
              setPackageTarget(pkg);
            }}
          />
        )}
        {currentPage.name === 'featured-recognition' && (
          <FeaturedRecognitionPage
            selectedCity={selectedCity}
            supporters={supporters}
            onNavigate={navigate}
            onQuickDonate={handleQuickDonate}
            onRemovePreview={handleRemoveSupporterPreview}
          />
        )}
        {currentPage.name === 'campaign-detail' && (
          <CampaignDetailPage
            key={`${selectedCity}-${currentPage.id}`}
            campaignId={currentPage.id}
            selectedCity={selectedCity}
            onNavigate={navigate}
            onOpenCampaignSupport={(cmp, mode = 'default') => {
              setPackageTarget(null);
              setCampaignSubMode(mode);
              setCampaignTarget(cmp);
            }}
          />
        )}
        {currentPage.name === 'volunteer' && (
          <VolunteerPage
            selectedCity={selectedCity}
            savedInterests={volunteerInterests}
            onOpenVolunteerModal={setVolunteerTarget}
          />
        )}
        {currentPage.name === 'find' && (
          <FindFoodPage
            selectedCity={selectedCity}
            donations={donations}
            storageError={storageError}
            onCityChange={handleCityChange}
            onNavigate={navigate}
            onClaim={setClaimTarget}
            onOpenReset={() => setResetOpen(true)}
          />
        )}
        {currentPage.name === 'donate' && (
          <DonateFoodPage
            selectedCity={selectedCity}
            currentUser={currentUser}
            users={users}
            apiBase={apiBase}
            aiLiveConfigured={aiLiveConfigured}
            onAddDonation={handleAddDonation}
            onNavigate={navigate}
          />
        )}
        {currentPage.name === 'routes' && (
          <RouteOptimizerPage
            key={selectedCity}
            selectedCity={selectedCity}
            donations={donations}
            users={users}
            currentUser={currentUser}
            onNavigate={navigate}
            onOpenReset={() => setResetOpen(true)}
          />
        )}
        {currentPage.name === 'donor-dashboard' && (
          <DonorDashboardPage
            selectedCity={selectedCity}
            currentUser={currentUser}
            donations={donations}
            users={users}
            ratings={ratings}
            onNavigate={navigate}
          />
        )}
        {currentPage.name === 'ngo-dashboard' && (
          <NgoDashboardPage
            key={selectedCity}
            selectedCity={selectedCity}
            currentUser={currentUser}
            donations={donations}
            users={users}
            onCityChange={handleCityChange}
            onNavigate={navigate}
            onClaim={setClaimTarget}
            onOpenReset={() => setResetOpen(true)}
            onUpdateNgoProfile={handleUpdateNgoProfile}
          />
        )}
        {currentPage.name === 'admin-dashboard' && (
          <AdminDashboardPage
            selectedCity={selectedCity}
            currentUser={currentUser}
            users={users}
            donations={donations}
            complaints={complaints}
            onNavigate={navigate}
            onVerifyUser={handleVerifyUser}
            onUpdateComplaint={handleUpdateComplaint}
          />
        )}
        {currentPage.name === 'auth' && (
          <AuthPage
            key={selectedCity}
            selectedCity={selectedCity}
            currentUser={currentUser}
            users={users}
            apiMode={apiMode}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onLogout={handleLogout}
            onNavigate={navigate}
          />
        )}
        {currentPage.name === 'detail' && (
          <DonationDetailPage
            donation={detailDonation}
            users={users}
            currentUser={currentUser}
            onNavigate={navigate}
            onClaim={setClaimTarget}
            onVerifyOtp={handleVerifyOtp}
            onAdvanceLifecycle={handleAdvanceLifecycle}
            onSubmitRating={handleSubmitRating}
            onSubmitComplaint={handleSubmitComplaint}
            onToast={addToast}
          />
        )}
        {currentPage.name === 'impact' && (
          <ImpactDashboardPage
            selectedCity={selectedCity}
            donations={donations}
            users={users}
            supporters={supporters}
            volunteerInterests={volunteerInterests}
            activity={activity}
            notifications={notifications}
            apiMode={apiMode}
            onNavigate={navigate}
            onOpenNotifications={() => setNotifOpen(true)}
            onOpenReset={() => setResetOpen(true)}
          />
        )}
      </main>

      <Footer
        cityLabel={cityConfig.label}
        onNavigate={navigate}
        onQuickDonate={handleQuickDonate}
        onOpenReset={() => setResetOpen(true)}
      />

      <NotificationDrawer
        open={notifOpen}
        cityLabel={cityConfig.label}
        notifications={notifications}
        onClose={() => setNotifOpen(false)}
        onMarkAllRead={handleMarkAllRead}
        onClearLog={handleClearNotifications}
        onSelectDonation={(id) => navigate({ name: 'detail', id })}
      />

      <ClaimModal
        donation={claimTarget}
        onClose={() => setClaimTarget(null)}
        onConfirmClaim={handleConfirmClaim}
      />

      {(campaignTarget || packageTarget) && (
        <CampaignSupportModal
          key={`${selectedCity}-${campaignTarget?.id ?? ''}-${packageTarget?.id ?? ''}-${campaignSubMode}`}
          campaign={campaignTarget}
          pkg={packageTarget}
          initialMode={campaignSubMode}
          selectedCity={selectedCity}
          onClose={() => {
            setCampaignTarget(null);
            setPackageTarget(null);
          }}
          onNavigate={navigate}
          onRecordPreview={handleRecordSupporterPreview}
        />
      )}

      {volunteerTarget && (
        <VolunteerModal
          key={`${selectedCity}-${volunteerTarget.id}`}
          opportunity={volunteerTarget}
          selectedCity={selectedCity}
          onClose={() => setVolunteerTarget(null)}
          onSubmitInterest={handleRecordVolunteerInterest}
        />
      )}

      <ResetModal
        open={resetOpen}
        cityLabel={cityConfig.label}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
