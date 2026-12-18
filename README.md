<div align="center">

# The Aurelia Grand

**Boutique Heritage Hotel & Courtyard Dining Platform**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-1B3022?style=for-the-badge&logo=vercel&logoColor=FAF8F5)](https://hotel-booking-platform-hrb8.vercel.app)
[![Vercel Status](https://deploy-badge.vercel.app/?url=https://hotel-booking-platform-hrb8.vercel.app&name=vercel&style=for-the-badge)](https://hotel-booking-platform-hrb8.vercel.app)

![Next.js 15](https://img.shields.io/badge/Next.js-15-1C1B19?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-JS_v2-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-PL%2FpgSQL_RPC-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Hosted-000000?style=for-the-badge&logo=vercel&logoColor=white)

<p>
  <a href="#live-demo">Live Demo</a> &middot;
  <a href="#architecture">Architecture</a> &middot;
  <a href="#14-page-map">14-Page Map</a> &middot;
  <a href="#database-concurrency">Database &amp; Concurrency</a> &middot;
  <a href="#api-reference">API Reference</a> &middot;
  <a href="#local-setup">Local Setup</a> &middot;
  <a href="#scaling-roadmap">Scaling Roadmap</a>
</p>

</div>

---

<a id="live-demo"></a>

> [!TIP]
> **Evaluator Quick-Start**
> - **Live Deployment:** Open [hotel-booking-platform-hrb8.vercel.app](https://hotel-booking-platform-hrb8.vercel.app) and test date-based room search directly from the home availability bar.
> - **Staff Control Panel (`/admin`):** Unlock with Demo PIN **`2026`** or click the **`Auto-Fill Demo PIN (2026)`** button on the gate screen to inspect the 40-room live rack, reservation statuses, Menu CMS, and inquiries.
> - **Checkout Promo Codes (`/book` & `/offers`):** Test **`DIRECT15`** (15% off base room tariff), **`WEEKEND20`** (20% off base room tariff for 2+ nights), and **`DINEFREE`** (flat ₹1,500 off subtotals ≥ ₹4,000).
> - **Sample Reservation Lookup (`/bookings`):** Retrieve seeded reservation **`AUR-1001`** with email **`rohan.demo@example.com`** (or click **`Load Sample AUR-1001`**) to inspect the printable voucher and cancellation flow.

> [!NOTE]
> **Dynamic Technical SEO:** [`/robots.txt`](src/app/robots.ts) and [`/sitemap.xml`](src/app/sitemap.ts) are generated dynamically via Next.js App Router Metadata Routes. Crawlers are allowed on `/` and disallowed from `/admin` and `/api/`, while `/sitemap.xml` emits all 12 static public routes and 4 room tier slugs (`16` URLs total).

---

## Core Engineering Highlights

| Capability Pillar | Implementation Details | Source Reference |
| :--- | :--- | :--- |
| **40-Room Physical Inventory** | 40 numbered rooms (`101`–`406`) across 4 floors & 4 categories (*Standard Heritage*, *Deluxe Garden*, *Executive Balcony*, *Royal Suite*) with live remaining room counts. | [`supabase/schema_and_seed.sql`](supabase/schema_and_seed.sql), [`src/app/rooms/page.tsx`](src/app/rooms/page.tsx) |
| **Atomic Double-Booking Prevention** | PostgreSQL `create_hotel_booking` RPC executes `SELECT ... FOR UPDATE SKIP LOCKED` with strict half-open date overlap checks (`[check_in, check_out)`), returning HTTP `409` on tier exhaustion. | [`supabase/schema_and_seed.sql`](supabase/schema_and_seed.sql), [`src/app/api/bookings/route.ts`](src/app/api/bookings/route.ts) |
| **Server-Verified Pricing Engine** | Shared pure calculator (`calculateBookingTotal`) validates meal plans, stay add-ons, and promo codes identically on client preview and server `POST /api/bookings`. | [`src/lib/pricing.ts`](src/lib/pricing.ts), [`src/components/BookingCheckoutClient.tsx`](src/components/BookingCheckoutClient.tsx) |
| **Courtyard Dining & Table Booking** | 24 seeded dishes across *Breakfast*, *Lunch*, *Dinner*, and *Beverages & Desserts* with dietary filters, live stock badges, and `table_reservations` booking. | [`src/app/dining/page.tsx`](src/app/dining/page.tsx), [`src/components/DiningClient.tsx`](src/components/DiningClient.tsx) |
| **Staff Control Panel (`/admin`)** | PIN-protected (`2026`, persisted in `sessionStorage`) operations console with live KPIs, 40-room rack inspector, maintenance toggles, booking lifecycle transitions, Menu CMS, and inquiries. | [`src/app/admin/page.tsx`](src/app/admin/page.tsx), [`src/components/AdminDashboardClient.tsx`](src/components/AdminDashboardClient.tsx) |
| **Printable Digital Folio & Cancellation** | `@media print` guest voucher displaying assigned physical room number, meal plan, itemized total, and 1-click reservation cancellation returning rooms to live inventory. | [`src/app/bookings/page.tsx`](src/app/bookings/page.tsx), [`src/components/BookingLookupClient.tsx`](src/components/BookingLookupClient.tsx) |
| **Technical SEO & Metadata** | Programmatic `robots.ts` and `sitemap.ts` paired with `robots: { index: false, follow: false }` on `/admin` and `next/image` remote domain config. | [`src/app/robots.ts`](src/app/robots.ts), [`src/app/sitemap.ts`](src/app/sitemap.ts), [`next.config.ts`](next.config.ts) |

---

<a id="architecture"></a>

## System Architecture & Booking Concurrency

### Platform Architecture

```mermaid
flowchart LR
    U["Guest / Staff Browser"] -->|"HTTPS Requests"| V["Vercel Edge & Node Runtime"]
    V --> N["Next.js 15 App Router"]

    subgraph N["Next.js 15 Application"]
        SSR["SSR & Static Pages (14 Routes + SEO)"]
        API["Route Handlers (/api/availability, /api/bookings)"]
        PR["Shared Pricing Engine (src/lib/pricing.ts)"]
        API --> PR
    end

    SSR -->|"Supabase JS Client"| SB["Supabase PostgreSQL"]
    API -->|"RPC & Queries"| SB

    subgraph SB["PostgreSQL Database"]
        TBL["5 Tables (rooms, bookings, menu_items, table_reservations, inquiries)"]
        RPC["PL/pgSQL RPCs (get_room_availability, create_hotel_booking)"]
    end
```

### Atomic Room Assignment & Overlap Prevention

Every checkout submission routes through `POST /api/bookings`, recomputes the canonical tariff server-side from database room rates, and delegates physical room selection to `create_hotel_booking(...)` inside a PostgreSQL transaction using `FOR UPDATE SKIP LOCKED`.

```mermaid
sequenceDiagram
    autonumber
    actor Guest as "Guest (/book)"
    participant API as "POST /api/bookings"
    participant Pricing as "calculateBookingTotal()"
    participant DB as "PostgreSQL: create_hotel_booking()"

    Guest->>API: Submit stay dates, tier slug, meal plan, add-ons, promo & guest info
    API->>API: Validate dates, guest count <= tier max_guests, and payload
    API->>DB: Fetch canonical rooms.price_per_night & max_guests
    API->>Pricing: Recompute total_amount & validate promo_code server-side
    alt Invalid promo code or payload
        API-->>Guest: HTTP 400 { error }
    else Validated payload
        API->>DB: Call rpc("create_hotel_booking", p_slug, p_check_in, p_check_out, ...)
        Note over DB: SELECT id, room_number FROM rooms<br/>WHERE status = 'available'<br/>AND NOT EXISTS overlapping ('confirmed', 'checked_in') booking<br/>ORDER BY room_number ASC FOR UPDATE SKIP LOCKED LIMIT 1
        alt Free physical room locked
            DB->>DB: Generate unique AUR-XXXX ref & INSERT into bookings
            DB-->>API: Return { booking_id, booking_ref, room_number }
            API-->>Guest: HTTP 201 { booking_id, booking_ref, room_number, total_amount }
        else All rooms in tier occupied or in maintenance
            DB-->>API: RAISE EXCEPTION "No rooms available in this category..."
            API-->>Guest: HTTP 409 { error: "All rooms in this category are booked..." }
        end
    end
```

---

## Reference Deep-Dives

<a id="14-page-map"></a>
<details>
<summary><strong>14-Page Route Map & Feature Breakdown</strong> — 14 application pages, 2 API route handlers, and 2 technical SEO routes</summary>

<br />

| # | Route | Source File | Render Mode | Core Functionality |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `/` | [`src/app/page.tsx`](src/app/page.tsx) | Static + Client Bar | Editorial hero, interactive Check Availability bar routing to `/rooms`, 1928 heritage stats, 4 room tier cards, Courtyard Dining highlight, facilities strip, and guest reviews. |
| 2 | `/rooms` | [`src/app/rooms/page.tsx`](src/app/rooms/page.tsx) | Dynamic SSR (`force-dynamic`) | Reads `checkIn`, `checkOut`, `guests` from `searchParams`; calls `get_room_availability` RPC for live remaining counts; filterable by category, guests, and max tariff. |
| 3 | `/rooms/[slug]` | [`src/app/rooms/[slug]/page.tsx`](src/app/rooms/[slug]/page.tsx) | Dynamic SSR (`force-dynamic`) | Validates `standard-heritage`, `deluxe-garden`, `executive-balcony`, `royal-suite`; displays wing room numbers (`101`–`406`), amenities, gallery, and live availability widget. |
| 4 | `/dining` | [`src/app/dining/page.tsx`](src/app/dining/page.tsx) | Dynamic SSR (`force-dynamic`) | Loads `menu_items` across Breakfast, Lunch, Dinner, and Beverages & Desserts with dietary filters (`All`, `Vegetarian`, `Non-Vegetarian`, `Chef's Signature`) and `table_reservations` form. |
| 5 | `/facilities` | [`src/app/facilities/page.tsx`](src/app/facilities/page.tsx) | Static | Showcases Heated Infinity Pool, Prana Ayurvedic Spa, 24/7 Technogym Studio, 1 Gbps Co-Working Library, EV Charging Bays, and 24-Hour Concierge & Airport Chauffeur. |
| 6 | `/experiences` | [`src/app/experiences/page.tsx`](src/app/experiences/page.tsx) | Static | Highlights 4 curated experiences (*Dawn Heritage Walk*, *Private Candlelit Courtyard Dining*, *Prana Couple Ritual*, *Weekend Culinary Workshop*) linked to `/contact?subject=...`. |
| 7 | `/events` | [`src/app/events/page.tsx`](src/app/events/page.tsx) | Static + Client Form | Showcases *The Durbar Ballroom* (250 pax), *The Banyan Lawn* (400 pax), and *The Boardroom* (30 pax), capacity matrix, and live Event Proposal form (`inquiries` table). |
| 8 | `/gallery` | [`src/app/gallery/page.tsx`](src/app/gallery/page.tsx) | Static + Client Lightbox | Filterable architectural photography (`All`, `Rooms & Suites`, `Dining & Bar`, `Architecture`, `Pool & Spa`) with accessible keyboard-navigable lightbox modal. |
| 9 | `/offers` | [`src/app/offers/page.tsx`](src/app/offers/page.tsx) | Static + Client Copy | Displays `DIRECT15`, `WEEKEND20`, and `DINEFREE` privileges with 1-click **Copy Code** button and deep-links to `/book?promo=CODE`. |
| 10 | `/about` | [`src/app/about/page.tsx`](src/app/about/page.tsx) | Static | 1928 restoration story, concrete sustainability metrics (100% zero single-use plastics, 68% solar thermal heating, 45,000L rainwater cisterns), and leadership bios. |
| 11 | `/contact` | [`src/app/contact/page.tsx`](src/app/contact/page.tsx) | Static + `<Suspense>` Client | Property address, 24-hour concierge contact, Check-in (`2:00 PM`) / Check-out (`11:00 AM`) & cancellation rules, 6-item FAQ accordion, and `inquiries` contact form. |
| 12 | `/book` | [`src/app/book/page.tsx`](src/app/book/page.tsx) | Static Shell + `<Suspense>` Client | 3-step checkout pre-filled from query params; polls `/api/availability`, calculates meal plans/add-ons/promo codes, posts to `/api/bookings`, and redirects to `/bookings`. |
| 13 | `/bookings` | [`src/app/bookings/page.tsx`](src/app/bookings/page.tsx) | Static Shell + `<Suspense>` Client | Reservation lookup by `booking_ref` + `guest_email`, `@media print` digital folio displaying assigned room number, and online cancellation (`PATCH /api/bookings`). |
| 14 | `/admin` | [`src/app/admin/page.tsx`](src/app/admin/page.tsx) | Static Shell + Client Console | `noindex` staff panel gated by Demo PIN `2026` (`sessionStorage`); live KPIs, 40-room visual rack, booking status manager, Menu CMS, and table/event inquiry logs. |
| — | `/robots.txt` | [`src/app/robots.ts`](src/app/robots.ts) | App Router Metadata Route | Allows `/`, disallows `/admin` and `/api/`, declares `Sitemap`. |
| — | `/sitemap.xml` | [`src/app/sitemap.ts`](src/app/sitemap.ts) | App Router Metadata Route | Lists all 12 static public routes plus 4 room tier slugs (`16` total URLs). |

</details>

<a id="database-concurrency"></a>
<details>
<summary><strong>Database Schema & Seed Summary</strong> — 5 PostgreSQL tables, 2 RPC functions, 40 rooms, and 24 menu items</summary>

<br />

### Entity Relationship Diagram

```mermaid
erDiagram
    ROOMS ||--o{ BOOKINGS : "assigned via room_id"

    ROOMS {
        uuid id PK
        text room_number UK "101-406"
        int floor "1-4"
        text category
        text slug
        int price_per_night
        int max_guests
        int size_sqft
        text bed_type
        text status "available | maintenance"
        jsonb amenities
        text image_url
    }

    BOOKINGS {
        uuid id PK
        text booking_ref UK "AUR-XXXX"
        uuid room_id FK
        text guest_name
        text guest_email
        text guest_phone
        date check_in
        date check_out "check_out > check_in"
        int guests_count
        text meal_plan "room_only | breakfast | half_board | full_board"
        jsonb addons
        text promo_code
        int total_amount
        text status "confirmed | checked_in | checked_out | cancelled"
        timestamptz created_at
    }

    MENU_ITEMS {
        uuid id PK
        text name
        text description
        text meal_period "breakfast | lunch | dinner | beverages"
        text course
        int price
        boolean is_veg
        boolean is_signature
        boolean is_available
        timestamptz created_at
    }

    TABLE_RESERVATIONS {
        uuid id PK
        text guest_name
        text guest_email
        text guest_phone
        date reservation_date
        text meal_period "breakfast | lunch | dinner"
        int party_size "1-20"
        text special_requests
        text status "confirmed | seated | cancelled"
        timestamptz created_at
    }

    INQUIRIES {
        uuid id PK
        text inquiry_type "contact | event"
        text name
        text email
        text phone
        text subject
        text message
        date event_date
        int guest_count
        timestamptz created_at
    }
```

### Seeded Inventory (`supabase/schema_and_seed.sql`)

- **40 Numbered Rooms (`rooms`):**
  - **Floor 1 (`101`–`112`):** 12 &times; *Standard Heritage* (`standard-heritage`) — `₹4,500/night`, `280 sq. ft.`, max `2` guests, Queen Heritage Bed
  - **Floor 2 (`201`–`212`):** 12 &times; *Deluxe Garden* (`deluxe-garden`) — `₹6,800/night`, `360 sq. ft.`, max `3` guests, King Bed + Window Daybed
  - **Floor 3 (`301`–`310`):** 10 &times; *Executive Balcony* (`executive-balcony`) — `₹9,500/night`, `450 sq. ft.`, max `3` guests, King Canopy Bed
  - **Floor 4 (`401`–`406`):** 6 &times; *Royal Suite* (`royal-suite`) — `₹15,000/night`, `720 sq. ft.`, max `4` guests, Four-Poster King + Living Salon
- **24 Menu Items (`menu_items`):** 6 Breakfast plates, 6 Lunch plates, 6 Dinner plates, and 6 Beverages & Desserts.
- **3 Sample Bookings (`bookings`):** `AUR-1001` (Room `201`, `checked_in`, `rohan.demo@example.com`), `AUR-1002` (Room `401`, `confirmed`, `ananya.demo@example.com`), and `AUR-1003` (Room `302`, `confirmed`, `vikram.demo@example.com`).
- **PostgreSQL RPC Functions:**
  - `get_room_availability(p_check_in DATE, p_check_out DATE)` — Aggregates `total_rooms` and `available_rooms` per `slug` excluding `maintenance` rooms and overlapping `confirmed`/`checked_in` bookings.
  - `create_hotel_booking(...)` — `SECURITY DEFINER` function using `FOR UPDATE SKIP LOCKED` to atomically assign the lowest available `room_number` and generate a unique `AUR-XXXX` reference.

</details>

<a id="api-reference"></a>
<details>
<summary><strong>API Endpoints Reference</strong> — REST route handlers under <code>src/app/api/**</code></summary>

<br />

| Endpoint | Method | Query / Body Parameters | Success & Error Responses |
| :--- | :--- | :--- | :--- |
| `/api/availability` | `GET` | Query: `checkIn` (`YYYY-MM-DD`), `checkOut` (`YYYY-MM-DD`) | `200` `{ checkIn, checkOut, tiers }`<br>`400` Invalid or reversed dates<br>`500` Database RPC failure |
| `/api/bookings` | `GET` | Query: `ref` (`AUR-XXXX`), `email` (case-insensitive) | `200` `{ booking }` (joined with `rooms`)<br>`400` Missing params<br>`404` No matching booking |
| `/api/bookings` | `POST` | JSON: `slug`, `guest_name`, `guest_email`, `guest_phone`, `check_in`, `check_out`, `guests_count`, `meal_plan`, `addons`, `promo_code`, `special_requests` | `201` `{ booking_id, booking_ref, room_number, total_amount }`<br>`400` Validation / promo error<br>`409` Tier sold out for dates |
| `/api/bookings` | `PATCH` | JSON: `{ booking_ref, guest_email, action: "cancel" }` | `200` `{ booking }` (`status: "cancelled"`)<br>`400` Missing fields<br>`404` Not found<br>`409` Booking status is not `confirmed` |

#### Sample `curl` Verification

```bash
# 1. Check live availability per room tier
curl "http://localhost:3000/api/availability?checkIn=2026-12-24&checkOut=2026-12-26"

# 2. Create an atomic room reservation
curl -X POST "http://localhost:3000/api/bookings" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "royal-suite",
    "guest_name": "Aditi Kulkarni",
    "guest_email": "aditi@example.com",
    "guest_phone": "+91 98200 11223",
    "check_in": "2026-12-24",
    "check_out": "2026-12-26",
    "guests_count": 2,
    "meal_plan": "breakfast",
    "addons": ["Airport Sedan Pickup"],
    "promo_code": "WEEKEND20"
  }'

# 3. Look up a reservation voucher
curl "http://localhost:3000/api/bookings?ref=AUR-1001&email=rohan.demo@example.com"
```

</details>

<details>
<summary><strong>Pricing Engine, Meal Plans & Promo Codes</strong> — Shared client/server rules in <code>src/lib/pricing.ts</code></summary>

<br />

- **Meal Plans (`MEAL_PLAN_RATES` — per room, per night):**
  - `room_only`: `+₹0`
  - `breakfast`: `+₹600` (Daily veranda breakfast, 7:00 AM – 10:30 AM)
  - `half_board`: `+₹1,400` (Daily breakfast + Courtyard Dinner)
  - `full_board`: `+₹2,100` (Breakfast, Courtyard Thali Lunch & Dinner)
- **Stay Add-Ons (`ADDON_PRICES` — flat per stay):**
  - `Airport Sedan Pickup`: `+₹1,200`
  - `60-Min Spa Session`: `+₹2,500`
- **Promo Codes (`PROMO_CODES` — case-insensitive):**
  - `DIRECT15`: `15%` discount off base room tariff (`price_per_night * nights`)
  - `WEEKEND20`: `20%` discount off base room tariff when `nights >= 2`
  - `DINEFREE`: Flat `₹1,500` off total when `subtotal >= 4000`

</details>

<details>
<summary><strong>Project Folder Structure</strong> — Layout of <code>src/</code> and <code>supabase/</code></summary>

<br />

```text
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── supabase/
│   └── schema_and_seed.sql
└── src/
    ├── lib/
    │   ├── pricing.ts
    │   └── supabase.ts
    ├── components/
    │   ├── AdminDashboardClient.tsx
    │   ├── AvailabilityBar.tsx
    │   ├── BookingCheckoutClient.tsx
    │   ├── BookingLookupClient.tsx
    │   ├── ContactClient.tsx
    │   ├── DiningClient.tsx
    │   ├── EventInquiryForm.tsx
    │   ├── Footer.tsx
    │   ├── GalleryClient.tsx
    │   ├── Navbar.tsx
    │   ├── OfferCopyButton.tsx
    │   ├── RoomAvailabilityChecker.tsx
    │   └── RoomsCatalogClient.tsx
    └── app/
        ├── globals.css
        ├── layout.tsx
        ├── page.tsx
        ├── robots.ts
        ├── sitemap.ts
        ├── about/page.tsx
        ├── admin/page.tsx
        ├── api/
        │   ├── availability/route.ts
        │   └── bookings/route.ts
        ├── book/page.tsx
        ├── bookings/page.tsx
        ├── contact/page.tsx
        ├── dining/page.tsx
        ├── events/page.tsx
        ├── experiences/page.tsx
        ├── facilities/page.tsx
        ├── gallery/page.tsx
        ├── offers/page.tsx
        └── rooms/
            ├── page.tsx
            └── [slug]/page.tsx
```

</details>

<details>
<summary><strong>End-to-End QA & Concurrency Verification Checklist</strong> — Steps to verify booking isolation, CMS sync, and SEO</summary>

<br />

- [ ] **Room Exhaustion (`409` Guard):** Book 6 consecutive `royal-suite` stays for identical overlapping dates via `/book` or `POST /api/bookings`; verify rooms `401`–`406` are assigned (`201`) and the 7th attempt returns HTTP `409`.
- [ ] **Online Cancellation Release:** Cancel one of the confirmed stays on `/bookings` (`PATCH /api/bookings`) and confirm the released suite immediately increments available inventory on `/rooms` and `/api/availability`.
- [ ] **Maintenance Mode Exclusion:** Open `/admin` (`2026`), click a room tile under **40-Room Live Rack**, toggle **Set Maintenance Mode**, and verify `/rooms` decrements available tier inventory accordingly.
- [ ] **Menu CMS Live Sync:** Toggle a dish to `Sold Out` or add a new plate in `/admin` &rarr; **Restaurant Menu CMS**, then reload `/dining` to verify immediate updates.
- [ ] **Table & Inquiry Ingestion:** Submit a table booking on `/dining`, an event proposal on `/events`, and a message on `/contact`, then confirm all three appear under `/admin` &rarr; **Tables & Inquiries**.
- [ ] **Printable Folio & Technical SEO:** Trigger **Print / Save Voucher** on `/bookings` and inspect `/robots.txt` and `/sitemap.xml` on a production build (`npm run build && npm run start`).

</details>

---

<a id="local-setup"></a>

## Local Setup & Deployment

### 1. Install Dependencies

```bash
git clone <YOUR_PRIVATE_OR_FORKED_REPO_URL>
cd Hotel_Booking_Demo
npm install
```

### 2. Configure Environment Variables

Create `.env.local` in the project root with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> [!IMPORTANT]
> Never commit `.env.local` or expose real project keys in source control. [`src/lib/supabase.ts`](src/lib/supabase.ts) reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (also falling back to `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` if configured), while [`src/app/robots.ts`](src/app/robots.ts) and [`src/app/sitemap.ts`](src/app/sitemap.ts) read `NEXT_PUBLIC_SITE_URL`. Configure these exact keys inside **Vercel Project Settings &rarr; Environment Variables** before deploying.

### 3. Initialize Database & Seed Data

Open the **Supabase SQL Editor** for your project and run the full script at [`supabase/schema_and_seed.sql`](supabase/schema_and_seed.sql). This creates all 5 tables, installs `get_room_availability` and `create_hotel_booking`, and seeds 40 rooms (`101`–`406`), 24 menu items, and 3 sample bookings (`AUR-1001`, `AUR-1002`, `AUR-1003`).

### 4. Run Locally & Verify Build

```bash
# Development server
npm run dev

# Type-check and production build
npm run typecheck
npm run build
```

### 5. Deploy to Vercel

1. Import the repository in Vercel and keep the default **Next.js** framework preset.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` (`https://your-domain.vercel.app`) to Vercel Environment Variables.
3. Trigger a production deploy and verify `/robots.txt`, `/sitemap.xml`, and `/admin` (`2026`).

---

<a id="scaling-roadmap"></a>

## Future Scaling Roadmap

- [x] **v1 Core Platform:** 14-page editorial UI, 40-room physical inventory, atomic `FOR UPDATE SKIP LOCKED` booking RPC, server-verified pricing engine, Courtyard dining & table reservations, printable vouchers, `/admin` control panel, and dynamic `robots.txt` / `sitemap.xml`.
- [ ] **Guest Authentication & History Portal:** Replace email + reference lookup with Supabase Auth / Magic Links so returning guests can view past folios and manage preferences.
- [ ] **24/7 Courtyard Concierge Assistant:** Add a floating rule-based / AI concierge widget for instant room availability checks, dining hours, and local recommendations.
- [ ] **Live Payment Gateway Integration:** Integrate Razorpay or Stripe Checkout with server-side webhook signature verification before confirming `bookings`.
- [ ] **Automated Confirmation Vouchers:** Dispatch transactional HTML confirmation folios and WhatsApp/SMS arrival reminders via Resend on booking creation and cancellation.
- [ ] **Role-Based Staff Authentication:** Replace the demo `2026` PIN gate on `/admin` with Supabase Auth roles (`front_desk`, `kitchen_cms`, `manager`) and tightened RLS policies.
- [ ] **Dynamic Vercel Production URL Detection:** Auto-read `VERCEL_PROJECT_PRODUCTION_URL` in [`src/app/robots.ts`](src/app/robots.ts) and [`src/app/sitemap.ts`](src/app/sitemap.ts) when `NEXT_PUBLIC_SITE_URL` is unset.
- [ ] **Rate Limiting & E2E Regression Suite:** Add Upstash/middleware rate limiting on `/api/*` and Playwright end-to-end tests covering concurrent room exhaustion and admin workflows.

---

## Author

**Ashish Maurya** (`@ashhhcodes`)

[Back to top](#the-aurelia-grand)
