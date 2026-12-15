import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Car,
  Coffee,
  Maximize2,
  Sparkles,
  Sun,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Zap,
  Star,
} from "lucide-react";
import AvailabilityBar from "@/components/AvailabilityBar";

const ROOM_TIERS = [
  {
    slug: "standard-heritage",
    category: "Standard Heritage",
    floor: "Floor 01 · 12 Rooms",
    price: "₹4,500",
    size: "280 sq. ft.",
    guests: "Up to 2 Guests",
    bed: "Queen Heritage Bed",
    summary:
      "Restored teakwood furnishings, lime-plastered walls, and quiet colonnade views crafted for restful solo or couple stays.",
    image:
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "deluxe-garden",
    category: "Deluxe Garden",
    floor: "Floor 02 · 12 Rooms",
    price: "₹6,800",
    size: "360 sq. ft.",
    guests: "Up to 3 Guests",
    bed: "King Bed + Window Daybed",
    summary:
      "Sunlit second-floor sanctuary overlooking the frangipani courtyard with a cushioned reading alcove and brass bath fixtures.",
    image:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "executive-balcony",
    category: "Executive Balcony",
    floor: "Floor 03 · 10 Rooms",
    price: "₹9,500",
    size: "450 sq. ft.",
    guests: "Up to 3 Guests",
    bed: "King Canopy Bed",
    summary:
      "Expansive third-floor residence featuring a private stone veranda, outdoor lounge seating, and complimentary evening turndown.",
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "royal-suite",
    category: "Royal Suite",
    floor: "Floor 04 · 06 Suites",
    price: "₹15,000",
    size: "720 sq. ft.",
    guests: "Up to 4 Guests",
    bed: "Four-Poster King + Living Salon",
    summary:
      "Top-floor corner suite with separate drawing room, four-poster bed, marble spa bath, and dedicated butler service.",
    image:
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
  },
];

const DINING_PERIODS = [
  {
    period: "Breakfast",
    hours: "07:00 AM – 10:30 AM",
    highlight: "Malabar Egg Roast & Appam · Filter Kaapi",
    description:
      "Sunlit veranda service featuring heirloom rice hoppers, single-estate Chikmagalur coffee, and house-baked sourdough.",
    image:
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=80",
  },
  {
    period: "Lunch",
    hours: "12:30 PM – 03:30 PM",
    highlight: "Aurelia Courtyard Thali · Dum Pukht Biryani",
    description:
      "Seasonal regional thalis, wood-fired small plates, and crisp coastal grills harvested daily from partner farms.",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
  },
  {
    period: "Dinner",
    hours: "07:00 PM – 11:00 PM",
    highlight: "24-Hour Dal Aurelia · Nalli Nihari & Sheermal",
    description:
      "Candlelit open-air dining under frangipani trees with overnight charcoal-simmered gravies and zero-proof botanical pairings.",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
  },
];

const FACILITIES_STRIP = [
  {
    icon: Waves,
    title: "Heated Infinity Pool",
    detail: "Temperature-controlled lap pool open 06:00 – 22:00",
  },
  {
    icon: Sparkles,
    title: "Prana Ayurvedic Spa",
    detail: "Four private treatment suites & herbal steam rituals",
  },
  {
    icon: Wifi,
    title: "1 Gbps Fiber & Library",
    detail: "Quiet co-working salon with acoustic booths",
  },
  {
    icon: Zap,
    title: "EV Charging Bays",
    detail: "Fast AC & DC chargers reserved for resident guests",
  },
  {
    icon: Car,
    title: "Chauffeur Transfers",
    detail: "24-hour airport sedan & heritage quarter pickups",
  },
  {
    icon: Coffee,
    title: "All-Day Conservatory",
    detail: "Single-estate pour-overs and evening high tea",
  },
];

