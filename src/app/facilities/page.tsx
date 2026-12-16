import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Car,
  Clock,
  ConciergeBell,
  Dumbbell,
  Sparkles,
  Waves,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Hotel Facilities & Modern Amenities",
  description:
    "Explore the heated infinity pool, Prana Ayurvedic Spa, 24/7 Technogym studio, co-working library, EV charging bays, concierge, and airport transfers.",
};

const FACILITIES = [
  {
    id: "infinity-pool",
    icon: Waves,
    category: "Aquatics & Sun Deck",
    title: "Temperature-Controlled Infinity Pool",
    hours: "06:00 AM – 10:00 PM",
    policy: "Complimentary for resident guests · Heated to 28°C year-round",
    description:
      "A 22-meter basalt-lined lap pool tucked behind the west colonnade, flanked by teak loungers, chilled towel service, and poolside kokum refreshments.",
    highlights: [
      "Maintained at a steady 28°C across winter mornings",
      "Dedicated shallow reflection ledge and shaded cabanas",
      "Fresh linen towels and botanical sun care provided deckside",
    ],
    image:
      "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "prana-spa",
    icon: Sparkles,
    category: "Wellness Sanctuary",
    title: "Prana Ayurvedic Spa",
    hours: "08:00 AM – 09:00 PM",
    policy: "Advance slot recommended · 60-min session available as booking add-on",
    description:
      "Four limestone treatment suites offering classical Abhyanga oil therapies, Shirodhara restoration, and eucalyptus steam chambers formulated with cold-pressed herbs.",
    highlights: [
      "Private consultation with resident Ayurvedic practitioner",
      "Two single suites and two double suites for couples",
      "Warm herbal infusions served in the post-treatment garden",
    ],
    image:
      "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "technogym-studio",
    icon: Dumbbell,
    category: "Movement & Conditioning",
    title: "24/7 Technogym Studio",
    hours: "Open 24 Hours",
    policy: "Keycard access for guests 16+ · Athletic footwear required",
    description:
      "Naturally lit garden-level pavilion outfitted with Artis cardio consoles, calibrated free weights, kettlebells, and a dedicated cork-floored mobility zone.",
    highlights: [
      "Ergonomic treadmills, rowers, and strength stations",
      "Manduka yoga mats, foam rollers, and resistance bands",
      "Chilled electrolyte water and fresh fruit replenished hourly",
    ],
    image:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "coworking-library",
    icon: BookOpen,
    category: "Work & Quiet Study",
    title: "High-Speed Fiber & Co-Working Library",
    hours: "Open 24 Hours",
    policy: "1 Gbps symmetric fiber · Private acoustic call booths included",
    description:
      "An oak-paneled reading room stocked with regional architecture monographs, dual-ISP enterprise Wi-Fi, brass desk lamps, and two sound-insulated phone booths.",
    highlights: [
      "1 Gbps symmetric Wi-Fi 6E across rooms and common wings",
      "Two enclosed booths for confidential video calls",
      "Complimentary single-estate coffee and printing via concierge",
    ],
    image:
      "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ev-charging",
    icon: Zap,
    category: "Sustainable Mobility",
    title: "EV Charging Bays",
    hours: "Open 24 Hours",
    policy: "4 covered bays · Complimentary overnight top-up for hotel guests",
    description:
      "Shaded heritage-wing parking outfitted with Type-2 AC wallboxes and a 60 kW DC fast charger so electric vehicles depart at full range.",
    highlights: [
      "Three 22 kW Type-2 AC chargers + one 60 kW CCS2 fast charger",
      "Valet cable management upon arrival",
      "Powered partly by the estate's rooftop solar array",
    ],
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "concierge-transfers",
    icon: ConciergeBell,
    category: "Guest Desk & Arrivals",
    title: "24-Hour Concierge & Airport Chauffeur",
    hours: "Open 24 Hours",
    policy: "Airport Sedan Pickup ₹1,200 one-way · Pre-book at checkout",
    description:
      "Round-the-clock local desk handling heritage trail itineraries, luggage forwarding, express laundry, and punctual electric or executive sedan airport transfers.",
    highlights: [
      "Flight-tracked arrivals with chilled towels and bottled water",
      "Same-day dry cleaning and bespoke tailoring requests",
      "Private curator introductions for art galleries and textile workshops",
    ],
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function FacilitiesPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                Estate Infrastructure &amp; Wellness
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
                Hotel Facilities &amp; Modern Amenities
              </h1>
              <p className="text-base text-[#6E6A63] leading-relaxed max-w-2xl">
                Every restoration decision balances 1928 architectural character
                with dependable contemporary standards—from heated aquatics and
                Ayurvedic recovery to enterprise fiber and EV charging.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Link
                href="/experiences"
                className="px-5 py-3 border border-[#1B3022] bg-[#FFFFFF] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
              >
                Explore Experiences
              </Link>
              <Link
                href="/book"
                className="px-5 py-3 bg-[#1B3022] text-[#FAF8F5] hover:bg-[#264230] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
              >
                Reserve Stay
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities Editorial Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-12">
        {FACILITIES.map((facility, idx) => {
          const Icon = facility.icon;
          const reverse = idx % 2 === 1;

          return (
            <article
              key={facility.id}
              id={facility.id}
              className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div
                className={`lg:col-span-5 aspect-[16/11] lg:aspect-auto bg-[#F2EDE4] overflow-hidden ${
                  reverse ? "lg:order-2" : ""
                }`}
              >
                <img
                  src={facility.image}
                  alt={facility.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div
                className={`lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between space-y-6 ${
                  reverse ? "lg:order-1" : ""
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-[#B08D57]">
                      <Icon className="w-4 h-4" />
                      <span>{facility.category}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FAF8F5] border border-[#E5DFD5] font-mono text-[11px] text-[#1C1B19] rounded-sm">
                      <Clock className="w-3 h-3 text-[#B08D57]" />
                      {facility.hours}
                    </span>
                  </div>

                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
                    {facility.title}
                  </h2>

                  <p className="text-sm sm:text-base text-[#6E6A63] leading-relaxed">
                    {facility.description}
                  </p>

                  <ul className="pt-2 space-y-2 text-sm text-[#1C1B19]">
                    {facility.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="mt-2 w-1.5 h-1.5 bg-[#B08D57] shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#E5DFD5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="font-mono text-xs text-[#6E6A63]">
                    {facility.policy}
                  </p>
                  <Link
                    href={facility.id === "prana-spa" ? "/experiences" : "/book"}
                    className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#1B3022] hover:text-[#B08D57] shrink-0 transition-colors"
                  >
                    <span>
                      {facility.id === "prana-spa"
                        ? "View Spa Rituals"
                        : "Book Stay With Access"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Chauffeur & Transfer Quick Callout */}
      <section className="border-t border-[#E5DFD5] bg-[#1B3022] text-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
              <Car className="w-4 h-4" />
              <span>Arrival &amp; Departure Logistics</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              Add Airport Sedan Pickup or a 60-Min Spa Session during checkout.
            </h2>
            <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
              Reserve your stay online and bundle Airport Sedan Transfers (₹1,200)
              or a Prana Ayurvedic Spa Session (₹2,500) directly into your folio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/experiences"
              className="px-5 py-3.5 border border-[#FAF8F5]/35 text-[#FAF8F5] hover:border-[#B08D57] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
            >
              Curated Experiences
            </Link>
            <Link
              href="/book"
              className="px-6 py-3.5 bg-[#B08D57] hover:bg-[#9D7B48] text-[#1C1B19] text-xs font-semibold tracking-[0.14em] uppercase rounded-sm transition-colors"
            >
              Reserve Your Room
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
