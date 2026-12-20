import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ActivityEvent,
  AppPage,
  ClaimInfo,
  Donation,
  NewDonationInput,
  NotificationItem,
} from './types';
import { CATEGORY_IMAGE_MAP } from './data/sampleData';
import { loadAppData, resetAppData, saveAppData } from './utils/storage';
import { getEffectiveStatus } from './utils/format';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ClaimModal } from './components/ClaimModal';
import { ResetModal } from './components/ResetModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { ToastContainer, type ToastItem } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { FindFoodPage } from './pages/FindFoodPage';
import { DonateFoodPage } from './pages/DonateFoodPage';
import { DonationDetailPage } from './pages/DonationDetailPage';
import { ImpactDashboardPage } from './pages/ImpactDashboardPage';

function parseHashRoute(hash: string): AppPage {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') return { name: 'home' };
  if (clean === 'find') return { name: 'find' };
  if (clean === 'donate') return { name: 'donate' };
  if (clean === 'impact') return { name: 'impact' };
  if (clean.startsWith('donation/')) {
    const id = decodeURIComponent(clean.slice('donation/'.length));
    if (id) return { name: 'detail', id };
  }
  return { name: 'home' };
}

function toHashRoute(page: AppPage): string {
  switch (page.name) {
    case 'home':
      return '#/';
    case 'find':
      return '#/find';
    case 'donate':
      return '#/donate';
    case 'impact':
      return '#/impact';
    case 'detail':
      return `#/donation/${encodeURIComponent(page.id)}`;
  }
}

