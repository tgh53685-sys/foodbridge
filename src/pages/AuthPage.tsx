import React, { useState } from 'react';
import type { AppPage, CityId, UserProfile, UserRole } from '../types';
import { getCityConfig } from '../data/cities';
import { VerificationBadge } from '../components/VerificationBadge';
import { IconArrowRight, IconLogOut, IconShield, IconUser } from '../components/Icons';

interface AuthPageProps {
  selectedCity: CityId;
  currentUser: UserProfile | null;
  users: UserProfile[];
  apiMode: 'sqlite-api' | 'local-demo';
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (payload: {
    email: string;
    password: string;
    role: 'donor' | 'ngo';
    name: string;
    orgName: string;
    phone: string;
    area: string;
    capacityKg?: number;
  }) => Promise<void>;
  onLogout: () => Promise<void>;
  onNavigate: (page: AppPage) => void;
}

const DEFAULT_ROLE_PASSWORDS: Record<UserRole, string> = {
  donor: 'Donor@123',
  ngo: 'Ngo@1234',
  admin: 'Admin@123',
};

export const AuthPage: React.FC<AuthPageProps> = ({
  selectedCity,
  currentUser,
  users,
  apiMode,
  onLogin,
  onRegister,
  onLogout,
  onNavigate,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const demoDonor = users.find((u) => u.role === 'donor' && u.verificationStatus === 'verified') || users.find((u) => u.role === 'donor');
  const demoNgo = users.find((u) => u.role === 'ngo' && u.verificationStatus === 'verified') || users.find((u) => u.role === 'ngo');
  const demoAdmin = users.find((u) => u.role === 'admin');
  const demoCreds: Array<{ role: UserRole; label: string; email: string; pass: string; desc: string }> = [
    ...(demoDonor ? [{ role: 'donor' as UserRole, label: `Donor Demo (${cityConfig.label})`, email: demoDonor.email, pass: DEFAULT_ROLE_PASSWORDS.donor, desc: `${demoDonor.orgName} — ${demoDonor.area}` }] : []),
    ...(demoNgo ? [{ role: 'ngo' as UserRole, label: `NGO Demo (${cityConfig.label})`, email: demoNgo.email, pass: DEFAULT_ROLE_PASSWORDS.ngo, desc: `${demoNgo.orgName} (${demoNgo.capacityKg} kg cap.)` }] : []),
    ...(demoAdmin ? [{ role: 'admin' as UserRole, label: 'Admin Demo', email: demoAdmin.email, pass: DEFAULT_ROLE_PASSWORDS.admin, desc: 'FoodBridge Verification & Ops Desk' }] : []),
  ];

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regRole, setRegRole] = useState<'donor' | 'ngo'>('donor');
  const [regName, setRegName] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regArea, setRegArea] = useState(cityConfig.areas[0].label);
  const [regCapacity, setRegCapacity] = useState('40');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (tab === 'login') {
        await onLogin(email.trim(), password);
      } else {
        if (!email.includes('@') || password.length < 6 || !regOrg.trim()) {
          setError('Enter valid email, password (6+ chars), and organization name.');
          return;
        }
        await onRegister({
          email: email.trim(),
          password,
          role: regRole,
          name: regName.trim() || 'Coordinator',
          orgName: regOrg.trim(),
          phone: regPhone.trim() || 'Not provided',
          area: regArea.trim(),
          capacityKg: regRole === 'ngo' ? Number(regCapacity) || 40 : 0,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  if (currentUser) {
    const dest: AppPage =
      currentUser.role === 'admin'
        ? { name: 'admin-dashboard' }
        : currentUser.role === 'ngo'
        ? { name: 'ngo-dashboard' }
        : { name: 'donor-dashboard' };

    return (
      <div className="page-transition container" style={{ paddingBlock: '48px 72px' }}>
        <div className="card-panel" style={{ maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="state-panel-icon" style={{ width: 44, height: 44 }}>
                <IconUser size={22} />
              </div>
              <div>
                <h1 style={{ fontSize: '1.4rem' }}>{currentUser.orgName}</h1>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                  {currentUser.name} · {currentUser.role.toUpperCase()} · {currentUser.email}
                </div>
              </div>
            </div>
            <VerificationBadge status={currentUser.verificationStatus} />
          </div>

          <div className="detail-facts">
            <div className="fact-item"><span className="fact-label">Mode</span><span className="fact-value">{apiMode === 'sqlite-api' ? 'SQLite Live API' : 'Browser Demo Storage'}</span></div>
            <div className="fact-item"><span className="fact-label">Service area</span><span className="fact-value">{currentUser.area}</span></div>
            <div className="fact-item"><span className="fact-label">Rating</span><span className="fact-value">{currentUser.ratingCount ? `${currentUser.ratingAvg} ★ (${currentUser.ratingCount})` : 'No ratings yet'}</span></div>
            <div className="fact-item"><span className="fact-label">Status</span><span className="fact-value">{currentUser.verificationNote || currentUser.verificationStatus}</span></div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn--lime" onClick={() => onNavigate(dest)}>
              Open {currentUser.role} dashboard <IconArrowRight size={16} />
            </button>
            <button type="button" className="btn btn--secondary" onClick={onLogout}>
              <IconLogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-transition container" style={{ paddingBlock: '36px 72px' }}>
      <div className="donate-layout" style={{ gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 0.95fr)' }}>
        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <span className="section-kicker" style={{ marginBottom: 4 }}>Role-based access</span>
              <h1 style={{ fontSize: '1.7rem' }}>{tab === 'login' ? 'Sign in to FoodBridge' : 'Create an account'}</h1>
            </div>
            <span className={`mono-pill ${apiMode === 'sqlite-api' ? 'mono-pill--live' : ''}`}>
              {apiMode === 'sqlite-api' ? 'SQLITE AUTH' : 'LOCAL DEMO AUTH'}
            </span>
          </div>

          <div className="chip-bar">
            <button type="button" className={`filter-chip ${tab === 'login' ? 'is-active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>
              Sign in
            </button>
            <button type="button" className={`filter-chip ${tab === 'register' ? 'is-active' : ''}`} onClick={() => { setTab('register'); setError(''); }}>
              Register Donor / NGO
            </button>
          </div>

          {error && <div className="alert-banner alert-banner--error" style={{ marginBottom: 0 }}>{error}</div>}

          <div className="field">
            <label htmlFor="auth-email" className="field-label">Email</label>
            <input id="auth-email" type="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.org" required />
          </div>

          <div className="field">
            <label htmlFor="auth-password" className="field-label">Password</label>
            <input id="auth-password" type="password" className="field-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>

          {tab === 'register' && (
            <>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="reg-role" className="field-label">Account role</label>
                  <select id="reg-role" className="field-select" value={regRole} onChange={(e) => setRegRole(e.target.value as 'donor' | 'ngo')}>
                    <option value="donor">Food Donor (Restaurant / Canteen)</option>
                    <option value="ngo">NGO / Shelter</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="reg-name" className="field-label">Your name</label>
                  <input id="reg-name" type="text" className="field-input" value={regName} onChange={(e) => setRegName(e.target.value)} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="reg-org" className="field-label">Organization name *</label>
                  <input id="reg-org" type="text" className="field-input" value={regOrg} onChange={(e) => setRegOrg(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="reg-phone" className="field-label">Phone</label>
                  <input id="reg-phone" type="text" className="field-input" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="reg-area" className="field-label">Area / neighborhood</label>
                  <input id="reg-area" type="text" className="field-input" value={regArea} onChange={(e) => setRegArea(e.target.value)} />
                </div>
                {regRole === 'ngo' && (
                  <div className="field">
                    <label htmlFor="reg-cap" className="field-label">Intake capacity (kg)</label>
                    <input id="reg-cap" type="number" className="field-input" value={regCapacity} onChange={(e) => setRegCapacity(e.target.value)} />
                  </div>
                )}
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--orange-600)', fontWeight: 600 }}>
                New accounts always begin as <strong>Unverified</strong> until approved by an Admin.
              </p>
            </>
          )}

          <button type="submit" id="auth-submit-btn" className="btn btn--primary btn--lg btn--block" disabled={busy}>
            {busy ? 'Please wait...' : tab === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <aside className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <span className="section-kicker" style={{ marginBottom: 4 }}>Sample demo accounts</span>
            <h2 style={{ fontSize: '1.25rem' }}>Try Donor, NGO, or Admin</h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 4 }}>
              These are sample accounts created for the hackathon demo. Click any card below to sign in right away:
            </p>
          </div>

          <div className="matches-list">
            {demoCreds.map((c) => {
              const matchedUser = users.find((u) => u.email === c.email);
              return (
                <button
                  key={c.email}
                  type="button"
                  className="match-row"
                  style={{ cursor: 'pointer', width: '100%', textAlign: 'left' }}
                  onClick={async () => {
                    setEmail(c.email);
                    setPassword(c.pass);
                    setTab('login');
                    setBusy(true);
                    setError('');
                    try {
                      await onLogin(c.email, c.pass);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Login failed.');
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong>{c.label}</strong>
                      {matchedUser && <VerificationBadge status={matchedUser.verificationStatus} compact />}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 3 }}>{c.desc}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ink-muted)', marginTop: 3 }}>
                      {c.email} · {c.pass}
                    </div>
                  </div>
                  <IconArrowRight size={16} />
                </button>
              );
            })}
          </div>

          <div className="safety-banner" style={{ padding: 14 }}>
            <div className="safety-banner-icon" style={{ width: 32, height: 32 }}><IconShield size={15} /></div>
            <div>
              <h3 style={{ fontSize: 'var(--text-xs)' }}>Demo accounts only</h3>
              <p>These passwords are shown only so judges can explore each role. Do not enter real personal passwords here.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
