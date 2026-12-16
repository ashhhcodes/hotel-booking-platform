import type { Metadata } from "next";
import { Building2, Maximize2, Users } from "lucide-react";
import EventInquiryForm from "@/components/EventInquiryForm";

export const metadata: Metadata = {
  title: "Banquets, Weddings & Corporate Retreats",
  description:
    "Host weddings, galas, and executive retreats across The Durbar Ballroom (250 pax), The Banyan Lawn (400 pax), and The Boardroom (30 pax).",
};

const EVENT_VENUES = [
  {
    name: "The Durbar Ballroom",
    tagline: "Pillared Heritage Hall",
    area: "3,400 sq. ft.",
    maxPax: 250,
    theater: 250,
    banquet: 180,
    reception: 250,
    description:
      "Double-height lime-plastered reception hall anchored by fluted heritage columns, crystal brass chandeliers, and direct veranda spillover.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "The Banyan Lawn",
    tagline: "Open-Air Courtyard Garden",
    area: "6,500 sq. ft.",
    maxPax: 400,
    theater: 400,
    banquet: 300,
    reception: 400,
    description:
      "Manicured limestone-terraced garden shaded by a 90-year-old banyan tree, suited for evening wedding mandaps, sangeets, and orchestral dinners.",
    image:
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "The Boardroom",
    tagline: "Executive AV-Equipped Salon",
    area: "680 sq. ft.",
    maxPax: 30,
    theater: 30,
    banquet: 20,
    reception: 30,
    description:
      "Acoustic-paneled heritage parlor featuring a bespoke 18-seat Burma teak conference table, dual 4K laser projection, and dedicated espresso pantry.",
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function EventsPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Private Gatherings &amp; Buyouts
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
              Banquets, Weddings &amp; Corporate Retreats
            </h1>
            <p className="text-base text-[#6E6A63] leading-relaxed">
              Three distinct venues seamlessly paired with Courtyard Restaurant
              catering and 40-room full-estate buyouts.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Venue Showcase Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {EVENT_VENUES.map((venue) => (
            <article
              key={venue.name}
              className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-[#F2EDE4] overflow-hidden">
                  <img
                    src={venue.image}
                    alt={venue.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#B08D57]">
                    {venue.tagline}
                  </p>
                  <h2 className="font-serif text-3xl font-medium text-[#1C1B19]">
                    {venue.name}
                  </h2>
                  <p className="text-sm text-[#6E6A63] leading-relaxed">
                    {venue.description}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E5DFD5] flex items-center justify-between text-xs font-mono text-[#1C1B19]">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#B08D57]" />
                  Up to {venue.maxPax} pax
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-[#B08D57]" />
                  {venue.area}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Architectural Capacity Comparison Table */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
                Floor Specifications
              </p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-[#1C1B19]">
                Venue Capacity &amp; Dimensions
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#6E6A63]">
              <Building2 className="w-3.5 h-3.5 text-[#B08D57]" />
              40-Room Full Estate Buyouts Available
            </span>
          </div>

          <div className="overflow-x-auto bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EDE4] border-b border-[#E5DFD5] text-[11px] font-mono uppercase tracking-[0.14em] text-[#6E6A63]">
                  <th className="py-3.5 px-5 font-medium">Venue</th>
                  <th className="py-3.5 px-5 font-medium">Setting</th>
                  <th className="py-3.5 px-5 font-medium">Area (sq. ft.)</th>
                  <th className="py-3.5 px-5 font-medium">Theater</th>
                  <th className="py-3.5 px-5 font-medium">Seated Banquet</th>
                  <th className="py-3.5 px-5 font-medium">Reception</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD5] text-sm">
                {EVENT_VENUES.map((venue) => (
                  <tr key={venue.name} className="hover:bg-[#FAF8F5]">
                    <td className="py-4 px-5 font-serif text-lg font-medium text-[#1C1B19]">
                      {venue.name}
                    </td>
                    <td className="py-4 px-5 text-[#6E6A63]">{venue.tagline}</td>
                    <td className="py-4 px-5 font-mono text-[#1C1B19]">
                      {venue.area}
                    </td>
                    <td className="py-4 px-5 font-mono text-[#1C1B19]">
                      {venue.theater} pax
                    </td>
                    <td className="py-4 px-5 font-mono text-[#1C1B19]">
                      {venue.banquet} pax
                    </td>
                    <td className="py-4 px-5 font-mono font-medium text-[#1B3022]">
                      {venue.reception} pax
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Event Inquiry Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-4">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B08D57]">
              Banquets Desk
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
              Plan a celebration or executive summit with zero external
              compromise.
            </h2>
            <p className="text-sm text-[#6E6A63] leading-relaxed">
              Our events team coordinates bespoke seasonal thali banquets,
              string quartets on the Banyan Lawn, dual-ISP corporate AV, and
              preferential group tariffs across all 40 guest rooms.
            </p>
            <div className="p-5 bg-[#F2EDE4] border border-[#E5DFD5] rounded-sm space-y-2 text-xs font-mono text-[#1C1B19]">
              <p className="text-[#B08D57] uppercase tracking-[0.14em]">
                Direct Banquets Desk
              </p>
              <p>events@aureliagrand.example.com</p>
              <p>+91 22 4890 1928 (Ext. 302)</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EventInquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
}