export function App() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<AppPage>(() =>
    typeof window !== 'undefined'
      ? parseHashRoute(window.location.hash)
      : { name: 'home' }
  );
  const [claimTarget, setClaimTarget] = useState<Donation | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const result = loadAppData();
    setDonations(result.donations);
    setActivity(result.activity);
    setNotifications(result.notifications);
    setStorageError(result.storageError);
    if (result.recoveredFromCorruption) {
      addToast(
        'Saved demo data was unreadable and has been restored cleanly.',
        'info'
      );
    }
  }, [addToast]);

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
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const persist = useCallback(
    (
      nextDonations: Donation[],
      nextActivity: ActivityEvent[],
      nextNotifications: NotificationItem[]
    ) => {
      setDonations(nextDonations);
      setActivity(nextActivity);
      setNotifications(nextNotifications);
      const err = saveAppData(nextDonations, nextActivity, nextNotifications);
      setStorageError(err);
    },
    []
  );

  const handleAddDonation = useCallback(
    (input: NewDonationInput): string => {
      const id = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const nextNum = 101 + donations.length;
      const code = `FB-${nextNum}`;
      const nowIso = new Date().toISOString();
      const created: Donation = {
        id,
        code,
        ...input,
        status: 'available',
        createdAt: nowIso,
        image: CATEGORY_IMAGE_MAP[input.category],
        isDemo: false,
      };
      const event: ActivityEvent = {
        id: `act-post-${id}`,
        type: 'posted',
        donationId: id,
        title: created.title,
        actor: created.donorName,
        servings: created.servings,
        timestamp: nowIso,
      };
      const notif: NotificationItem = {
        id: `notif-post-${id}`,
        category: 'posts',
        level: 'success',
        title: 'New surplus posted',
        message: `${created.donorName} posted ${code} (${created.servings} servings) at ${created.pickupArea}.`,
        donationId: id,
        timestamp: nowIso,
        read: false,
      };
      persist([created, ...donations], [event, ...activity], [notif, ...notifications]);
      addToast(`Posted ${code}: "${created.title}".`, 'success');
      return id;
    },
    [donations, activity, notifications, persist, addToast]
  );

  const handleConfirmClaim = useCallback(
    (donationId: string, claimInfo: ClaimInfo) => {
      const target = donations.find((d) => d.id === donationId);
      if (!target) return;

      const nextDonations = donations.map((d) =>
        d.id === donationId
          ? { ...d, status: 'claimed' as const, claim: claimInfo }
          : d
      );
      const event: ActivityEvent = {
        id: `act-claim-${donationId}-${Date.now()}`,
        type: 'claimed',
        donationId,
        title: target.title,
        actor: claimInfo.organizationName,
        servings: target.servings,
        timestamp: claimInfo.claimedAt,
      };
      const notif: NotificationItem = {
        id: `notif-otp-${donationId}-${Date.now()}`,
        category: 'claims',
        level: 'warning',
        title: 'Pickup OTP issued (demo)',
        message: `[SIMULATED SMS] ${target.code} claimed by ${claimInfo.organizationName}. 6-digit OTP issued for physical handoff.`,
        donationId,
        timestamp: claimInfo.claimedAt,
        read: false,
      };
      persist(nextDonations, [event, ...activity], [notif, ...notifications]);
      setClaimTarget(null);
      addToast(
        `${target.code} claimed! Contact details & pickup OTP unlocked.`,
        'success'
      );
      navigate({ name: 'detail', id: donationId });
    },
    [donations, activity, notifications, persist, addToast, navigate]
  );

  const handleVerifyOtp = useCallback(
    (donationId: string, enteredOtp: string): boolean => {
      const target = donations.find((d) => d.id === donationId);
      if (!target || !target.claim) return false;
      if (target.claim.pickupOtp !== enteredOtp) return false;

      const nowIso = new Date().toISOString();
      const nextDonations = donations.map((d) =>
        d.id === donationId && d.claim
          ? {
              ...d,
              claim: {
                ...d.claim,
                otpVerified: true,
                verifiedAt: nowIso,
              },
            }
          : d
      );
      const event: ActivityEvent = {
        id: `act-verify-${donationId}-${Date.now()}`,
        type: 'verified',
        donationId,
        title: target.title,
        actor: target.claim.organizationName,
        servings: target.servings,
        timestamp: nowIso,
      };
      const notif: NotificationItem = {
        id: `notif-verify-${donationId}-${Date.now()}`,
        category: 'claims',
        level: 'success',
        title: 'Handoff OTP verified',
        message: `${target.code} pickup confirmed by ${target.claim.organizationName}. ${target.servings} servings logged as verified handoff (demo).`,
        donationId,
        timestamp: nowIso,
        read: false,
      };
      persist(nextDonations, [event, ...activity], [notif, ...notifications]);
      addToast(`${target.code} pickup OTP verified! Handoff complete.`, 'success');
      return true;
    },
    [donations, activity, notifications, persist, addToast]
  );

  const handleMarkAllRead = useCallback(() => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    persist(donations, activity, next);
  }, [donations, activity, notifications, persist]);

  const handleClearNotifications = useCallback(() => {
    persist(donations, activity, []);
    addToast('Notification log cleared.', 'info');
  }, [donations, activity, persist, addToast]);

  const handleResetDemo = useCallback(() => {
    const result = resetAppData();
    setDonations(result.donations);
    setActivity(result.activity);
    setNotifications(result.notifications);
    setStorageError(result.storageError);
    setResetOpen(false);
    setClaimTarget(null);
    addToast('Demo data, OTPs, and live log restored to defaults.', 'info');
    if (currentPage.name === 'detail') {
      navigate({ name: 'find' });
    }
  }, [addToast, currentPage.name, navigate]);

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
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar
        currentPage={currentPage}
        availableCount={availableCount}
        unreadNotifications={unreadNotifications}
        onNavigate={navigate}
        onOpenNotifications={() => setNotifOpen(true)}
        onOpenReset={() => setResetOpen(true)}
      />

      <main id="main-content" className="main-content">
        {currentPage.name === 'home' && (
          <HomePage
            donations={donations}
            notifications={notifications}
            onNavigate={navigate}
            onClaim={setClaimTarget}
            onOpenNotifications={() => setNotifOpen(true)}
          />
        )}
        {currentPage.name === 'find' && (
          <FindFoodPage
            donations={donations}
            storageError={storageError}
            onNavigate={navigate}
            onClaim={setClaimTarget}
          />
        )}
        {currentPage.name === 'donate' && (
          <DonateFoodPage
            onAddDonation={handleAddDonation}
            onNavigate={navigate}
          />
        )}
        {currentPage.name === 'detail' && (
          <DonationDetailPage
            donation={detailDonation}
            onNavigate={navigate}
            onClaim={setClaimTarget}
            onVerifyOtp={handleVerifyOtp}
            onToast={addToast}
          />
        )}
        {currentPage.name === 'impact' && (
          <ImpactDashboardPage
            donations={donations}
            activity={activity}
            notifications={notifications}
            onNavigate={navigate}
            onOpenNotifications={() => setNotifOpen(true)}
            onOpenReset={() => setResetOpen(true)}
          />
        )}
      </main>

      <Footer onNavigate={navigate} onOpenReset={() => setResetOpen(true)} />

      <NotificationDrawer
        open={notifOpen}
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

      <ResetModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
