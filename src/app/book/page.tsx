import { Suspense } from "react";
import type { Metadata } from "next";
import BookingCheckoutClient from "@/components/BookingCheckoutClient";

export const metadata: Metadata = {
  title: "Reserve Your Room",
  description:
    "Complete your reservation at The Aurelia Grand with live room assignment, dining plans, add-ons, and direct-booking promo codes.",
};

function CheckoutSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-8 space-y-6">
        <div className="h-64 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
        <div className="h-64 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
      </div>
      <div className="lg:col-span-4 h-80 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
    </div>
  );
}

export default function BookPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Direct Reservation Engine
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1C1B19]">
              Confirm Your Stay
            </h1>
            <p className="text-sm sm:text-base text-[#6E6A63] leading-relaxed">
              Select your dates, preferred room category, Courtyard dining plan,
              and stay enhancements. Your physical room number is assigned
              immediately upon confirmation.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <Suspense fallback={<CheckoutSkeleton />}>
          <BookingCheckoutClient />
        </Suspense>
      </section>
    </div>
  );
}
