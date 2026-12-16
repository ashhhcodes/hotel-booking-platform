import { Suspense } from "react";
import type { Metadata } from "next";
import BookingLookupClient from "@/components/BookingLookupClient";

export const metadata: Metadata = {
  title: "My Bookings & Digital Voucher",
  description:
    "Retrieve your room reservation, view your assigned room number, print your digital folio voucher, or cancel an upcoming stay.",
};

function LookupSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-36 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
      <div className="h-72 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
    </div>
  );
}

export default function BookingsPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Header (Hidden when printing voucher) */}
      <section className="no-print border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="space-y-3">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Guest Portal &amp; Folio
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1C1B19]">
              My Bookings &amp; Digital Voucher
            </h1>
            <p className="text-sm sm:text-base text-[#6E6A63] max-w-2xl leading-relaxed">
              Enter your booking reference and registered email address to view
              your assigned room number, print an arrival voucher, or cancel a
              confirmed stay.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <Suspense fallback={<LookupSkeleton />}>
          <BookingLookupClient />
        </Suspense>
      </section>
    </div>
  );
}
