import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { analyzeFoodPhoto } from './ai.mjs';
import {
  isExpired,
  isUrgentDonation,
  matchNgosForDonation,
  optimizePickupRoute,
} from './algorithms.mjs';
import {
  hashPassword,
  hashToken,
  normalizeCity,
  openDatabase,
  rowToDonation,
  rowToUser,
  seedDatabase,
  SUPPORTED_CITIES,
  verifyPassword,
} from './db.mjs';

// Load simple .env values if present without adding dotenv dependency
const envPath = path.resolve('.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = val;
  }
}

const PORT = Number(process.env.PORT || 3001);
const db = openDatabase();

const LIFECYCLE_LABELS = {
  listed: 'Food listed',
  ngo_notified: 'NGO notified',
  accepted: 'Donation accepted',
  pickup_assigned: 'Pickup assigned',
  picked_up: 'Food picked up',
  delivered: 'Food delivered',
  completed: 'Donation completed',
};

const LIFECYCLE_ORDER = [
  'listed',
  'ngo_notified',
  'accepted',
  'pickup_assigned',
  'picked_up',
  'delivered',
  'completed',
];

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 8 * 1024 * 1024) {
        reject(new Error('Payload too large (8 MB limit)'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function getSessionUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  const th = hashToken(token);
  const row = db
    .prepare(
      `SELECT u.*, s.expires_at FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token_hash = ?`
    )
    .get(th);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(th);
    return null;
  }
  return rowToUser(row);
}

function addNotification(audience, category, level, title, message, donationId = null, city = 'bengaluru') {
  db.prepare(
    `INSERT INTO notifications (id, audience, category, level, title, message, donation_id, read_flag, created_at, city)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
  ).run(`n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, audience, category, level, title, message, donationId, new Date().toISOString(), normalizeCity(city));
}

function addActivity(type, donationId, title, actor, servings = null, city = 'bengaluru') {
  db.prepare(
    `INSERT INTO activity (id, type, donation_id, title, actor, servings, timestamp, city)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(`act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, type, donationId, title, actor, servings, new Date().toISOString(), normalizeCity(city));
}

function computeImpactFromDb(city = null) {
  const donations = (city
    ? db.prepare('SELECT * FROM donations WHERE city = ?').all(city)
    : db.prepare('SELECT * FROM donations').all()
  ).map((r) => rowToDonation(r, 'admin'));
  const users = (city
    ? db.prepare(`SELECT * FROM users WHERE city = ? OR city = 'all'`).all(city)
    : db.prepare('SELECT * FROM users').all()
  ).map(rowToUser);
  const totalDonations = donations.length;
  const completedList = donations.filter((d) => d.lifecycleStatus === 'completed' || d.lifecycleStatus === 'delivered');
  const claimedList = donations.filter((d) => d.status === 'claimed');
  const pendingList = donations.filter((d) => d.status === 'available' && !isExpired(d));
  const expiredList = donations.filter((d) => isExpired(d));
  const verifiedList = claimedList.filter((d) => d.claim?.otpVerified);
  const totalKgRedistributed = Math.round(claimedList.reduce((s, d) => s + d.weightKg, 0) * 10) / 10;
  const estimatedMealsServed = claimedList.reduce((s, d) => s + d.servings, 0);
  const co2PreventedKg = Math.round(totalKgRedistributed * 2.5 * 10) / 10; // EPA/FAO rough estimate: 2.5 kg CO2e per kg rescued food
  const waterSavedLiters = Math.round(totalKgRedistributed * 1000);
  const activeNgos = users.filter((u) => u.role === 'ngo' && !u.suspended).length;
  const activeDonors = users.filter((u) => u.role === 'donor' && !u.suspended).length;
  return {
    totalDonations,
    totalKgRedistributed,
    estimatedMealsServed,
    activeNgos,
    activeDonors,
    completedDonations: completedList.length,
    pendingDonations: pendingList.length,
    expiredDonations: expiredList.length,
    claimedDonations: claimedList.length,
    verifiedHandoffs: verifiedList.length,
    foodSavedKg: totalKgRedistributed,
    co2PreventedKg,
    waterSavedLiters,
    claimRate: totalDonations ? Math.round((claimedList.length / totalDonations) * 100) : 0,
    isDemo: donations.some((d) => d.isDemo),
  };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    });
    return res.end();
  }

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;
  const viewer = getSessionUser(req);
  const viewerRole = viewer?.role || 'guest';

  try {
    // 1. Health & mode check
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        mode: 'sqlite-api',
        aiLiveConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        aiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
        timestamp: new Date().toISOString(),
      });
    }

    // 2. Auth endpoints
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await parseBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const row = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(email);
      if (!row || !verifyPassword(password, row.password_hash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }
      if (row.suspended) {
        return sendJson(res, 403, { error: 'Account is suspended by platform admin.' });
      }
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * HOUR_MS).toISOString();
      db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
        hashToken(token), row.id, expiresAt
      );
      return sendJson(res, 200, { token, user: rowToUser(row) });
    }

    if (req.method === 'POST' && pathname === '/api/auth/register') {
      const body = await parseBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const role = body.role === 'ngo' ? 'ngo' : 'donor'; // self-signup cannot grant admin
      if (!email.includes('@') || password.length < 6) {
        return sendJson(res, 400, { error: 'Valid email and password (6+ chars) required.' });
      }
      if (db.prepare('SELECT 1 FROM users WHERE lower(email) = ?').get(email)) {
        return sendJson(res, 409, { error: 'An account with this email already exists.' });
      }
      const id = `u-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const nowIso = new Date().toISOString();
      const regCity = normalizeCity(body.city);
      db.prepare(
        `INSERT INTO users (id, email, password_hash, role, name, org_name, org_type, phone, area, address, lat, lng, verification_status, capacity_kg, required_quantity_kg, dietary_prefs_json, pickup_available, max_distance_km, created_at, is_demo, city)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unverified', ?, ?, ?, 1, 10, ?, 0, ?)`
      ).run(
        id,
        email,
        hashPassword(password),
        role,
        String(body.name || 'User').slice(0, 80),
        String(body.orgName || body.name || 'Organization').slice(0, 100),
        String(body.orgType || (role === 'ngo' ? 'NGO / Shelter' : 'Restaurant / Canteen')).slice(0, 60),
        String(body.phone || 'Not provided').slice(0, 40),
        String(body.area || 'Central District').slice(0, 80),
        String(body.address || body.area || 'Central District').slice(0, 160),
        Number(body.lat) || 12.9716,
        Number(body.lng) || 77.5946,
        role === 'ngo' ? Number(body.capacityKg) || 40 : 0,
        role === 'ngo' ? Number(body.requiredQuantityKg) || 20 : 0,
        JSON.stringify(Array.isArray(body.dietaryPrefs) ? body.dietaryPrefs : ['vegetarian', 'vegan', 'bakery']),
        nowIso,
        regCity
      );
      const user = rowToUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id));
      const token = crypto.randomBytes(32).toString('hex');
      db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
        hashToken(token), id, new Date(Date.now() + 7 * 24 * HOUR_MS).toISOString()
      );
      addNotification('admin', 'trust', 'info', 'New account registered', `${user.orgName} (${user.role}) registered as Unverified.`, null, regCity);
      return sendJson(res, 201, { token, user });
    }

    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      const auth = req.headers.authorization || '';
      if (auth.startsWith('Bearer ')) {
        db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(auth.slice(7).trim()));
      }
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname === '/api/auth/me') {
      if (!viewer) return sendJson(res, 401, { error: 'Not authenticated.' });
      return sendJson(res, 200, { user: viewer });
    }

    // 3. Bootstrap public state scoped by ?city=bengaluru|delhi|mumbai
    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      const city = normalizeCity(url.searchParams.get('city'));
      const donations = db
        .prepare('SELECT * FROM donations WHERE city = ? ORDER BY created_at DESC')
        .all(city)
        .map((r) => rowToDonation(r, viewerRole, viewer?.id || null));
      const allUsers = db.prepare(`SELECT * FROM users WHERE city = ? OR city = 'all' ORDER BY created_at DESC`).all(city).map((r) => {
        const u = rowToUser(r);
        if (viewerRole !== 'admin' && viewer?.id !== u.id) {
          return { ...u, email: 'private', phone: 'private' };
        }
        return u;
      });
      const notifications = db.prepare('SELECT * FROM notifications WHERE city = ? ORDER BY created_at DESC LIMIT 60').all(city).map((n) => ({
        id: n.id,
        audience: n.audience,
        category: n.category,
        level: n.level,
        title: n.title,
        message: n.message,
        donationId: n.donation_id || undefined,
        read: Boolean(n.read_flag),
        timestamp: n.created_at,
      }));
      const ratings = db.prepare('SELECT * FROM ratings WHERE city = ? ORDER BY created_at DESC').all(city).map((r) => ({
        id: r.id, donationId: r.donation_id, donationCode: r.donation_code, fromName: r.from_name,
        fromRole: r.from_role, toOrgId: r.to_org_id || undefined, toOrgName: r.to_org_name,
        score: r.score, comment: r.comment, createdAt: r.created_at,
      }));
      const complaints = (viewerRole === 'admin'
        ? db.prepare('SELECT * FROM complaints WHERE city = ? ORDER BY created_at DESC').all(city)
        : db.prepare('SELECT * FROM complaints WHERE city = ? ORDER BY created_at DESC LIMIT 10').all(city)
      ).map((c) => ({
        id: c.id, donationId: c.donation_id || undefined, donationCode: c.donation_code || undefined,
        reporterName: viewerRole === 'admin' ? c.reporter_name : 'Verified member',
        reporterRole: c.reporter_role, targetOrgName: c.target_org_name,
        reason: c.reason, details: c.details, status: c.status,
        adminNote: c.admin_note || undefined, createdAt: c.created_at,
      }));
      const activity = db.prepare('SELECT * FROM activity WHERE city = ? ORDER BY timestamp DESC LIMIT 40').all(city);
      return sendJson(res, 200, {
        city,
        donations,
        users: allUsers,
        notifications,
        ratings,
        complaints,
        activity,
        impact: computeImpactFromDb(city),
      });
    }

    // 4. AI Food Photo Analysis (server-side proxy; key never sent to browser)
    if (req.method === 'POST' && pathname === '/api/ai/analyze-food') {
      const body = await parseBody(req);
      const analysis = await analyzeFoodPhoto(body);
      return sendJson(res, 200, { analysis });
    }

    // 5. Smart NGO matching for a specific donation (same city only)
    const matchRoute = pathname.match(/^\/api\/donations\/([^/]+)\/matches$/);
    if (req.method === 'GET' && matchRoute) {
      const id = decodeURIComponent(matchRoute[1]);
      const row = db.prepare('SELECT * FROM donations WHERE id = ?').get(id);
      if (!row) return sendJson(res, 404, { error: 'Donation not found.' });
      const donCity = normalizeCity(row.city);
      const users = db.prepare(`SELECT * FROM users WHERE city = ?`).all(donCity).map(rowToUser);
      const matches = matchNgosForDonation(rowToDonation(row, 'admin'), users);
      return sendJson(res, 200, { matches });
    }

    // 6. Multi-stop Route Optimization
    if (req.method === 'POST' && pathname === '/api/routes/optimize') {
      const body = await parseBody(req);
      const ngoRow = db.prepare('SELECT * FROM users WHERE id = ? AND role = ?').get(String(body.ngoId || ''), 'ngo');
      if (!ngoRow) return sendJson(res, 400, { error: 'Valid NGO id required.' });
      const ids = Array.isArray(body.donationIds) ? body.donationIds.map(String) : [];
      const donations = ids
        .map((id) => db.prepare('SELECT * FROM donations WHERE id = ?').get(id))
        .filter(Boolean)
        .map((r) => rowToDonation(r, viewerRole, viewer?.id || null));
      const plan = optimizePickupRoute(rowToUser(ngoRow), donations);
      return sendJson(res, 200, { plan });
    }

    // 7. Create donation
    if (req.method === 'POST' && pathname === '/api/donations') {
      const body = await parseBody(req);
      if (!body.title || String(body.title).trim().length < 4) {
        return sendJson(res, 400, { error: 'Food title must be at least 4 characters.' });
      }
      if (!body.safetyConfirmed) {
        return sendJson(res, 400, { error: 'Safety handling confirmation is required.' });
      }
      if (new Date(body.deadline).getTime() <= Date.now()) {
        return sendJson(res, 400, { error: 'Safe distribution deadline must be in the future.' });
      }
      const id = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const donCity = normalizeCity(body.city);
      const existingCount = db.prepare('SELECT COUNT(*) as c FROM donations WHERE city = ?').get(donCity).c;
      const codePrefix = donCity === 'delhi' ? 'DL' : donCity === 'mumbai' ? 'MB' : 'FB';
      const code = `${codePrefix}-${101 + existingCount}`;
      const nowIso = new Date().toISOString();
      const catImg = {
        vegetarian: '/images/vegetarian.jpg',
        vegan: '/images/vegan.jpg',
        meat: '/images/meat.jpg',
        bakery: '/images/bakery.jpg',
      };
      const category = ['vegetarian', 'vegan', 'meat', 'bakery'].includes(body.category)
        ? body.category
        : 'vegetarian';
      const servings = Math.max(1, Math.min(2000, Math.round(Number(body.servings) || 20)));
      const weightKg = Math.max(0.5, Math.round((Number(body.weightKg) || servings * 0.42) * 10) / 10);
      const history = [
        {
          step: 'listed',
          label: 'Food listed',
          actor: String(body.donorName || viewer?.orgName || 'Donor'),
          note: `Posted ${servings} servings (~${weightKg} kg).`,
          timestamp: nowIso,
        },
      ];
      db.prepare(`
        INSERT INTO donations (
          id, code, donor_id, donor_name, donor_type, donor_contact, donor_verification,
          title, description, servings, weight_kg, quantity_label, category, veg_type,
          allergens_json, storage_req, prepared_at, pickup_window_start, deadline,
          pickup_area, pickup_address, lat, lng, safety_confirmed, status,
          lifecycle_status, lifecycle_history_json, claim_json, ai_analysis_json,
          image, photo_data_url, created_at, is_demo, city
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'available', 'listed', ?, NULL, ?, ?, ?, ?, 0, ?)
      `).run(
        id, code, viewer?.id || null,
        String(body.donorName || viewer?.orgName || 'Campus Donor').slice(0, 100),
        String(body.donorType || viewer?.orgType || 'College canteen').slice(0, 60),
        String(body.donorContact || viewer?.phone || 'Not provided').slice(0, 120),
        viewer?.verificationStatus || 'unverified',
        String(body.title).trim().slice(0, 120),
        String(body.description || '').trim().slice(0, 600),
        servings, weightKg,
        String(body.quantityLabel || `${servings} servings (~${weightKg} kg)`).slice(0, 80),
        category,
        String(body.vegType || (category === 'vegan' ? 'vegan' : category === 'meat' ? 'non-veg' : 'veg')),
        JSON.stringify(Array.isArray(body.allergens) ? body.allergens : []),
        String(body.storageReq || 'hot_holding'),
        body.preparedAt || nowIso,
        body.pickupWindowStart || nowIso,
        body.deadline,
        String(body.pickupArea || 'Central Area').slice(0, 100),
        String(body.pickupAddress || body.pickupArea || 'Central Area').slice(0, 180),
        Number(body.location?.lat) || (donCity === 'delhi' ? 28.6139 : donCity === 'mumbai' ? 19.076 : 12.9716),
        Number(body.location?.lng) || (donCity === 'delhi' ? 77.209 : donCity === 'mumbai' ? 72.8777 : 77.5946),
        JSON.stringify(history),
        body.aiAnalysis ? JSON.stringify(body.aiAnalysis) : null,
        catImg[category],
        typeof body.photoDataUrl === 'string' && body.photoDataUrl.startsWith('data:image/')
          ? body.photoDataUrl.slice(0, 450000)
          : null,
        nowIso,
        donCity
      );

      const created = rowToDonation(db.prepare('SELECT * FROM donations WHERE id = ?').get(id), 'admin');
      const urgent = isUrgentDonation(created);
      addActivity('posted', id, created.title, created.donorName, created.servings, donCity);
      addNotification(
        'ngo',
        urgent ? 'urgent' : 'posts',
        urgent ? 'warning' : 'success',
        urgent ? `PICKUP SOON: ${code} posted` : `New listing: ${code}`,
        `${created.donorName} listed ${created.servings} servings (${created.weightKg} kg) at ${created.pickupArea}.`,
        id,
        donCity
      );
      return sendJson(res, 201, { donation: rowToDonation(db.prepare('SELECT * FROM donations WHERE id = ?').get(id), viewerRole, viewer?.id || null) });
    }

    // 8. Claim donation + issue OTP
    const claimMatch = pathname.match(/^\/api\/donations\/([^/]+)\/claim$/);
    if (req.method === 'POST' && claimMatch) {
      const id = decodeURIComponent(claimMatch[1]);
      const row = db.prepare('SELECT * FROM donations WHERE id = ?').get(id);
      if (!row) return sendJson(res, 404, { error: 'Donation not found.' });
      const d = rowToDonation(row, 'admin');
      if (d.status === 'claimed') return sendJson(res, 409, { error: 'Donation already claimed.' });
      if (isExpired(d)) return sendJson(res, 400, { error: 'Cannot claim past safe distribution deadline.' });
      const body = await parseBody(req);
      const orgName = String(body.organizationName || viewer?.orgName || '').trim();
      const contact = String(body.contactDetails || viewer?.phone || '').trim();
      if (orgName.length < 2 || contact.length < 5) {
        return sendJson(res, 400, { error: 'Organization name and contact details are required.' });
      }
      const nowIso = new Date().toISOString();
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const claim = {
        ngoId: viewer?.id || body.ngoId || undefined,
        organizationName: orgName,
        contactPerson: String(body.contactPerson || viewer?.name || 'Coordinator'),
        contactDetails: contact,
        pickupNote: body.pickupNote ? String(body.pickupNote).slice(0, 200) : undefined,
        pickupPartnerName: body.pickupPartnerName ? String(body.pickupPartnerName).slice(0, 80) : undefined,
        claimedAt: nowIso,
        pickupOtp: otp,
        otpVerified: false,
      };
      const history = [...d.lifecycleHistory];
      if (!history.some((h) => h.step === 'ngo_notified')) {
        history.push({ step: 'ngo_notified', label: 'NGO notified', actor: 'Match helper', note: `Notified ${orgName}.`, timestamp: nowIso });
      }
      history.push({ step: 'accepted', label: 'Donation accepted', actor: orgName, note: `Claimed with demo pickup code issued.`, timestamp: nowIso });
      db.prepare(
        `UPDATE donations SET status = 'claimed', lifecycle_status = 'accepted', claim_json = ?, lifecycle_history_json = ? WHERE id = ?`
      ).run(JSON.stringify(claim), JSON.stringify(history), id);
      addActivity('claimed', id, d.title, orgName, d.servings, d.city);
      addNotification('all', 'claims', 'warning', `Demo handoff code ready (${d.code})`, `Sample alert (no real SMS sent): claimed by ${orgName}. 6-digit demo pickup code generated.`, id, d.city);
      const updated = rowToDonation(db.prepare('SELECT * FROM donations WHERE id = ?').get(id), viewerRole === 'guest' ? 'ngo' : viewerRole, viewer?.id || null);
      return sendJson(res, 200, { donation: updated });
    }

    // 9. Advance 7-stage donation lifecycle
    const statusMatch = pathname.match(/^\/api\/donations\/([^/]+)\/status$/);
    if (req.method === 'PATCH' && statusMatch) {
      const id = decodeURIComponent(statusMatch[1]);
      const row = db.prepare('SELECT * FROM donations WHERE id = ?').get(id);
      if (!row) return sendJson(res, 404, { error: 'Donation not found.' });
      const d = rowToDonation(row, 'admin');
      const body = await parseBody(req);
      const nextStep = String(body.step || '');
      if (!LIFECYCLE_ORDER.includes(nextStep)) {
        return sendJson(res, 400, { error: 'Invalid lifecycle step.' });
      }
      if (d.status !== 'claimed' && LIFECYCLE_ORDER.indexOf(nextStep) >= 2) {
        return sendJson(res, 400, { error: 'Donation must be claimed before advancing pickup stages.' });
      }
      const nowIso = new Date().toISOString();
      const history = [
        ...d.lifecycleHistory,
        {
          step: nextStep,
          label: LIFECYCLE_LABELS[nextStep],
          actor: String(body.actor || viewer?.orgName || 'Operations'),
          note: body.note ? String(body.note).slice(0, 200) : undefined,
          timestamp: nowIso,
        },
      ];
      let claim = d.claim;
      if (claim && body.pickupPartnerName) {
        claim = { ...claim, pickupPartnerName: String(body.pickupPartnerName).slice(0, 80) };
      }
      db.prepare(`UPDATE donations SET lifecycle_status = ?, lifecycle_history_json = ?, claim_json = ? WHERE id = ?`).run(
        nextStep, JSON.stringify(history), claim ? JSON.stringify(claim) : null, id
      );
      addActivity('status', id, `${LIFECYCLE_LABELS[nextStep]} — ${d.code}`, String(body.actor || viewer?.orgName || 'Ops'), d.servings, d.city);
      addNotification('all', 'lifecycle', 'info', `${d.code}: ${LIFECYCLE_LABELS[nextStep]}`, body.note || `Lifecycle updated (simulated demo tracking).`, id, d.city);
      return sendJson(res, 200, { donation: rowToDonation(db.prepare('SELECT * FROM donations WHERE id = ?').get(id), viewerRole === 'guest' ? 'ngo' : viewerRole, viewer?.id || null) });
    }

    // 10. Verify Pickup OTP
    const otpMatch = pathname.match(/^\/api\/donations\/([^/]+)\/verify-otp$/);
    if (req.method === 'POST' && otpMatch) {
      const id = decodeURIComponent(otpMatch[1]);
      const row = db.prepare('SELECT * FROM donations WHERE id = ?').get(id);
      if (!row) return sendJson(res, 404, { error: 'Donation not found.' });
      const d = rowToDonation(row, 'admin');
      const body = await parseBody(req);
      const entered = String(body.otp || '').replace(/\D/g, '');
      if (!d.claim) return sendJson(res, 400, { error: 'No active claim found.' });
      if (entered !== d.claim.pickupOtp) {
        return sendJson(res, 400, { error: 'Invalid OTP code. Check the 6-digit demo code issued on claim.' });
      }
      const nowIso = new Date().toISOString();
      const claim = { ...d.claim, otpVerified: true, verifiedAt: nowIso };
      const history = [
        ...d.lifecycleHistory,
        {
          step: 'picked_up',
          label: LIFECYCLE_LABELS.picked_up,
          actor: claim.organizationName,
          note: `Demo pickup code confirmed at handoff.`,
          timestamp: nowIso,
        },
      ];
      db.prepare(`UPDATE donations SET claim_json = ?, lifecycle_status = 'picked_up', lifecycle_history_json = ? WHERE id = ?`).run(
        JSON.stringify(claim), JSON.stringify(history), id
      );
      addActivity('verified', id, d.title, claim.organizationName, d.servings, d.city);
      addNotification('all', 'claims', 'success', `Demo handoff confirmed: ${d.code}`, `${claim.organizationName} confirmed simulated pickup handoff.`, id, d.city);
      return sendJson(res, 200, { donation: rowToDonation(db.prepare('SELECT * FROM donations WHERE id = ?').get(id), viewerRole === 'guest' ? 'ngo' : viewerRole, viewer?.id || null) });
    }

    // 11. Update NGO capacity / availability
    const capMatch = pathname.match(/^\/api\/users\/([^/]+)\/profile$/);
    if (req.method === 'PATCH' && capMatch) {
      if (!viewer) return sendJson(res, 401, { error: 'Sign in required.' });
      const targetId = decodeURIComponent(capMatch[1]);
      if (viewer.id !== targetId && viewer.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden.' });
      }
      const body = await parseBody(req);
      db.prepare(
        `UPDATE users SET capacity_kg = COALESCE(?, capacity_kg), required_quantity_kg = COALESCE(?, required_quantity_kg),
         pickup_available = COALESCE(?, pickup_available), max_distance_km = COALESCE(?, max_distance_km),
         dietary_prefs_json = COALESCE(?, dietary_prefs_json) WHERE id = ?`
      ).run(
        body.capacityKg !== undefined ? Number(body.capacityKg) : null,
        body.requiredQuantityKg !== undefined ? Number(body.requiredQuantityKg) : null,
        body.pickupAvailable !== undefined ? (body.pickupAvailable ? 1 : 0) : null,
        body.maxDistanceKm !== undefined ? Number(body.maxDistanceKm) : null,
        Array.isArray(body.dietaryPrefs) ? JSON.stringify(body.dietaryPrefs) : null,
        targetId
      );
      return sendJson(res, 200, { user: rowToUser(db.prepare('SELECT * FROM users WHERE id = ?').get(targetId)) });
    }

    // 12. Admin: Verify or suspend user
    const verifyUserMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/verify$/);
    if (req.method === 'PATCH' && verifyUserMatch) {
      if (!viewer || viewer.role !== 'admin') {
        return sendJson(res, 403, { error: 'Admin role required.' });
      }
      const targetId = decodeURIComponent(verifyUserMatch[1]);
      const body = await parseBody(req);
      const nextStatus = ['verified', 'pending', 'unverified', 'rejected'].includes(body.status)
        ? body.status
        : 'pending';
      db.prepare(`UPDATE users SET verification_status = ?, verification_note = ?, suspended = COALESCE(?, suspended) WHERE id = ?`).run(
        nextStatus,
        body.note ? String(body.note).slice(0, 200) : null,
        body.suspended !== undefined ? (body.suspended ? 1 : 0) : null,
        targetId
      );
      const updated = rowToUser(db.prepare('SELECT * FROM users WHERE id = ?').get(targetId));
      if (updated) {
        addActivity('verification', null, `${updated.orgName} → ${nextStatus.toUpperCase()}`, viewer.name, null, updated.city);
        addNotification('all', 'trust', nextStatus === 'verified' ? 'success' : 'warning', 'Verification updated', `${updated.orgName} status set to ${nextStatus} by Admin.`, null, updated.city);
      }
      return sendJson(res, 200, { user: updated });
    }

    // 13. Ratings
    if (req.method === 'POST' && pathname === '/api/ratings') {
      const body = await parseBody(req);
      const score = Math.max(1, Math.min(5, Math.round(Number(body.score) || 5)));
      const id = `r-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const donRow = body.donationId ? db.prepare('SELECT city FROM donations WHERE id = ?').get(String(body.donationId)) : null;
      const rCity = normalizeCity(donRow?.city || body.city);
      db.prepare(
        `INSERT INTO ratings (id, donation_id, donation_code, from_name, from_role, to_org_id, to_org_name, score, comment, created_at, city)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id, String(body.donationId || ''), String(body.donationCode || 'FB'),
        String(body.fromName || viewer?.orgName || 'Member'),
        String(body.fromRole || viewer?.role || 'ngo'),
        body.toOrgId || null,
        String(body.toOrgName || 'Organization'),
        score,
        String(body.comment || '').slice(0, 300),
        nowIso,
        rCity
      );
      if (body.toOrgId) {
        const stats = db.prepare('SELECT AVG(score) as a, COUNT(*) as c FROM ratings WHERE to_org_id = ?').get(body.toOrgId);
        db.prepare('UPDATE users SET rating_avg = ?, rating_count = ? WHERE id = ?').run(
          Math.round((stats.a || score) * 10) / 10, stats.c || 1, body.toOrgId
        );
      }
      addActivity('rating', body.donationId || null, `${score}★ rating for ${body.toOrgName}`, String(body.fromName || 'Member'), null, rCity);
      return sendJson(res, 201, { ok: true, id });
    }

    // 14. Complaints
    if (req.method === 'POST' && pathname === '/api/complaints') {
      const body = await parseBody(req);
      if (!body.reason || !body.targetOrgName) {
        return sendJson(res, 400, { error: 'Target organization and reason are required.' });
      }
      const id = `cmp-${Date.now()}`;
      const donRow = body.donationId ? db.prepare('SELECT city FROM donations WHERE id = ?').get(String(body.donationId)) : null;
      const cCity = normalizeCity(donRow?.city || body.city);
      db.prepare(
        `INSERT INTO complaints (id, donation_id, donation_code, reporter_name, reporter_role, target_org_name, reason, details, status, created_at, city)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`
      ).run(
        id, body.donationId || null, body.donationCode || null,
        String(body.reporterName || viewer?.orgName || 'Member'),
        String(body.reporterRole || viewer?.role || 'ngo'),
        String(body.targetOrgName).slice(0, 100),
        String(body.reason).slice(0, 100),
        String(body.details || '').slice(0, 500),
        new Date().toISOString(),
        cCity
      );
      addNotification('admin', 'trust', 'danger', 'New report submitted', `Complaint regarding ${body.targetOrgName}: ${body.reason}.`, body.donationId || null, cCity);
      return sendJson(res, 201, { ok: true, id });
    }

    const complaintMatch = pathname.match(/^\/api\/admin\/complaints\/([^/]+)$/);
    if (req.method === 'PATCH' && complaintMatch) {
      if (!viewer || viewer.role !== 'admin') {
        return sendJson(res, 403, { error: 'Admin role required.' });
      }
      const id = decodeURIComponent(complaintMatch[1]);
      const body = await parseBody(req);
      const st = ['open', 'investigating', 'resolved', 'dismissed'].includes(body.status) ? body.status : 'investigating';
      db.prepare('UPDATE complaints SET status = ?, admin_note = ? WHERE id = ?').run(
        st, body.adminNote ? String(body.adminNote).slice(0, 250) : null, id
      );
      return sendJson(res, 200, { ok: true });
    }

    // 15. Notifications mark read / clear
    if (req.method === 'POST' && pathname === '/api/notifications/mark-read') {
      db.prepare('UPDATE notifications SET read_flag = 1').run();
      return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'DELETE' && pathname === '/api/notifications') {
      db.prepare('DELETE FROM notifications').run();
      return sendJson(res, 200, { ok: true });
    }

    // 16. Reset demo DB (single city when body.city is supplied, else all cities)
    if (req.method === 'POST' && pathname === '/api/demo/reset') {
      const body = await parseBody(req);
      const targetCity = body.city && SUPPORTED_CITIES.includes(body.city) ? body.city : null;
      seedDatabase(db, true, targetCity);
      return sendJson(res, 200, { ok: true, city: targetCity || 'all' });
    }

    return sendJson(res, 404, { error: `Unknown endpoint: ${req.method} ${pathname}` });
  } catch (err) {
    console.error('[API ERROR]', err);
    return sendJson(res, 500, { error: err instanceof Error ? err.message : 'Internal server error' });
  }
});

const HOUR_MS = 60 * 60 * 1000;

server.listen(PORT, '127.0.0.1', () => {
  console.log(`FoodBridge API running on http://127.0.0.1:${PORT} (SQLite + ${process.env.GEMINI_API_KEY ? 'Gemini Vision LIVE' : 'Heuristic AI Fallback'})`);
});
