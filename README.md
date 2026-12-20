# FoodBridge — AI-Powered Food Redistribution Platform

**Good food deserves another destination.**

FoodBridge is an upgraded, startup-ready hackathon platform connecting restaurants, hotels, college canteens, and event organizers with verified nearby NGOs and shelters. It combines a real **Node.js + SQLite backend** with an **automatic Browser Demo Mode** fallback (so the app works both full-stack locally and statically on GitHub Pages / offline HTML).

> **Safety & transparency notice:** FoodBridge and its AI food-photo assistant **do not** inspect, certify, or guarantee food safety from photographs alone. Donors remain responsible for manual inspection and applicable local food-safety rules. Demo seed listings, simulated SMS/dispatch logs, simulated route models, and rough CO₂e/water estimates are clearly labeled throughout the app.

---

## Core Innovations

1. **AI-Assisted Food Photo Recognition & Preliminary Assessment** (`server/ai.mjs`, `src/utils/aiAnalyzer.ts`)
   - Upload a dish photograph on **Donate AI** (`#/donate`).
   - When `GEMINI_API_KEY` is configured on the backend, `/api/ai/analyze-food` calls **Google Gemini Vision** server-side (API keys never reach browser code).
   - When no key is configured, it runs a clearly labeled **Heuristic Demo Fallback** combining filename cues and real uploaded-image pixel statistics (RGB warmth, green ratio, dark/shadow area, localized variance).
   - Returns preliminary dish title, category, veg/non-veg type, estimated servings/kg, visible anomaly flags, handling precautions, and allergens—always editable and requiring human inspection (`autoApproved: false`).

2. **Intelligent Multi-Factor NGO Matching Engine** (`server/algorithms.mjs`, `src/utils/intelligence.ts`)
   - Ranks nearby NGOs (`0–100%`) using **Haversine distance**, **kg capacity fit**, **strict dietary compatibility** (veg-only NGOs are never recommended non-veg food), **pickup availability**, and **urgent pickup window fit** (`<= 150 min`).
   - Displays transparent matching reasons, warnings, and trust verification status.

3. **Smart Multi-Stop Route Optimization & Interactive Map** (`#/routes`, `InteractiveRouteMap.tsx`)
   - Uses **urgency-weighted nearest neighbor + 2-opt local search** to reorder multiple pickups from the receiving NGO hub.
   - Compares optimized distance/ETA against unoptimized posted order, flags deadline feasibility, and provides an **Open in Google Maps** multi-stop link for real turn-by-turn directions.
   - Clearly labeled as a simulated geospatial model (~24 km/h urban average, +6m loading dwell per stop)—no fake live GPS tracking.

---

## Additional Platform Features

- **7-Stage Donation Lifecycle Tracking** (`Food listed → NGO notified → Donation accepted → Pickup assigned → Food picked up → Food delivered → Donation completed`) with per-stage timestamps and audit notes.
- **Pickup OTP Verification & Privacy Enforcement:** Donor phone numbers and exact gate directions remain hidden until an NGO accepts. Accepting generates a 6-digit pickup OTP (simulated; no real SMS sent) verified on physical handoff.
- **Three Role-Based Dashboards:**
  - **Donor Dashboard (`#/donor`):** Post food with AI analysis, track active listings, inspect top NGO matches, view personal impact & feedback.
  - **NGO Dashboard (`#/ngo`):** Urgent priority alerts, smart-matched feed, capacity/dietary preferences editor, accepted collections, route planner link.
  - **Admin Console (`#/admin`):** Verify/pending/reject/suspend NGOs and donors (unverified orgs are never shown verified), moderate complaints, inspect suspicious activity flags, and view platform stats.
- **Real SQLite Auth & RBAC (`server/db.mjs`, `server/index.mjs`):** `scrypt` salted password hashing, SHA-256 hashed session tokens in SQLite, role checks on admin routes (`403 Forbidden` when unauthorized).
- **Advanced Impact Dashboard (`#/impact`):** Real database aggregates for total donations, kg redistributed, est. meals served, active NGOs/donors, completed vs. pending, blocked expired listings, and clearly labeled rough environmental estimates (~2.5 kg CO₂e/kg and ~1,000 L water/kg).
- **Live Notification Log Drawer:** Real-time alerts across `Urgent`, `Claims & OTP`, `Posts`, and `Trust` categories.
- **Ratings, Complaints & Reset:** Post-handoff star ratings, complaint submission routed to Admin, and one-click demo data reset.

