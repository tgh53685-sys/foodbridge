# FoodBridge

**Good food deserves another destination.**

FoodBridge is a college hackathon web prototype that helps restaurants, college canteens, and event organizers connect surplus food with nearby NGOs and shelters. Built with a high-contrast dark operations console theme, an interactive Three.js 3D hero route, pickup OTP verification (demo), and a live notification log (demo).

> **Demo & safety disclaimer:** All sample listings, SMS/dispatch alerts, pickup OTP verification codes, and impact metrics are simulated demo features saved locally in browser `localStorage`. FoodBridge does not inspect, certify, or guarantee food safety. Donors remain responsible for following local food-safety guidelines.

## Features

- **Overview (`#/`):** High-contrast dark obsidian-emerald theme, interactive Three.js 3D food-sharing diorama (with CSS 3D fallback & reduced-motion support), operations telemetry KPIs, embedded live notification log, 3-step workflow, featured demo listings, and safety notice.
- **Donate food (`#/donate`):** Validated form covering title, description, servings, category (`vegetarian`, `vegan`, `contains meat`, `bakery/other`), preparation time, public pickup area vs. private address/contact, safety confirmation checkbox, and live card preview.
- **Find food (`#/find`):** Search, category filters, availability status filters, sorting, loading skeletons, empty states, and tracking IDs (`FB-101`–`FB-108`). Donor contact details stay hidden until claimed.
- **Donation details & Pickup OTP (`#/donation/:id`):** Before claiming, contact details are locked. Claiming unlocks donor contact info, displays a pickup route visualizer, and issues a **6-digit demo pickup OTP** with Show/Hide toggle, Copy & fill helper, 3-step progress stepper (`Posted → Claimed → OTP verified`), and mismatch error validation.
- **Live notification log (demo):** Navbar bell button with unread badge opens a slide-over drawer with filters (`All`, `Claims & OTP`, `New posts`, `System`), `Mark all read`, and `Clear log`. Also embedded on **Overview** and **Impact**.
- **Impact dashboard (`#/impact`):** Animated KPI counters (`Est. servings rescued`, `OTP handoffs verified`, `Donations claimed`, `Donations posted`), SVG donut & category bar charts, recent activity feed, and live notification log.
- **Reset demo data:** One-click reset modal restores the 8 original sample listings, fresh pickup deadlines, demo OTP states, and notification log.

## Run locally

### Option 1: Zero setup (offline single file)
Open `foodbridge-standalone.html` directly in Google Chrome or any modern browser. Everything (React, Three.js, styles, and all 6 embedded illustrations) is bundled inside one file.

### Option 2: Run the source project
Requirements: **Node.js 18+**

```bash
npm install
npm run dev
```

Open the URL printed by Vite in your browser.

To build for production:
```bash
npm run build
npm run preview
```

## Hackathon demo flow

1. **Overview** — Highlight the 3D donor-to-NGO route scene, live telemetry strip, and embedded notification log.
2. **Verify OTP (`FB-106`)** — Open the pending OTP listing shortcut (`482 910`). Test an invalid code first to show validation, then click **Copy & fill → Verify** to complete the handoff.
3. **Live notification log** — Open the bell icon in the header to show the newly logged verification event.
4. **Donate → Find → Claim** — Post a new surplus listing, verify contact info stays hidden on its detail page, then claim it as an NGO to unlock contacts and issue a new 6-digit OTP.
5. **Impact dashboard** — Show the updated KPI cards and charts (labeled as demo estimates).
6. **Reset** — Click **Reset** in the header between pitches.

## Tech stack

- React 19 + TypeScript + Vite
- Three.js (lightweight interactive 3D hero scene)
- Custom CSS design system (dark obsidian-emerald, lime, and amber-orange palette with `prefers-reduced-motion` support)
- Browser `localStorage` persistence (schema `v2`)
