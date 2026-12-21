import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getExtraCitySeeds } from './citySeeds.mjs';

const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;
export const SUPPORTED_CITIES = ['bengaluru', 'delhi', 'mumbai'];
export function normalizeCity(raw) {
  return SUPPORTED_CITIES.includes(raw) ? raw : 'bengaluru';
}

function ensureCityColumn(db, tableName) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((c) => c.name === 'city')) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN city TEXT NOT NULL DEFAULT 'bengaluru';`);
  }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function openDatabase(dbPath = process.env.DB_PATH || './server/foodbridge.db') {
  const resolved = path.resolve(dbPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const db = new DatabaseSync(resolved);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('donor','ngo','admin')),
      name TEXT NOT NULL,
      org_name TEXT NOT NULL,
      org_type TEXT NOT NULL,
      phone TEXT NOT NULL,
      area TEXT NOT NULL,
      address TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'unverified',
      verification_note TEXT,
      capacity_kg REAL DEFAULT 0,
      required_quantity_kg REAL DEFAULT 0,
      dietary_prefs_json TEXT DEFAULT '[]',
      pickup_available INTEGER DEFAULT 1,
      max_distance_km REAL DEFAULT 10,
      rating_avg REAL DEFAULT 0,
      rating_count INTEGER DEFAULT 0,
      suspended INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      is_demo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS donations (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      donor_id TEXT,
      donor_name TEXT NOT NULL,
      donor_type TEXT NOT NULL,
      donor_contact TEXT NOT NULL,
      donor_verification TEXT NOT NULL DEFAULT 'unverified',
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      servings INTEGER NOT NULL,
      weight_kg REAL NOT NULL,
      quantity_label TEXT NOT NULL,
      category TEXT NOT NULL,
      veg_type TEXT NOT NULL,
      allergens_json TEXT DEFAULT '[]',
      storage_req TEXT NOT NULL,
      prepared_at TEXT NOT NULL,
      pickup_window_start TEXT NOT NULL,
      deadline TEXT NOT NULL,
      pickup_area TEXT NOT NULL,
      pickup_address TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      safety_confirmed INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'available',
      lifecycle_status TEXT NOT NULL DEFAULT 'listed',
      lifecycle_history_json TEXT NOT NULL,
      claim_json TEXT,
      ai_analysis_json TEXT,
      image TEXT NOT NULL,
      photo_data_url TEXT,
      created_at TEXT NOT NULL,
      is_demo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      audience TEXT NOT NULL DEFAULT 'all',
      category TEXT NOT NULL,
      level TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      donation_id TEXT,
      read_flag INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ratings (
      id TEXT PRIMARY KEY,
      donation_id TEXT NOT NULL,
      donation_code TEXT NOT NULL,
      from_name TEXT NOT NULL,
      from_role TEXT NOT NULL,
      to_org_id TEXT,
      to_org_name TEXT NOT NULL,
      score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      donation_id TEXT,
      donation_code TEXT,
      reporter_name TEXT NOT NULL,
      reporter_role TEXT NOT NULL,
      target_org_name TEXT NOT NULL,
      reason TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      admin_note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      donation_id TEXT,
      title TEXT NOT NULL,
      actor TEXT NOT NULL,
      servings INTEGER,
      timestamp TEXT NOT NULL
    );
  `);

  // Safe schema migration for existing SQLite databases created before multi-city support
  ['users', 'donations', 'notifications', 'ratings', 'complaints', 'activity'].forEach((t) =>
    ensureCityColumn(db, t)
  );

  const count = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (count === 0) {
    seedDatabase(db);
  } else {
    // Ensure admin is shared across cities and Delhi/Mumbai seeds exist if upgrading an older DB
    db.prepare(`UPDATE users SET city = 'all' WHERE id = 'u-admin-1'`).run();
    for (const c of ['delhi', 'mumbai']) {
      const exists = db.prepare('SELECT COUNT(*) as cnt FROM donations WHERE city = ?').get(c).cnt;
      if (exists === 0) {
        seedExtraCity(db, c);
      }
    }
  }
  return db;
}

