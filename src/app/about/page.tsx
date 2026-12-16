import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Droplets, Leaf, Sun } from "lucide-react";

export const metadata: Metadata = {
  title: "Heritage, Sustainability & Team",
  description:
    "Discover the 1928 restoration of The Aurelia Grand, measurable sustainability benchmarks, and our culinary and hospitality leadership.",
};

const SUSTAINABILITY_METRICS = [
  {
    icon: Leaf,
    figure: "100%",
    title: "Zero Single-Use Plastics",
    detail:
      "Glass-bottled mineral water across all 40 rooms, refillable stoneware bath apothecary dispensers, and compostable banquet packaging.",
  },
  {
    icon: Sun,
    figure: "68%",
    title: "Solar Thermal Heating",
    detail:
      "Rooftop evacuated-tube solar arrays supply hot water across all four guest floors, laundry boilers, and infinity pool heat exchangers.",
  },
  {
    icon: Droplets,
    figure: "45,000L",
    title: "Rainwater Harvesting",
    detail:
      "Subterranean masonry cisterns capture monsoon runoff beneath the Banyan Lawn for courtyard garden irrigation and cooling towers.",
  },
];

const LEADERSHIP = [
  {
    role: "Executive Chef · The Courtyard Restaurant",
    name: "Chef Raghavendra Iyer",
    bio: "Trained in heritage regional kitchens across Kerala and Old Delhi before leading farm-to-table hearth cooking. Oversees our 24-hour charcoal Dal Aurelia, heirloom grain breakfast program, and zero-waste kitchen pantry.",
    image:
      "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=900&q=80",
  },
  {
    role: "General Manager · Estate Operations",
    name: "Nandini Deshpande",
    bio: "Twenty years directing independent architectural hotels across South Asia. Led the 2022 lime-plaster and Burma teak restoration of The Aurelia Grand and oversees our 40-room concierge, Prana Spa, and banquet salons.",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Established 1928 · Restored 2022
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
              Heritage, Sustainability &amp; Craft
            </h1>
            <p className="text-base text-[#6E6A63] leading-relaxed">
              Built as a timber and spice merchant&apos;s courtyard manor in
              1928, The Aurelia Grand operates today as an independent 40-room
              house rooted in craft preservation and measurable stewardship.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Narrative */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 border-b border-[#E5DFD5]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 aspect-[4/3] border border-[#E5DFD5] bg-[#F2EDE4] p-2 rounded-sm">
            <img
              src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
              alt="Restored 1928 masonry wing at The Aurelia Grand"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
              Architectural Restoration
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
              Breathing lime walls, salvaged Burma teak, and quiet proportion.
            </h2>
            <p className="text-sm sm:text-base text-[#6E6A63] leading-relaxed">
              Rather than sealing century-old brickwork behind synthetic
              drywall, our restoration team stripped modern paint layers down to
              original lime mortar and slaked-shell plaster. High ventilators,
              deep stone verandas, and courtyard shade reduce daytime cooling
              loads naturally before silent climate systems ever engage.
            </p>
            <p className="text-sm sm:text-base text-[#6E6A63] leading-relaxed">
              Every floor carries its own scale—from intimate ground-floor
              Heritage quarters opening onto colonnade walkways to fourth-floor
              Royal Suites framing the city canopy.
            </p>
            <div className="pt-2">
              <Link
                href="/rooms"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#1B3022] hover:text-[#B08D57] transition-colors"
              >
                <span>Explore the 40 Residences</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Concrete Sustainability Benchmarks */}
      <section className="border-b border-[#E5DFD5] bg-[#1B3022] text-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Environmental Ledger
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              Measurable Stewardship Across All Four Floors
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUSTAINABILITY_METRICS.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.title}
                  className="p-7 border border-[#FAF8F5]/15 bg-[#FAF8F5]/5 rounded-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-[#B08D57]" />
                    <span className="font-mono text-3xl font-semibold text-[#FAF8F5]">
                      {metric.figure}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-[#FAF8F5]">
                    {metric.title}
                  </h3>
                  <p className="text-sm text-[#FAF8F5]/75 leading-relaxed">
                    {metric.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leadership & Culinary Direction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
        <div className="space-y-2">
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
            Stewards of the House
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            Culinary &amp; Hospitality Leadership
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {LEADERSHIP.map((leader) => (
            <article
              key={leader.name}
              className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-5 aspect-[4/5] sm:aspect-auto bg-[#F2EDE4] overflow-hidden">
                <img
                  src={leader.image}
                  alt={leader.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-center space-y-3">
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#B08D57]">
                  {leader.role}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                  {leader.name}
                </h3>
                <p className="text-sm text-[#6E6A63] leading-relaxed">
                  {leader.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
