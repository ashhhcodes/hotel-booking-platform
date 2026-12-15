# The Aurelia Grand — Boutique Hotel & Courtyard Dining Platform

A full-stack, 14-page hospitality reservation platform and restaurant management system built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL)**.

## Core Capabilities
- **40-Room Physical Inventory (101–406):** Four room tiers across four floors (*Standard Heritage*, *Deluxe Garden*, *Executive Balcony*, *Royal Suite*) with live date-range availability calculation.
- **Atomic Double-Booking Prevention:** PostgreSQL row-level locking (FOR UPDATE SKIP LOCKED) assigns an exact unbooked room number on checkout and blocks overlapping date ranges.
- **Hotel-Cum-Restaurant Dining (/dining):** Full **Breakfast**, **Lunch**, **Dinner**, and **Beverages** menus with dietary filters, live table reservations, and checkout meal packages.
- **Staff Control Panel (/admin):** PIN-protected (2026) operations dashboard featuring a live 40-room visual rack grid, reservation check-in/check-out workflow, live restaurant menu CMS, and inquiry management.
- **Technical SEO:** Dynamic /robots.txt (disallowing /admin and /api/) and /sitemap.xml covering all public routes and room tiers.
