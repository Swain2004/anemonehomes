# 9 Anemone Heights — Luxury Real Estate Platform

A premium real estate sales, inventory, and customer management mobile
application, built as two independent projects:

```
9-anemone-heights/
├── backend/    Node.js + Express + Prisma + PostgreSQL API
└── frontend/   Expo (React Native) + TypeScript mobile app
```

## What's implemented in this pass

**Backend**
- Full Prisma schema: Users, Buildings, Floors, FlatCategories, Flats,
  Customers, Payments, Documents, Notifications
- JWT authentication (email/mobile + password, admin & customer roles)
- Feature-based Express modules, one folder per domain, each independent
- **Data-driven inventory engine**: the floor-to-category mapping
  (Smart Living floors 1–11, Majestic/Imperial/Palacia floors 12–18,
  unit suffixes, the unused `x05` slot) lives entirely in the
  `FlatCategory` table — see `prisma/seed.ts`. No code contains
  `if (floor <= 11)`-style logic.
- Seed script that generates all 18 floors / 130 flats from that data
- REST endpoints for every module (buildings, floors, flats, flat
  categories, customers, payments, documents, notifications, reports)

**Frontend**
- Expo + TypeScript, feature-based folder structure mirroring the backend
- Luxury design system: brand color theme (warm ivory, champagne gold,
  bronze, charcoal, forest green), typography scale, spacing/radius tokens,
  dark mode support via `useColorScheme`
- JWT auth flow (Zustand store + AsyncStorage persistence)
- Dashboard hero screen with an animated, tappable-hotspot building
  visual (Rooftop / Garden / Entrance / Parking / Club House / Building)
- Building → Floor → Flat Details navigation flow
- Floor screen renders whatever categories the API returns for that
  floor — **no hardcoded floor logic on the frontend either**
- Flat Details, Payments, Customer "My Home" dashboard, and
  Notifications screens
- Reusable UI kit: `AppButton`, `AppCard`, `AppText`, `StatusBadge`,
  `ScreenContainer`

## What's intentionally left as scaffolding for the next pass

Per the master prompt's staged working method, this is steps 1–10
(architecture → floor navigation) at solid depth, with steps 11–14
(payments, reports, notifications, backend polish) stubbed with real
endpoints/screens but not deeply featured yet:

- Admin-side screens (inventory management UI, media upload, pricing
  editor, customer assignment UI, reports/export screens) — backend
  routes exist, admin UI does not yet
- Building rotation/drag/zoom 3D interaction (current hero is a clean
  animated SVG placeholder — swap `BuildingHero.tsx` for the real
  promotional artwork or a 3D asset when available)
- Push notifications (in-app notification list works; device push not wired)
- PDF/Excel report export
- Automatic payment reminder scheduling (cron/job runner)

None of these require restructuring — they plug into the existing
modules.

---

## Backend setup

```bash
cd backend
cp .env.example .env        # then edit DATABASE_URL / JWT_SECRET
npm install
npm run prisma:generate
npm run prisma:migrate       # creates tables
npm run seed                 # generates the 18-floor / 130-flat inventory
npm run dev                  # starts on http://localhost:4000
```

Demo logins created by the seed script:
- Admin: `admin@9anemoneheights.com` / `Admin@123`
- Customer: `customer@example.com` / `Customer@123`

Requires a running PostgreSQL instance matching `DATABASE_URL`.

## Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npx expo start
```

Then press `i` (iOS simulator), `a` (Android emulator), or scan the QR
code with Expo Go on your phone.

**Important:** if testing on a physical device, `localhost` won't reach
your backend. Set `EXPO_PUBLIC_API_URL` in `frontend/.env` to your
machine's LAN IP, e.g. `http://192.168.1.20:4000/api`.

## Architecture principle carried through both codebases

The one rule enforced everywhere: **the floor/category/pricing
structure is data, not code.** Change `FlatCategory` rows (via the
seed script or the `flat-categories` API) and both the floor screen
and the building totals update automatically — no redeploy of
business logic required.
