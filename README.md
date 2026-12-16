# The Aurelia Grand — Boutique Hotel & Courtyard Dining Platform

A full-stack, 14-page hospitality reservation platform and restaurant management system built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL)**.

## Core Capabilities
- **40-Room Physical Inventory (101–406):** Four room tiers across four floors (*Standard Heritage*, *Deluxe Garden*, *Executive Balcony*, *Royal Suite*) with live date-range availability calculation.
- **Atomic Double-Booking Prevention:** PostgreSQL row-level locking (FOR UPDATE SKIP LOCKED) assigns an exact unbooked room number on checkout and blocks overlapping date ranges.
- **Hotel-Cum-Restaurant Dining (/dining):** Full **Breakfast**, **Lunch**, **Dinner**, and **Beverages** menus with dietary filters, live table reservations, and checkout meal packages.
- **Staff Control Panel (/admin):** PIN-protected (2026) operations dashboard featuring a live 40-room visual rack grid, reservation check-in/check-out workflow, live restaurant menu CMS, and inquiry management.
- **Technical SEO:** Dynamic /robots.txt (disallowing /admin and /api/) and /sitemap.xml covering all public routes and room tiers.

## 14-Page Sitemap
1. / — Home & Live Date Availability Search
2. /rooms — Rooms & Suites Catalog with Live Remaining Counts
3. /rooms/[slug] — Dynamic Room Tier Specifications & Wing Details
4. /dining — Courtyard Restaurant (Breakfast, Lunch, Dinner, Beverages) & Table Booking
5. /facilities — Infinity Pool, Prana Spa, Technogym, Co-Working & EV Charging
6. /experiences — Curated Heritage Walks & Wellness Rituals
7. /events — Banquets, Weddings & Venue Proposal Inquiries
8. /gallery — Filterable Architectural & Hospitality Gallery
9. /offers — Seasonal Privileges (DIRECT15, WEEKEND20, DINEFREE)
10. /about — 1928 Restoration, Sustainability Metrics & Culinary Leadership
11. /contact — Concierge Desk, House Policies & FAQ Accordion
12. /book — Multi-Step Room Checkout with Meal Plans & Add-ons
13. /bookings — Guest Reservation Lookup, Cancellation & Printable Voucher
14. /admin — Staff Control Panel (Demo PIN: 2026)

## Concurrency & Double-Booking Prevention
Room assignments are handled inside PostgreSQL via create_hotel_booking(...) using SELECT ... FOR UPDATE SKIP LOCKED across the 40 numbered rooms (101–406). Overlapping date ranges (check_in < existing_check_out AND check_out > existing_check_in) are blocked at the database transaction layer, returning HTTP 409 if a tier reaches full occupancy.

## Local Setup & Environment Variables
1. Install dependencies: `npm install`
2. Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Execute `supabase/schema_and_seed.sql` in your Supabase SQL Editor
4. Start the server: `npm run dev`
