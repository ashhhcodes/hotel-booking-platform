import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#1B3022] text-[#FAF8F5] border-t border-[#1B3022]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand Statement */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#B08D57]">
                Established 1928
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold tracking-[0.12em] uppercase text-[#FAF8F5]">
                The Aurelia Grand
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#FAF8F5]/75 max-w-sm">
              Forty restored residences arranged around a frangipani courtyard,
              paired with seasonal farm-to-table dining, Ayurvedic bodywork, and
              heritage banquet salons.
            </p>
            <div className="pt-2 text-xs font-mono text-[#FAF8F5]/70 space-y-1">
              <p>14 Colonnade Avenue, Heritage Quarter</p>
              <p>Check-In 14:00 · Check-Out 11:00</p>
            </div>
          </div>

          {/* Column 2: Rooms & Dining */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
              Residences &amp; Table
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F5]/80">
              <li>
                <Link
                  href="/rooms"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  All 40 Rooms &amp; Suites
                </Link>
              </li>
              <li>
                <Link
                  href="/rooms/standard-heritage"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Standard Heritage
                </Link>
              </li>
              <li>
                <Link
                  href="/rooms/deluxe-garden"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Deluxe Garden
                </Link>
              </li>
              <li>
                <Link
                  href="/rooms/executive-balcony"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Executive Balcony
                </Link>
              </li>
              <li>
                <Link
                  href="/rooms/royal-suite"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Royal Suite
                </Link>
              </li>
              <li>
                <Link
                  href="/dining"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  The Courtyard Restaurant
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Estate & Gatherings */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
              The Estate
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F5]/80">
              <li>
                <Link
                  href="/facilities"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Facilities &amp; Spa
                </Link>
              </li>
              <li>
                <Link
                  href="/experiences"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Experiences
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Weddings &amp; Events
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Visual Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/offers"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Seasonal Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Guest Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
              Guest Services
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F5]/80">
              <li>
                <Link
                  href="/book"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Reserve a Room
                </Link>
              </li>
              <li>
                <Link
                  href="/bookings"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  My Bookings &amp; Voucher
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Heritage &amp; Sustainability
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  Contact &amp; Policies
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-[#FAF8F5]/60 hover:text-[#B08D57] transition-colors"
                >
                  Staff Control Panel
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Portfolio Badge Bar */}
        <div className="mt-14 pt-8 border-t border-[#FAF8F5]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-[#FAF8F5]/65">
            &copy; {new Date().getFullYear()} The Aurelia Grand. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center px-3 py-1 border border-[#B08D57]/45 bg-[#FAF8F5]/5 text-[11px] font-mono tracking-[0.12em] uppercase text-[#B08D57] rounded-sm">
              Demo Build &bull; Portfolio Preview
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