const GUEST_REVIEWS = [
  {
    quote:
      "Room 304 felt like stepping into a well-kept family estate rather than a commercial hotel. Mornings on the stone balcony with filter kaapi are hard to beat.",
    author: "Meera Subramanian",
    stay: "Executive Balcony · 3 Nights",
    rating: 5,
  },
  {
    quote:
      "We booked the Courtyard Table for our anniversary dinner after a spa afternoon. The 24-hour Dal Aurelia and kokum spritz alone merit a return visit.",
    author: "Siddharth & Kavya Rao",
    stay: "Royal Suite · 2 Nights",
    rating: 5,
  },
  {
    quote:
      "Seamless digital check-in, fast fiber in the reading library for morning calls, and genuine warmth from the concierge team.",
    author: "Daniel Lindqvist",
    stay: "Deluxe Garden · 4 Nights",
    rating: 5,
  },
];

export default function HomePage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* 1. FULL-BLEED ARCHITECTURAL HERO + CHECK AVAILABILITY BAR */}
      <section className="relative min-h-[82vh] flex flex-col justify-between overflow-hidden bg-[#1B3022]">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=80"
          alt="The Aurelia Grand heritage courtyard and colonnade"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1B3022] via-[#1B3022]/55 to-[#1B3022]/40"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-16 sm:pt-24 pb-10 flex-1 flex flex-col justify-between gap-12">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 border border-[#B08D57]/50 bg-[#1B3022]/75 text-[11px] font-mono tracking-[0.22em] uppercase text-[#FAF8F5] rounded-sm">
              <span>Est. 1928</span>
              <span className="h-3 w-px bg-[#B08D57]/50" aria-hidden="true" />
              <span className="text-[#B08D57]">40 Numbered Rooms</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-[#FAF8F5] leading-[1.05]">
              Lime-plastered quietude, <br className="hidden sm:block" />
              <span className="italic font-normal text-[#F2EDE4]">
                courtyard table &amp; heritage stay.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#FAF8F5]/85 max-w-xl leading-relaxed font-normal">
              A restored 1928 colonial-era residence offering forty numbered
              rooms across four floors, open-air farm-to-table dining, and
              unhurried hospitality.
            </p>
          </div>

          <div className="w-full space-y-3">
            <AvailabilityBar />
            <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono tracking-[0.14em] uppercase text-[#FAF8F5]/75">
              <span>
                Direct Booking Benefit: Use code{" "}
                <strong className="text-[#B08D57]">DIRECT15</strong> for 15% off
              </span>
              <Link
                href="/rooms"
                className="underline decoration-[#B08D57] underline-offset-4 hover:text-[#FAF8F5]"
              >
                Browse All 40 Rooms &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOTEL HERITAGE STORY & KEY STATS */}
      <section className="border-b border-[#E5DFD5] bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                The Heritage Wing · Since 1928
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium leading-[1.12] text-[#1C1B19]">
                Restored masonry, hand-turned teak, and a living courtyard.
              </h2>
              <p className="text-base text-[#6E6A63] leading-relaxed">
                Originally built in 1928 as a merchant&apos;s winter residence,
                The Aurelia Grand preserves hand-finished lime plaster,
                terracotta colonnades, and high-ceilinged verandas while pairing
                every stay with modern climate control, acoustic insulation, and
                solar-heated water.
              </p>
              <p className="text-base text-[#6E6A63] leading-relaxed">
                Every reservation assigns a real physical room number—from
                ground-floor Heritage quarters to fourth-floor Royal Suites—so
                your space is held exclusively for your dates.
              </p>

              {/* Key Stats Bar */}
              <div className="pt-4 grid grid-cols-3 gap-6 border-t border-[#E5DFD5]">
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-medium text-[#1B3022]">
                    40
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#6E6A63]">
                    Numbered Rooms
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-medium text-[#1B3022]">
                    1928
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#6E6A63]">
                    Heritage Wing
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-medium text-[#1B3022]">
                    3
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#6E6A63]">
                    Daily Table Services
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#1B3022] hover:text-[#B08D57] transition-colors"
                >
                  <span>Read Our Heritage &amp; Sustainability Charter</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Asymmetric Architectural Image Pair */}
            <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-end">
              <div className="col-span-8 border border-[#E5DFD5] bg-[#F2EDE4] p-2 rounded-sm">
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
                    alt="The Aurelia Grand exterior stone facade and gardens"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="col-span-4 space-y-4">
                <div className="border border-[#E5DFD5] bg-[#FFFFFF] p-4 rounded-sm">
                  <Sun className="w-5 h-5 text-[#B08D57] mb-3" />
                  <p className="font-serif text-lg font-medium text-[#1C1B19]">
                    Zero Single-Use Plastic
                  </p>
                  <p className="mt-1 text-xs text-[#6E6A63] leading-relaxed">
                    Glass-bottled spring water, botanical amenities, and solar
                    thermal heating across all 4 floors.
                  </p>
                </div>
                <div className="border border-[#E5DFD5] bg-[#1B3022] text-[#FAF8F5] p-4 rounded-sm">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
                    Farm-to-Table
                  </p>
                  <p className="mt-2 font-serif text-lg">
                    Courtyard Dining
                  </p>
                  <p className="mt-1 text-xs text-[#FAF8F5]/75 leading-relaxed">
                    24 seasonal plates across Breakfast, Lunch, Dinner &amp;
                    Artisanal Drinks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUR ROOM TIER PREVIEW CARDS */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                Accommodations · Floors 01 – 04
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#1C1B19]">
                Four Distinct Room Categories
              </h2>
            </div>
            <Link
              href="/rooms"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#1B3022] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors self-start md:self-auto"
            >
              <span>Compare All 40 Rooms</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ROOM_TIERS.map((room) => (
              <article
                key={room.slug}
                className="group bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm flex flex-col overflow-hidden hover:border-[#B08D57] transition-colors"
              >
                <Link
                  href={`/rooms/${room.slug}`}
                  className="block aspect-[4/3] overflow-hidden bg-[#F2EDE4]"
                >
                  <img
                    src={room.image}
                    alt={room.category}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]">
                      <span>{room.floor}</span>
                      <span className="text-[#B08D57] font-medium">
                        {room.price}
                        <span className="text-[#6E6A63]">/night</span>
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl font-medium text-[#1C1B19]">
                      <Link
                        href={`/rooms/${room.slug}`}
                        className="hover:text-[#1B3022] transition-colors"
                      >
                        {room.category}
                      </Link>
                    </h3>

                    <p className="text-sm text-[#6E6A63] leading-relaxed">
                      {room.summary}
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-[#E5DFD5]">
                    <div className="grid grid-cols-2 gap-2 text-xs text-[#6E6A63]">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Maximize2 className="w-3.5 h-3.5 text-[#B08D57]" />
                        {room.size}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#B08D57]" />
                        {room.guests}
                      </span>
                      <span className="col-span-2 inline-flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-[#B08D57]" />
                        {room.bed}
                      </span>
                    </div>

                    <Link
                      href={`/rooms/${room.slug}`}
                      className="w-full inline-flex items-center justify-between px-4 py-2.5 border border-[#E5DFD5] bg-[#FAF8F5] group-hover:bg-[#1B3022] group-hover:text-[#FAF8F5] group-hover:border-[#1B3022] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
                    >
                      <span>View Residence</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THE COURTYARD RESTAURANT HIGHLIGHT (BREAKFAST / LUNCH / DINNER) */}
      <section className="border-b border-[#E5DFD5] bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                The Courtyard Restaurant
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#1C1B19]">
                From Morning Filter Kaapi to Charcoal-Slowed Dinners
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/dining"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#1B3022] text-[#FAF8F5] hover:bg-[#264230] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
              >
                <UtensilsCrossed className="w-4 h-4 text-[#B08D57]" />
                <span>Explore Menus &amp; Book Table</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {DINING_PERIODS.map((item) => (
              <div
                key={item.period}
                className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F2EDE4]">
                  <img
                    src={item.image}
                    alt={`${item.period} service at The Courtyard Restaurant`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-2xl font-medium text-[#1C1B19]">
                        {item.period}
                      </h3>
                      <span className="font-mono text-[11px] text-[#B08D57]">
                        {item.hours}
                      </span>
                    </div>
                    <p className="text-xs font-mono uppercase tracking-[0.1em] text-[#1B3022]">
                      {item.highlight}
                    </p>
                    <p className="text-sm text-[#6E6A63] leading-relaxed pt-1">
                      {item.description}
                    </p>
                  </div>

                  <Link
                    href={`/dining?period=${item.period.toLowerCase()}`}
                    className="pt-3 border-t border-[#E5DFD5] inline-flex items-center justify-between text-xs font-medium tracking-[0.14em] uppercase text-[#1B3022] hover:text-[#B08D57] transition-colors"
                  >
                    <span>View {item.period} Menu</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FACILITIES STRIP */}
      <section className="border-b border-[#E5DFD5] bg-[#1B3022] text-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                Modern Amenities · Heritage Grounding
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#FAF8F5]">
                Designed for Work, Rest &amp; Recovery
              </h2>
            </div>
            <Link
              href="/facilities"
              className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#B08D57] hover:text-[#FAF8F5] transition-colors"
            >
              <span>All Estate Facilities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#FAF8F5]/15 border border-[#FAF8F5]/15">
            {FACILITIES_STRIP.map((facility) => {
              const Icon = facility.icon;
              return (
                <div
                  key={facility.title}
                  className="bg-[#1B3022] p-6 flex items-start gap-4"
                >
                  <div className="w-10 h-10 shrink-0 border border-[#B08D57]/40 bg-[#FAF8F5]/5 flex items-center justify-center rounded-sm">
                    <Icon className="w-5 h-5 text-[#B08D57]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#FAF8F5]">
                      {facility.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#FAF8F5]/75 leading-relaxed">
                      {facility.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. GUEST REVIEWS & DIRECT BOOKING CTA */}
      <section className="bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                Guest Ledger
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
                Notes from Recent Stays
              </h2>
            </div>
            <p className="font-mono text-xs text-[#6E6A63]">
              4.9 / 5.0 Average Across Verified Guests
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GUEST_REVIEWS.map((review) => (
              <blockquote
                key={review.author}
                className="bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-7 rounded-sm flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-1 text-[#B08D57]">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-[#B08D57] text-[#B08D57]"
                      />
                    ))}
                  </div>
                  <p className="font-serif text-lg sm:text-xl italic leading-relaxed text-[#1C1B19]">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <footer className="pt-4 border-t border-[#E5DFD5]">
                  <p className="text-sm font-medium text-[#1C1B19]">
                    {review.author}
                  </p>
                  <p className="mt-0.5 text-xs font-mono text-[#6E6A63]">
                    {review.stay}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Editorial Closing Callout */}
          <div className="mt-16 border border-[#E5DFD5] bg-[#F2EDE4] p-8 sm:p-10 rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
                Seasonal Privileges
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                Plan a weekend escape, banquet, or courtyard dinner.
              </h3>
              <p className="text-sm text-[#6E6A63]">
                Explore direct-booking promo codes including{" "}
                <span className="font-mono text-[#1C1B19]">DIRECT15</span> and{" "}
                <span className="font-mono text-[#1C1B19]">WEEKEND20</span>, or
                inquire about private weddings at The Banyan Lawn.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/offers"
                className="px-5 py-3 border border-[#1B3022] bg-[#FFFFFF] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
              >
                View Offers
              </Link>
              <Link
                href="/book"
                className="px-6 py-3 bg-[#1B3022] text-[#FAF8F5] hover:bg-[#264230] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
              >
                Begin Reservation
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