function seedExtraCity(db, city, now = Date.now()) {
  const extra = getExtraCitySeeds(city, now);
  if (!extra) return;

  const insertUser = db.prepare(`
    INSERT OR REPLACE INTO users (
      id, email, password_hash, role, name, org_name, org_type, phone, area, address,
      lat, lng, verification_status, verification_note, capacity_kg, required_quantity_kg,
      dietary_prefs_json, pickup_available, max_distance_km, rating_avg, rating_count,
      suspended, created_at, is_demo, city
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const row of extra.users) {
    const copy = [...row];
    copy[2] = hashPassword(copy[2]);
    insertUser.run(...copy);
  }

  const insertDonation = db.prepare(`
    INSERT OR REPLACE INTO donations (
      id, code, donor_id, donor_name, donor_type, donor_contact, donor_verification,
      title, description, servings, weight_kg, quantity_label, category, veg_type,
      allergens_json, storage_req, prepared_at, pickup_window_start, deadline,
      pickup_area, pickup_address, lat, lng, safety_confirmed, status,
      lifecycle_status, lifecycle_history_json, claim_json, ai_analysis_json,
      image, photo_data_url, created_at, is_demo, city
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const d of extra.donations) insertDonation.run(...d);

  const insertNotif = db.prepare(`
    INSERT OR REPLACE INTO notifications (id, audience, category, level, title, message, donation_id, read_flag, created_at, city)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const n of extra.notifications) insertNotif.run(...n);

  const insertRating = db.prepare(`
    INSERT OR REPLACE INTO ratings (id, donation_id, donation_code, from_name, from_role, to_org_id, to_org_name, score, comment, created_at, city)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const r of extra.ratings) insertRating.run(...r);

  const insertComplaint = db.prepare(`
    INSERT OR REPLACE INTO complaints (id, donation_id, donation_code, reporter_name, reporter_role, target_org_name, reason, details, status, admin_note, created_at, city)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const cmp of extra.complaints) insertComplaint.run(...cmp);

  const insertActivity = db.prepare(`
    INSERT OR REPLACE INTO activity (id, type, donation_id, title, actor, servings, timestamp, city)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of extra.activity) insertActivity.run(...a);
}

export function seedDatabase(db, reset = false, targetCity = null) {
  const now = Date.now();
  const iso = (offset) => new Date(now + offset).toISOString();

  if (reset && targetCity && SUPPORTED_CITIES.includes(targetCity)) {
    db.prepare('DELETE FROM donations WHERE city = ?').run(targetCity);
    db.prepare('DELETE FROM notifications WHERE city = ?').run(targetCity);
    db.prepare('DELETE FROM ratings WHERE city = ?').run(targetCity);
    db.prepare('DELETE FROM complaints WHERE city = ?').run(targetCity);
    db.prepare('DELETE FROM activity WHERE city = ?').run(targetCity);
    db.prepare(`DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE city = ?)`).run(targetCity);
    db.prepare(`DELETE FROM users WHERE city = ? AND id != 'u-admin-1'`).run(targetCity);

    if (targetCity !== 'bengaluru') {
      seedExtraCity(db, targetCity, now);
      return;
    }
  } else if (reset) {
    db.exec('DELETE FROM sessions; DELETE FROM donations; DELETE FROM notifications; DELETE FROM ratings; DELETE FROM complaints; DELETE FROM activity; DELETE FROM users;');
  }

  const insertUser = db.prepare(`
    INSERT OR REPLACE INTO users (
      id, email, password_hash, role, name, org_name, org_type, phone, area, address,
      lat, lng, verification_status, verification_note, capacity_kg, required_quantity_kg,
      dietary_prefs_json, pickup_available, max_distance_km, rating_avg, rating_count,
      suspended, created_at, is_demo, city
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const users = [
    ['u-donor-1', 'donor@foodbridge.demo', 'Donor@123', 'donor', 'Aarav Mehta', 'TechFest Hospitality & Canteen', 'College event', '+91 98200 11204 (demo)', 'North Campus — Student Union', 'Student Union Hall, East Service Gate, Bay 2, Bengaluru', 12.9912, 77.5946, 'verified', 'Campus FSSAI & student council reference checked (demo)', 0, 0, '[]', 1, 10, 4.8, 12, 0, iso(-30 * 24 * HOUR), 1, 'bengaluru'],
    ['u-donor-2', 'bakery@foodbridge.demo', 'Donor@123', 'donor', 'Neha Kulkarni', 'Green Oven Bakery', 'Local bakery', '+91 98102 33210 (demo)', 'Indiranagar — 12th Main', '14 Market Street, Indiranagar, Bengaluru', 12.9719, 77.6412, 'verified', 'Sample local bakery', 0, 0, '[]', 1, 10, 4.9, 9, 0, iso(-22 * 24 * HOUR), 1, 'bengaluru'],
    ['u-donor-3', 'bistro@foodbridge.demo', 'Donor@123', 'donor', 'Priya Nair', 'Oakwood Bistro', 'Restaurant', '+91 99001 54820 (demo)', 'MG Road — Central', '42 MG Road, Reception Pickup Counter, Bengaluru', 12.9756, 77.6066, 'pending', 'Awaiting review (demo)', 0, 0, '[]', 1, 10, 4.5, 4, 0, iso(-10 * 24 * HOUR), 1, 'bengaluru'],
    ['u-ngo-1', 'ngo@foodbridge.demo', 'Ngo@1234', 'ngo', 'Maya Deshmukh', 'Community Plate NGO', 'Sample NGO', '+91 98111 40922 (demo)', 'Koramangala — 4th Block', '18, 4th Block Community Center, Koramangala, Bengaluru', 12.9352, 77.6245, 'verified', 'Sample verified NGO profile', 85, 45, JSON.stringify(['vegetarian', 'vegan', 'bakery', 'meat']), 1, 12, 4.9, 18, 0, iso(-40 * 24 * HOUR), 1, 'bengaluru'],
    ['u-ngo-2', 'harbor@foodbridge.demo', 'Ngo@1234', 'ngo', 'Vikram Rao', 'Harbor Hope Shelter', 'Sample shelter', '+91 98451 90821 (demo)', 'Jayanagar — East End', '29 East End Road, Shelter Courtyard, Jayanagar, Bengaluru', 12.9279, 77.5937, 'verified', 'Sample verified shelter profile', 55, 30, JSON.stringify(['vegetarian', 'vegan', 'bakery']), 1, 9, 4.7, 11, 0, iso(-35 * 24 * HOUR), 1, 'bengaluru'],
    ['u-ngo-3', 'asha@foodbridge.demo', 'Ngo@1234', 'ngo', 'Kavya Reddy', 'Asha Meals Trust', 'Sample volunteer NGO', '+91 97390 22014 (demo)', 'Malleshwaram — 8th Cross', '7th Cross Youth Hall, Malleshwaram, Bengaluru', 13.0031, 77.5643, 'pending', 'Pending admin approval (demo)', 40, 22, JSON.stringify(['vegetarian', 'vegan', 'bakery']), 1, 10, 4.6, 3, 0, iso(-5 * 24 * HOUR), 1, 'bengaluru'],
    ['u-ngo-4', 'citycare@foodbridge.demo', 'Ngo@1234', 'ngo', 'Farhan Siddiqui', 'CityCare Soup Circle', 'Sample community kitchen', '+91 96112 71005 (demo)', 'HSR Layout — Sector 2', 'Sector 2 Park Annex, HSR Layout, Bengaluru', 12.9121, 77.6446, 'unverified', 'Documents not uploaded yet (demo)', 28, 18, JSON.stringify(['vegetarian', 'meat', 'bakery']), 0, 7, 0, 0, 0, iso(-2 * 24 * HOUR), 1, 'bengaluru'],
    ['u-admin-1', 'admin@foodbridge.demo', 'Admin@123', 'admin', 'Riya Menon', 'FoodBridge Ops Desk', 'Demo Admin', '+91 90000 00001 (demo)', 'Central Desk (All Demo Cities)', 'FoodBridge Demo Review Desk', 12.9716, 77.5946, 'verified', 'Demo administrator', 0, 0, '[]', 1, 20, 5.0, 1, 0, iso(-60 * 24 * HOUR), 1, 'all'],
  ];

  for (const u of users) {
    if (targetCity === 'bengaluru' && u[0] === 'u-admin-1') continue;
    u[2] = hashPassword(u[2]);
    insertUser.run(...u);
  }

  const insertDonation = db.prepare(`
    INSERT INTO donations (
      id, code, donor_id, donor_name, donor_type, donor_contact, donor_verification,
      title, description, servings, weight_kg, quantity_label, category, veg_type,
      allergens_json, storage_req, prepared_at, pickup_window_start, deadline,
      pickup_area, pickup_address, lat, lng, safety_confirmed, status,
      lifecycle_status, lifecycle_history_json, claim_json, ai_analysis_json,
      image, photo_data_url, created_at, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const donations = [
    [
      'fb-demo-101', 'FB-101', 'u-donor-1', 'TechFest Hospitality & Canteen', 'College event',
      'Aarav Mehta · +91 98200 11204 (demo)', 'verified',
      'Campus Tech Fest Veg Biryani Trays',
      'Aromatic vegetable biryani with cucumber raita and roasted spiced carrots from the student symposium. Packed in sealed catering trays.',
      60, 24.5, '3 large insulated trays (~24.5 kg)', 'vegetarian', 'veg',
      JSON.stringify(['Dairy', 'Cashews']), 'hot_holding',
      iso(-80 * MIN), iso(-40 * MIN), iso(190 * MIN),
      'North Campus — Student Union', 'Student Union Hall, East Service Gate, Bay 2',
      12.9912, 77.5946, 1, 'available', 'ngo_notified',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'TechFest Hospitality & Canteen', note: 'Posted 60 servings (~24.5 kg) with safety confirmation.', timestamp: iso(-45 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Smart Matcher', note: 'Matched & alerted top nearby verified NGOs.', timestamp: iso(-43 * MIN) },
      ]),
      null, null, '/images/vegetarian.jpg', null, iso(-45 * MIN), 1,
    ],
    [
      'fb-demo-102', 'FB-102', 'u-donor-2', 'Green Oven Bakery', 'Local bakery',
      'Neha Kulkarni · +91 98102 33210 (demo)', 'verified',
      'Warm Sourdough Loaves & Croissants',
      'End-of-day artisan bakery surplus packed cleanly in parchment-lined kraft boxes: 12 sourdough loaves, 20 croissants, and 12 oat muffins.',
      38, 12.8, '4 kraft donation boxes (~12.8 kg)', 'bakery', 'veg',
      JSON.stringify(['Gluten', 'Dairy', 'Eggs']), 'ambient_cool',
      iso(-3 * HOUR), iso(-60 * MIN), iso(5 * HOUR),
      'Indiranagar — 12th Main', 'Green Oven Bakery, 14 Market Street (Rear pickup door)',
      12.9719, 77.6412, 1, 'available', 'listed',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'Green Oven Bakery', note: '4 kraft boxes ready for pickup.', timestamp: iso(-70 * MIN) },
      ]),
      null, null, '/images/bakery.jpg', null, iso(-70 * MIN), 1,
    ],
    [
      'fb-demo-103', 'FB-103', 'u-donor-1', 'Leaf & Ladle Canteen', 'College canteen',
      'Rohan Iyer · +91 98450 33019 (demo)', 'verified',
      'Chickpea Curry & Greens Meal Bowls',
      'Plant-based protein bowls with spiced chickpeas, broccoli, cherry tomatoes, and lemon-herb dressing in compostable containers.',
      45, 17.5, '45 sealed meal bowls (~17.5 kg)', 'vegan', 'vegan',
      JSON.stringify(['Sesame']), 'refrigerated',
      iso(-65 * MIN), iso(-25 * MIN), iso(115 * MIN),
      'Faculty Commons — Block C', 'Block C Dining Terrace, Loading Desk',
      12.9562, 77.6118, 1, 'available', 'ngo_notified',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'Leaf & Ladle Canteen', note: 'Individually sealed vegan bowls.', timestamp: iso(-35 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Urgent Priority Engine', note: 'Flagged urgent (< 2h window) and alerted nearest available NGOs.', timestamp: iso(-32 * MIN) },
      ]),
      null, null, '/images/vegan.jpg', null, iso(-35 * MIN), 1,
    ],
    [
      'fb-demo-104', 'FB-104', 'u-donor-3', 'Oakwood Bistro', 'Restaurant',
      'Priya Nair · +91 99001 54820 (demo)', 'pending',
      'Grilled Chicken Wrap Platters',
      'Unused conference lunch platters with whole-wheat grilled chicken wraps, potato wedges, and sealed dips. Kept chilled since lunch.',
      28, 10.6, '28 wraps + 2 side boxes (~10.6 kg)', 'meat', 'non-veg',
      JSON.stringify(['Gluten', 'Mustard']), 'refrigerated',
      iso(-2 * HOUR), iso(-30 * MIN), iso(88 * MIN),
      'MG Road — Central', 'Oakwood Bistro, 42 MG Road, Reception Counter',
      12.9756, 77.6066, 1, 'available', 'ngo_notified',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'Oakwood Bistro', note: 'Chilled non-veg platters awaiting quick pickup.', timestamp: iso(-55 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Urgent Priority Engine', note: 'Filtered strictly to NGOs accepting non-veg meals.', timestamp: iso(-52 * MIN) },
      ]),
      null, null, '/images/meat.jpg', null, iso(-55 * MIN), 1,
    ],
    [
      'fb-demo-105', 'FB-105', 'u-donor-1', 'Civic Design Workshop', 'Event organizer',
      'Kabir Sharma · +91 98220 44108 (demo)', 'verified',
      'Fresh Fruit Cups & Oat Muffins',
      'Cut apples, orange halves, green grapes, sealed mixed-fruit cups, and lightly sweetened oat muffins from morning welcome desk.',
      40, 14.0, '2 ventilated produce crates (~14 kg)', 'vegan', 'vegan',
      JSON.stringify(['Gluten (muffins)']), 'ambient_cool',
      iso(-130 * MIN), iso(-45 * MIN), iso(6 * HOUR),
      'Jayanagar — Botanical Pavilion', 'Botanical Pavilion Cafe, Courtyard Desk',
      12.9416, 77.5844, 1, 'available', 'listed',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'Civic Design Workshop', note: 'Fresh produce crates packed separately from muffins.', timestamp: iso(-100 * MIN) },
      ]),
      null, null, '/images/fruit_box.jpg', null, iso(-100 * MIN), 1,
    ],
    [
      'fb-demo-106', 'FB-106', 'u-donor-1', 'Central Hostel Kitchen', 'College canteen',
      'Suresh Pillai · +91 97400 88211 (demo)', 'verified',
      'Pumpkin Soup & Soft Dinner Rolls',
      'Warm spiced roasted pumpkin vegetable soup in insulated deep containers paired with freshly baked dinner rolls from tonight’s reception.',
      32, 13.4, '2 insulated urns + 32 rolls (~13.4 kg)', 'vegetarian', 'veg',
      JSON.stringify(['Gluten', 'Dairy']), 'hot_holding',
      iso(-4 * HOUR), iso(-2 * HOUR), iso(4 * HOUR),
      'Koramangala — Mess Annex', 'Central Hostel Mess Annex, Warden Entry',
      12.9438, 77.6215, 1, 'claimed', 'pickup_assigned',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'Central Hostel Kitchen', note: 'Hot holding urns prepared.', timestamp: iso(-150 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Smart Matcher', note: '96% match with Community Plate NGO (1.1 km away).', timestamp: iso(-145 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Community Plate NGO', note: 'Claimed for evening meal distribution.', timestamp: iso(-30 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Maya Deshmukh', note: 'Volunteer van KA-01-DEMO assigned. Pickup OTP issued.', timestamp: iso(-24 * MIN) },
      ]),
      JSON.stringify({
        ngoId: 'u-ngo-1',
        organizationName: 'Community Plate NGO',
        contactPerson: 'Maya Deshmukh',
        contactDetails: '+91 98111 40922 (demo)',
        pickupNote: 'Volunteer van arriving in 20 minutes with insulated carriers.',
        pickupPartnerName: 'Arjun — Campus Runner (demo)',
        pickupPartnerPhone: '+91 98800 55411 (demo)',
        scheduledPickupAt: iso(20 * MIN),
        claimedAt: iso(-30 * MIN),
        pickupOtp: '482910',
        otpVerified: false,
      }),
      null, '/images/soup_rolls.jpg', null, iso(-150 * MIN), 1,
    ],
    [
      'fb-demo-107', 'FB-107', 'u-donor-1', 'Campus Seminar Committee', 'College event',
      'Diya Banerjee · +91 96200 77341 (demo)', 'verified',
      'Spiced Rice & Roasted Veg Boxes',
      'Fifty freshly packed vegetarian meal boxes prepared for an evening seminar. Verified and delivered to Harbor Hope Shelter.',
      50, 21.0, '50 boxed meals (~21 kg)', 'vegetarian', 'veg',
      JSON.stringify(['Dairy (possible)']), 'hot_holding',
      iso(-6 * HOUR), iso(-4 * HOUR), iso(2 * HOUR),
      'Jayanagar — Innovation Auditorium', 'Innovation Auditorium, West Logistics Gate',
      12.9312, 77.5902, 1, 'claimed', 'completed',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'Campus Seminar Committee', note: '50 boxed meals sealed.', timestamp: iso(-240 * MIN) },
        { step: 'ngo_notified', label: 'NGO notified', actor: 'Smart Matcher', note: '94% match with Harbor Hope Shelter.', timestamp: iso(-230 * MIN) },
        { step: 'accepted', label: 'Donation accepted', actor: 'Harbor Hope Shelter', note: 'Accepted for family dinner service.', timestamp: iso(-175 * MIN) },
        { step: 'pickup_assigned', label: 'Pickup assigned', actor: 'Vikram Rao', note: 'Shelter van dispatched.', timestamp: iso(-160 * MIN) },
        { step: 'picked_up', label: 'Food picked up', actor: 'Vikram Rao', note: 'Pickup OTP 739154 verified on handoff.', timestamp: iso(-110 * MIN) },
        { step: 'delivered', label: 'Food delivered', actor: 'Harbor Hope Shelter', note: 'Arrived intact & warm at shelter kitchen.', timestamp: iso(-72 * MIN) },
        { step: 'completed', label: 'Donation completed', actor: 'Harbor Hope Shelter', note: '50 meals logged & feedback recorded.', timestamp: iso(-64 * MIN) },
      ]),
      JSON.stringify({
        ngoId: 'u-ngo-2',
        organizationName: 'Harbor Hope Shelter',
        contactPerson: 'Vikram Rao',
        contactDetails: '+91 98451 90821 (demo)',
        pickupNote: 'Completed for tonight’s family dinner service.',
        pickupPartnerName: 'Ramesh — Shelter Van (demo)',
        claimedAt: iso(-175 * MIN),
        pickupOtp: '739154',
        otpVerified: true,
        verifiedAt: iso(-110 * MIN),
      }),
      null, '/images/vegetarian.jpg', null, iso(-240 * MIN), 1,
    ],
    [
      'fb-demo-108', 'FB-108', 'u-donor-2', 'Library Atrium Cafe', 'Campus cafe',
      'Ananya Verma · +91 95350 61209 (demo)', 'verified',
      'Morning Bakery Buns & Tea Cakes',
      'Leftover breakfast buns and sliced cardamom tea cakes. Safe distribution window has ended — blocked from redistribution.',
      22, 7.2, '2 pastry trays (~7.2 kg)', 'bakery', 'veg',
      JSON.stringify(['Gluten', 'Dairy']), 'ambient_cool',
      iso(-10 * HOUR), iso(-9 * HOUR), iso(-60 * MIN),
      'Main Library — Atrium Cafe', 'Main Library Atrium Cafe, Counter 3',
      12.9821, 77.5712, 1, 'available', 'listed',
      JSON.stringify([
        { step: 'listed', label: 'Food listed', actor: 'Library Atrium Cafe', note: 'Morning pastry surplus. Deadline has now passed.', timestamp: iso(-9 * HOUR) },
      ]),
      null, null, '/images/bakery.jpg', null, iso(-9 * HOUR), 1,
    ],
  ];

  for (const d of donations) insertDonation.run(...d);

  const insertNotif = db.prepare(`
    INSERT OR REPLACE INTO notifications (id, audience, category, level, title, message, donation_id, read_flag, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  [
    ['n-104', 'ngo', 'urgent', 'danger', 'PICKUP SOON: Closes in < 90m (FB-104)', 'Sample alert: Grilled Chicken Wrap Platters on MG Road prioritized for NGOs accepting non-veg items.', 'fb-demo-104', 0, iso(-15 * MIN)],
    ['n-103', 'ngo', 'urgent', 'warning', 'Vegan bowls closing soon (FB-103)', 'Sample alert: 45 bowls at Faculty Commons close in under 2 hours.', 'fb-demo-103', 0, iso(-22 * MIN)],
    ['n-106', 'all', 'claims', 'warning', 'Demo handoff code ready (FB-106)', 'Sample alert (no real SMS sent): FB-106 claimed by Community Plate NGO. Demo pickup code: 482 910.', 'fb-demo-106', 0, iso(-24 * MIN)],
    ['n-107', 'all', 'lifecycle', 'success', 'Sample handoff completed (FB-107)', '50 meals marked delivered to Harbor Hope Shelter in Jayanagar (demo).', 'fb-demo-107', 1, iso(-64 * MIN)],
    ['n-trust', 'admin', 'trust', 'warning', 'Sample verification review pending', 'Asha Meals Trust & Oakwood Bistro await admin verification.', null, 0, iso(-48 * MIN)],
    ['n-sys', 'all', 'system', 'info', 'Bengaluru demo ready', 'Switch between Bengaluru, Delhi, and Mumbai in the header to explore sample data for each city.', null, 1, iso(-5 * MIN)],
  ].forEach((n) => insertNotif.run(...n));

  const insertRating = db.prepare(`
    INSERT OR REPLACE INTO ratings (id, donation_id, donation_code, from_name, from_role, to_org_id, to_org_name, score, comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertRating.run(
    'r-107', 'fb-demo-107', 'FB-107', 'Harbor Hope Shelter', 'ngo',
    'u-donor-1', 'Campus Seminar Committee', 5,
    'Sample review: cleanly sealed meal boxes, labeled prep time, and fast gate handoff.', iso(-58 * MIN)
  );

  const insertComplaint = db.prepare(`
    INSERT OR REPLACE INTO complaints (id, donation_id, donation_code, reporter_name, reporter_role, target_org_name, reason, details, status, admin_note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertComplaint.run(
    'cmp-1', 'fb-demo-104', 'FB-104', 'CityCare Soup Circle', 'ngo',
    'Oakwood Bistro', 'Pickup gate delay',
    'Demo sample report: volunteer waited 10 minutes at main reception instead of service counter.', 'open',
    'Scheduled for admin review during hackathon demo.', iso(-3 * HOUR)
  );

  const insertActivity = db.prepare(`
    INSERT OR REPLACE INTO activity (id, type, donation_id, title, actor, servings, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  [
    ['act-1', 'verified', 'fb-demo-107', 'Spiced Rice & Roasted Veg Boxes', 'Harbor Hope Shelter', 50, iso(-64 * MIN)],
    ['act-2', 'claimed', 'fb-demo-106', 'Pumpkin Soup & Soft Dinner Rolls', 'Community Plate NGO', 32, iso(-30 * MIN)],
    ['act-3', 'posted', 'fb-demo-103', 'Chickpea Curry & Greens Meal Bowls', 'Leaf & Ladle Canteen', 45, iso(-35 * MIN)],
    ['act-4', 'posted', 'fb-demo-101', 'Campus Tech Fest Veg Biryani Trays', 'TechFest Hospitality & Canteen', 60, iso(-45 * MIN)],
    ['act-5', 'rating', 'fb-demo-107', '5★ feedback for Campus Seminar Committee', 'Harbor Hope Shelter', 50, iso(-58 * MIN)],
  ].forEach((a) => insertActivity.run(...a));

  if (!targetCity) {
    seedExtraCity(db, 'delhi', now);
    seedExtraCity(db, 'mumbai', now);
  }
}

export function rowToUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    city: row.city || 'bengaluru',
    name: row.name,
    orgName: row.org_name,
    orgType: row.org_type,
    phone: row.phone,
    area: row.area,
    address: row.address,
    location: { lat: row.lat, lng: row.lng },
    verificationStatus: row.verification_status,
    verificationNote: row.verification_note || undefined,
    capacityKg: Number(row.capacity_kg) || 0,
    requiredQuantityKg: Number(row.required_quantity_kg) || 0,
    dietaryPrefs: JSON.parse(row.dietary_prefs_json || '[]'),
    pickupAvailable: Boolean(row.pickup_available),
    maxDistanceKm: Number(row.max_distance_km) || 10,
    ratingAvg: Number(row.rating_avg) || 0,
    ratingCount: Number(row.rating_count) || 0,
    suspended: Boolean(row.suspended),
    createdAt: row.created_at,
    isDemo: Boolean(row.is_demo),
  };
}

export function rowToDonation(row, viewerRole = 'guest', viewerId = null) {
  if (!row) return null;
  const claim = row.claim_json ? JSON.parse(row.claim_json) : undefined;
  const isOwner = viewerId && row.donor_id === viewerId;
  const isClaimant = viewerId && claim?.ngoId === viewerId;
  const canSeePrivate =
    viewerRole === 'admin' ||
    isOwner ||
    (row.status === 'claimed' && (isClaimant || viewerRole === 'ngo'));

  return {
    id: row.id,
    code: row.code,
    city: row.city || 'bengaluru',
    donorId: row.donor_id || undefined,
    donorName: row.donor_name,
    donorType: row.donor_type,
    donorContact: canSeePrivate ? row.donor_contact : 'Hidden until claimed',
    donorVerification: row.donor_verification,
    title: row.title,
    description: row.description,
    servings: Number(row.servings),
    weightKg: Number(row.weight_kg),
    quantityLabel: row.quantity_label,
    category: row.category,
    vegType: row.veg_type,
    allergens: JSON.parse(row.allergens_json || '[]'),
    storageReq: row.storage_req,
    preparedAt: row.prepared_at,
    pickupWindowStart: row.pickup_window_start,
    deadline: row.deadline,
    pickupArea: row.pickup_area,
    pickupAddress: canSeePrivate ? row.pickup_address : row.pickup_area,
    location: { lat: row.lat, lng: row.lng },
    safetyConfirmed: Boolean(row.safety_confirmed),
    status: row.status,
    lifecycleStatus: row.lifecycle_status,
    lifecycleHistory: JSON.parse(row.lifecycle_history_json || '[]'),
    claim,
    aiAnalysis: row.ai_analysis_json ? JSON.parse(row.ai_analysis_json) : undefined,
    image: row.image,
    photoDataUrl: row.photo_data_url || undefined,
    createdAt: row.created_at,
    isDemo: Boolean(row.is_demo),
  };
}
