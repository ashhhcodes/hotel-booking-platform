import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import OfferCopyButton from "@/components/OfferCopyButton";

export const metadata: Metadata = {
  title: "Seasonal Packages & Promo Codes",
  description:
    "Explore direct-booking offers at The Aurelia Grand including DIRECT15, WEEKEND20, and DINEFREE.",
};

const OFFERS = [
  {
    code: "DIRECT15",
    title: "Direct Booking Privilege",
    benefit: "15% Off Nightly Room Tariff",
    eligibility: "Valid across all 40 rooms & all 4 categories",
    summary:
      "Reserve directly on our platform instead of third-party aggregators and receive an automatic 15% reduction on your base nightly room rate.",
    terms: [
      "Applies to Standard Heritage, Deluxe Garden, Executive Balcony, and Royal Suite",
      "Valid for stays of 1 night or longer",
      "Combinable with any Courtyard Dining plan at checkout",
    ],
  },
  {
    code: "WEEKEND20",
    title: "Extended Heritage Escape",
    benefit: "20% Off Nightly Room Tariff",
    eligibility: "Minimum stay of 2 consecutive nights",
    summary:
      "Unwind across a unhurried two-night or longer residence stay with 20% off your room tariff, complimentary Dawn Heritage Walk, and late checkout upon availability.",
    terms: [
      "Requires check-out at least 2 nights after check-in",
      "Discount calculated on base room tariff across all nights",
      "Validated automatically at Step 2 of /book checkout",
    ],
  },
  {
    code: "DINEFREE",
    title: "Courtyard Culinary Credit",
    benefit: "Flat ₹1,500 Off Total Folio",
    eligibility: "Minimum booking subtotal of ₹4,000",
    summary:
      "Enjoy a flat ₹1,500 deduction toward your reservation total—ideal for pairing a Standard Heritage or Deluxe Garden stay with Half Board dining or spa add-ons.",
    terms: [
      "Applies when room, meal plan, and add-on subtotal is ₹4,000 or more",
      "Valid across all room tiers and dining plans",
      "One promo code redeemable per booking reference",
    ],
  },
];

export default function OffersPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Direct Privileges
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
              Seasonal Packages &amp; Promo Codes
            </h1>
            <p className="text-base text-[#6E6A63] leading-relaxed">
              Every code below is validated live on both our checkout calculator
              and server-side booking engine. Copy any code or apply it in one
              click.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {OFFERS.map((offer) => (
            <article
              key={offer.code}
              className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm flex flex-col justify-between"
            >
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E5DFD5]">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1B3022] text-[#FAF8F5] font-mono text-xs tracking-[0.14em] uppercase rounded-sm">
                    <Tag className="w-3.5 h-3.5 text-[#B08D57]" />
                    {offer.code}
                  </span>
                  <span className="font-mono text-[11px] text-[#B08D57] uppercase tracking-[0.1em]">
                    Active Offer
                  </span>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#1B3022]">
                    {offer.benefit}
                  </p>
                  <h2 className="font-serif text-3xl font-medium text-[#1C1B19]">
                    {offer.title}
                  </h2>
                  <p className="text-xs font-mono text-[#6E6A63]">
                    {offer.eligibility}
                  </p>
                </div>

                <p className="text-sm text-[#6E6A63] leading-relaxed">
                  {offer.summary}
                </p>

                <ul className="pt-3 border-t border-[#E5DFD5] space-y-2 text-xs text-[#1C1B19]">
                  {offer.terms.map((term) => (
                    <li key={term} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 bg-[#B08D57] shrink-0" />
                      <span>{term}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 bg-[#FAF8F5] border-t border-[#E5DFD5] flex flex-wrap items-center justify-between gap-3">
                <OfferCopyButton code={offer.code} />
                <Link
                  href={`/book?promo=${offer.code}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
                >
                  <span>Book with Offer</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B08D57]" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
