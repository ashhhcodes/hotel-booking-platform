import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import ContactClient from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact, Location & Policies",
  description:
    "Reach the 24-hour concierge at The Aurelia Grand, review check-in/out and cancellation policies, browse FAQs, or send a direct inquiry.",
};

function ContactSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-6 h-96 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
      <div className="lg:col-span-6 h-96 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Concierge &amp; House Directory
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
              Contact, Location &amp; Policies
            </h1>
            <p className="text-base text-[#6E6A63] leading-relaxed">
              Reach our reception desk around the clock for room preferences,
              airport pickups, Courtyard dining notes, or house guidelines.
            </p>
          </div>
        </div>
      </section>

      {/* Address, Desk & Policy Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm space-y-2">
            <MapPin className="w-4 h-4 text-[#B08D57]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
              Property Address
            </p>
            <p className="text-sm font-medium text-[#1C1B19]">
              14 Colonnade Avenue, Heritage Quarter
            </p>
            <p className="text-xs text-[#6E6A63]">
              25 mins from International Terminal
            </p>
          </div>

          <div className="p-5 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm space-y-2">
            <Phone className="w-4 h-4 text-[#B08D57]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
              24-Hour Concierge
            </p>
            <p className="font-mono text-sm font-medium text-[#1C1B19]">
              +91 22 4890 1928
            </p>
            <p className="text-xs text-[#6E6A63] inline-flex items-center gap-1.5">
              <Mail className="w-3 h-3 text-[#B08D57]" />
              concierge@aureliagrand.example.com
            </p>
          </div>

          <div className="p-5 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm space-y-2">
            <Clock className="w-4 h-4 text-[#B08D57]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
              Check-In &amp; Check-Out
            </p>
            <p className="font-mono text-sm font-medium text-[#1C1B19]">
              In 2:00 PM &middot; Out 11:00 AM
            </p>
            <p className="text-xs text-[#6E6A63]">
              Valid government photo ID required at arrival
            </p>
          </div>

          <div className="p-5 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm space-y-2">
            <ShieldCheck className="w-4 h-4 text-[#B08D57]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
              Cancellation Policy
            </p>
            <p className="text-sm font-medium text-[#1C1B19]">
              Instant Online Release
            </p>
            <p className="text-xs text-[#6E6A63]">
              Cancel confirmed stays anytime via My Bookings
            </p>
          </div>
        </div>
      </section>

      {/* Contact Form & FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 pb-20">
        <Suspense fallback={<ContactSkeleton />}>
          <ContactClient />
        </Suspense>
      </section>
    </div>
  );
}