---

## Quick Start

### Option A: Full-Stack Mode (Node.js 22+ & SQLite Backend + Frontend)
No extra backend npm packages are required — the API uses built-in `node:http`, `node:sqlite`, and `node:crypto`.

```bash
npm install

# Terminal 1 — Start SQLite API server (port 3001)
npm run server

# Terminal 2 — Start Vite frontend (proxies /api -> 127.0.0.1:3001)
npm run dev
```

*(Or run `npm run dev:full` in bash to start both together.)*

The navbar status indicator automatically switches to **`SQLITE API · LIVE`**.

### Option B: Optional Live Gemini Vision AI Setup
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add your server-side key (never commit `.env`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.0-flash
   SESSION_SECRET=replace_with_random_64_hex_chars
   ```
3. Restart `npm run server`.

### Option C: Zero-Setup Static Demo / Offline Mode
- Live hosted preview: **https://tgh53685-sys.github.io/foodbridge/**
- Offline single file: download and open **`foodbridge-standalone.html`** directly in Chrome.

When no backend is reachable, FoodBridge automatically runs in **`LOCAL DEMO MODE`** using browser `localStorage` (`v3`) with the exact same matching, 2-opt routing, heuristic AI photo analyzer, 7-stage lifecycle, and OTP workflows.

---

## Hackathon Demo Accounts (Local Demo Only)

| Role | Email | Password | Organization |
|---|---|---|---|
| **Donor** | `donor@foodbridge.demo` | `Donor@123` | TechFest Hospitality & Canteen (Verified) |
| **NGO** | `ngo@foodbridge.demo` | `Ngo@1234` | Community Plate NGO (Verified, 85 kg) |
| **Admin** | `admin@foodbridge.demo` | `Admin@123` | FoodBridge Ops Desk |

---

## Hackathon Judge Pitch Guide (~3 Minutes)

- **Problem:** College fests, canteens, and restaurants discard edible surplus because coordinating trustworthy last-mile NGO pickups takes too long.
- **Solution:** **FoodBridge** automates surplus intake, dietary-safe NGO matching, multi-stop route optimization, and verified pickup handoffs in one platform.
- **Live Demo Sequence:**
  1. **Overview (`#/`):** Highlight the Three.js 3D food-sharing diorama, live telemetry, notification strip, and 3 innovation cards.
  2. **Donate AI (`#/donate`):** Upload any food photo → show preliminary AI/heuristic assessment + mandatory human-inspection notice → publish → inspect ranked NGO matches.
  3. **Routes (`#/routes`):** Show the interactive city map reordering urgent pickups (`FB-103`, `FB-104`, `FB-101`, `FB-102`) and saving ~6.2 km via 2-opt optimization.
  4. **Track & OTP (`#/donation/fb-demo-106`):** Show private-until-accepted contacts, 7-stage lifecycle tracker, and verify pickup OTP **`482 910`**.
  5. **Admin (`#/auth` → Admin Demo):** Show unverified vs. verified org moderation, complaints queue, and risk flags.
  6. **Impact (`#/impact`):** Review real database sums and transparent environmental estimate labels.

---

## API Overview (`server/index.mjs`)

- `GET /api/health` — backend status & whether `GEMINI_API_KEY` is configured
- `POST /api/auth/login` · `POST /api/auth/register` · `POST /api/auth/logout` · `GET /api/auth/me`
- `GET /api/bootstrap` — privacy-filtered donations, users, notifications, ratings, complaints, activity, and DB impact stats
- `POST /api/ai/analyze-food` — Gemini Vision proxy / honest heuristic fallback
- `POST /api/donations` · `POST /api/donations/:id/claim` · `POST /api/donations/:id/verify-otp` · `PATCH /api/donations/:id/status`
- `GET /api/donations/:id/matches` — weighted multi-factor NGO match engine
- `POST /api/routes/optimize` — Haversine + urgency-weighted 2-opt route optimizer
- `PATCH /api/users/:id/profile` — NGO capacity/dietary availability updates
- `PATCH /api/admin/users/:id/verify` · `PATCH /api/admin/complaints/:id` — Admin RBAC-protected endpoints (`403` otherwise)
- `POST /api/ratings` · `POST /api/complaints` · `POST /api/demo/reset`
