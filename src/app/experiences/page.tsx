import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Compass, Sparkles, UtensilsCrossed } from "lucide-react";

export const metadata: Metadata = {
  title: "Curated Experiences & Wellness",
  description:
    "Explore the Dawn Heritage Walk, Private Candlelit Courtyard Dining, Prana Ayurvedic Couple Ritual, and Weekend Culinary Workshop at The Aurelia Grand.",
};

const EXPERIENCES = [
  {
    id: "heritage-walk",
    icon: Compass,
    category: "Architecture & History",
    title: "Dawn Heritage Walk & Architectural Tour",
    duration: "90 Minutes",
    timing: "Daily · 07:00 AM",
    tariff: "Complimentary for Resident Guests",
    description:
      "Guided by our resident archivist across the 1928 colonnades, lime-plaster workshops, and surrounding Heritage Quarter lanes before the morning heat settles.",
    inclusions: [
      "Private blueprint & restoration archive viewing",
      "Walk through four neighboring 1920s merchant courtyard houses",
      "Concludes with brass-davara South Indian filter kaapi on the veranda",
    ],
    ctaLabel: "Reserve Walk Slot",
    ctaHref:
      "/contact?subject=Dawn%20Heritage%20Walk%20%26%20Architectural%20Tour",
    image:
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "candlelit-dining",
    icon: UtensilsCrossed,
    category: "Private Gastronomy",
    title: "Private Candlelit Courtyard Dining",
    duration: "2.5 Hours",
    timing: "Nightly · 07:30 PM & 09:00 PM",
    tariff: "₹4,800 per couple",
    description:
      "A secluded linen-draped table beneath the frangipani canopy lit solely by beeswax tapers, featuring a four-course seasonal tasting menu curated with the kitchen.",
    inclusions: [
      "Dedicated steward service in a private garden alcove",
      "Four-course vegetarian or coastal tasting menu",
      "Two zero-proof botanical Kokum & Smoked Salt Spritzes",
    ],
    ctaLabel: "Inquire for Private Table",
    ctaHref:
      "/contact?subject=Private%20Candlelit%20Courtyard%20Dining%20(%E2%82%B94%2C800)",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "couple-spa-ritual",
    icon: Sparkles,
    category: "Prana Ayurvedic Spa",
    title: "Prana Ayurvedic Couple Ritual",
    duration: "120 Minutes",
    timing: "Daily · 10:00 AM – 07:00 PM",
    tariff: "₹6,200 per couple",
    description:
      "Held inside our double limestone treatment suite, pairing synchronized Abhyanga warm herbal oil bodywork with rose-infused steam and Shirodhara relaxation.",
    inclusions: [
      "Dosha consultation with our resident Ayurvedic therapist",
      "75-minute warm sesame & vetiver Abhyanga massage for two",
      "Herbal steam bath & Kashmiri Kahwa samovar in the spa garden",
    ],
    ctaLabel: "Schedule Spa Ritual",
    ctaHref:
      "/contact?subject=Prana%20Ayurvedic%20Couple%20Ritual%20(%E2%82%B96%2C200)",
    image:
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "culinary-workshop",
    icon: UtensilsCrossed,
    category: "Kitchen & Pantry",
    title: "Weekend Spice & Clay-Oven Culinary Workshop",
    duration: "2.5 Hours",
    timing: "Saturdays & Sundays · 11:00 AM",
    tariff: "₹2,400 per guest",
    description:
      "Step behind the courtyard pass with our Executive Chef to hand-grind heirloom spice blends, shape fermented rice appams, and roast plates in the charcoal tandoor.",
    inclusions: [
      "Hands-on spice tempering & clay-oven technique session",
      "Printed linen recipe folio & small-batch spice tin to take home",
      "Seated Courtyard tasting lunch featuring the dishes prepared",
    ],
    ctaLabel: "Reserve Workshop Seat",
    ctaHref:
      "/contact?subject=Weekend%20Spice%20%26%20Clay-Oven%20Culinary%20Workshop",
    image:
      "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function ExperiencesPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                Curated Estate Program
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
                Experiences &amp; Wellness
              </h1>
              <p className="text-base text-[#6E6A63] leading-relaxed max-w-2xl">
                Small-group walks, private candlelit suppers, and Ayurvedic
                restoration designed around the pace of the property.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
              >
                <span>Pair With a Room Stay</span>
                <ArrowRight className="w-4 h-4 text-[#B08D57]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Experiences Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {EXPERIENCES.map((exp) => {
            const Icon = exp.icon;
            return (
              <article
                key={exp.id}
                className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#F2EDE4] overflow-hidden">
                    <img
                      src={exp.image}
                      alt={exp.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 bg-[#FAF8F5]/95 border border-[#E5DFD5] font-mono text-[10px] tracking-[0.16em] uppercase text-[#1C1B19] rounded-sm">
                      {exp.category}
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#6E6A63]">
                      <span className="inline-flex items-center gap-1.5 text-[#1B3022]">
                        <Clock className="w-3.5 h-3.5 text-[#B08D57]" />
                        {exp.duration} &middot; {exp.timing}
                      </span>
                      <span className="text-[#B08D57] font-medium">
                        {exp.tariff}
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <Icon className="w-5 h-5 text-[#B08D57] shrink-0 mt-1.5" />
                      <h2 className="font-serif text-3xl font-medium text-[#1C1B19] leading-snug">
                        {exp.title}
                      </h2>
                    </div>

                    <p className="text-sm text-[#6E6A63] leading-relaxed">
                      {exp.description}
                    </p>

                    <div className="pt-4 border-t border-[#E5DFD5] space-y-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
                        Included in Experience
                      </p>
                      <ul className="space-y-1.5 text-sm text-[#1C1B19]">
                        {exp.inclusions.map((inc) => (
                          <li key={inc} className="flex items-start gap-2.5">
                            <span className="mt-2 w-1.5 h-1.5 bg-[#B08D57] shrink-0" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="px-6 sm:px-8 py-4 bg-[#FAF8F5] border-t border-[#E5DFD5] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={exp.ctaHref}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
                  >
                    <span>{exp.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B08D57]" />
                  </Link>
                  <Link
                    href="/book"
                    className="text-xs font-mono uppercase tracking-[0.12em] text-[#6E6A63] hover:text-[#1B3022]"
                  >
                    Book Room Stay &rarr;
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
