"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Printer,
  Search,
  XCircle,
} from "lucide-react";
import type { BookingStatus, MealPlan } from "@/lib/supabase";
import {
  MEAL_PLAN_OPTIONS,
  SPECIAL_REQUEST_PREFIX,
  calculateNights,
} from "@/lib/pricing";

interface BookingJoinedRoom {
  room_number: string;
  category: string;
  floor: number;
  bed_type: string;
  size_sqft: number;
  image_url: string;
}

interface BookingWithRoom {
  id: string;
  booking_ref: string;
  room_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  guests_count: number;
  meal_plan: MealPlan;
  addons: string[];
  promo_code: string | null;
  total_amount: number;
  status: BookingStatus;
  created_at: string;
  rooms: BookingJoinedRoom | null;
}

const STATUS_BADGE: Record<
  BookingStatus,
  { label: string; classes: string }
> = {
  confirmed: {
    label: "Confirmed",
    classes: "border-[#1B3022]/30 bg-[#F2EDE4] text-[#1B3022]",
  },
  checked_in: {
    label: "Checked In",
    classes: "border-[#B08D57] bg-[#1B3022] text-[#FAF8F5]",
  },
  checked_out: {
    label: "Checked Out",
    classes: "border-[#E5DFD5] bg-[#FAF8F5] text-[#6E6A63]",
  },
  cancelled: {
    label: "Cancelled",
    classes: "border-[#9B2C2C]/35 bg-[#FDF2F2] text-[#9B2C2C]",
  },
};

export default function BookingLookupClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialRef = searchParams.get("ref") ?? "";
  const initialEmail = searchParams.get("email") ?? "";
  const isNewlyCreated = searchParams.get("new") === "1";

  const [refInput, setRefInput] = useState<string>(initialRef);
  const [emailInput, setEmailInput] = useState<string>(initialEmail);
  const [booking, setBooking] = useState<BookingWithRoom | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [confirmingCancel, setConfirmingCancel] = useState<boolean>(false);
  const [cancelling, setCancelling] = useState<boolean>(false);
  const [cancelMessage, setCancelMessage] = useState<string | null>(null);

  const fetchBooking = async (ref: string, email: string) => {
    if (!ref.trim() || !email.trim()) {
      setErrorMsg("Please enter both your booking reference and email address.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setCancelMessage(null);
    setConfirmingCancel(false);

    try {
      const res = await fetch(
        `/api/bookings?ref=${encodeURIComponent(
          ref.trim()
        )}&email=${encodeURIComponent(email.trim().toLowerCase())}`
      );
      const json = await res.json();
      if (!res.ok) {
        setBooking(null);
        setErrorMsg(json.error || "Reservation not found.");
      } else {
        setBooking(json.booking as BookingWithRoom);
      }
    } catch {
      setErrorMsg("Unable to look up reservation right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRef && initialEmail) {
      fetchBooking(initialRef, initialEmail);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRef, initialEmail]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleanedRef = refInput.trim().toUpperCase();
    const cleanedEmail = emailInput.trim().toLowerCase();
    setRefInput(cleanedRef);
    setEmailInput(cleanedEmail);
    router.replace(
      `/bookings?ref=${encodeURIComponent(
        cleanedRef
      )}&email=${encodeURIComponent(cleanedEmail)}`,
      { scroll: false }
    );
    fetchBooking(cleanedRef, cleanedEmail);
  };

  const handleUseDemoSample = () => {
    const sampleRef = "AUR-1001";
    const sampleEmail = "rohan.demo@example.com";
    setRefInput(sampleRef);
    setEmailInput(sampleEmail);
    router.replace(
      `/bookings?ref=${encodeURIComponent(
        sampleRef
      )}&email=${encodeURIComponent(sampleEmail)}`,
      { scroll: false }
    );
    fetchBooking(sampleRef, sampleEmail);
  };

  const handleCancelBooking = async () => {
    if (!booking) return;
    setCancelling(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          booking_ref: booking.booking_ref,
          guest_email: booking.guest_email,
          action: "cancel",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not cancel reservation.");
      } else {
        setBooking(json.booking as BookingWithRoom);
        setConfirmingCancel(false);
        setCancelMessage(
          `Reservation ${booking.booking_ref} has been cancelled and Room ${
            booking.rooms?.room_number ?? ""
          } has been returned to live inventory.`
        );
      }
    } catch {
      setErrorMsg("Network error while cancelling reservation.");
    } finally {
      setCancelling(false);
    }
  };

  const mealLabel = booking
    ? MEAL_PLAN_OPTIONS.find((m) => m.id === booking.meal_plan)?.label ??
      booking.meal_plan
    : "";

  const paidAddons = booking && Array.isArray(booking.addons)
    ? booking.addons.filter((item) => !item.startsWith(SPECIAL_REQUEST_PREFIX))
    : [];

  const specialRequestNote =
    booking && Array.isArray(booking.addons)
      ? booking.addons
          .find((item) => item.startsWith(SPECIAL_REQUEST_PREFIX))
          ?.slice(SPECIAL_REQUEST_PREFIX.length) ?? null
      : null;

  const nights = booking
    ? calculateNights(booking.check_in, booking.check_out)
    : 0;

  return (
    <div className="space-y-10">
      {/* Lookup Form (Hidden when printing) */}
      <section className="no-print bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-8 rounded-sm space-y-5">
        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4">
            <label
              htmlFor="lookup-ref"
              className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
            >
              Booking Reference *
            </label>
            <input
              id="lookup-ref"
              type="text"
              required
              value={refInput}
              onChange={(e) => setRefInput(e.target.value.toUpperCase())}
              placeholder="AUR-1001"
              className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm uppercase text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
            />
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="lookup-email"
              className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
            >
              Guest Email Address *
            </label>
            <input
              id="lookup-email"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="rohan.demo@example.com"
              className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-5 bg-[#1B3022] hover:bg-[#264230] disabled:opacity-60 text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>{loading ? "Searching..." : "Retrieve Voucher"}</span>
            </button>
          </div>
        </form>

        <div className="pt-3 border-t border-[#E5DFD5] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E6A63]">
          <span>
            Portfolio Preview Tip: Look up seeded reservation{" "}
            <strong className="font-mono text-[#1C1B19]">AUR-1001</strong> with{" "}
            <strong className="font-mono text-[#1C1B19]">
              rohan.demo@example.com
            </strong>
            .
          </span>
          <button
            type="button"
            onClick={handleUseDemoSample}
            className="px-3 py-1 border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#B08D57] font-mono text-[11px] uppercase tracking-[0.1em] text-[#1B3022] rounded-sm cursor-pointer"
          >
            Load Sample AUR-1001
          </button>
        </div>
      </section>

      {/* Newly Created Confirmation Banner */}
      {isNewlyCreated && booking && (
        <div className="no-print p-5 bg-[#F2EDE4] border border-[#1B3022]/30 rounded-sm flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#1B3022] shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-medium text-[#1B3022]">
              Reservation Confirmed — Physical Room{" "}
              {booking.rooms?.room_number} Assigned
            </p>
            <p className="text-xs text-[#6E6A63]">
              Keep reference{" "}
              <span className="font-mono font-semibold text-[#1C1B19]">
                {booking.booking_ref}
              </span>{" "}
              for arrival or print your voucher below.
            </p>
          </div>
        </div>
      )}

      {cancelMessage && (
        <div className="no-print p-4 bg-[#FDF2F2] border border-[#9B2C2C]/30 rounded-sm flex items-start gap-2.5 text-xs font-mono text-[#9B2C2C]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{cancelMessage}</span>
        </div>
      )}

      {errorMsg && (
        <div className="no-print p-5 bg-[#FDF2F2] border border-[#9B2C2C]/35 rounded-sm flex items-start gap-3 text-sm text-[#9B2C2C]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Lookup Error</p>
            <p className="text-xs font-mono mt-1">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Printable Digital Voucher */}
      {booking && (
        <article className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden">
          {/* Voucher Masthead */}
          <div className="p-6 sm:p-8 bg-[#1B3022] text-[#FAF8F5] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#B08D57]">
                Official Guest Folio &amp; Room Voucher
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide">
                The Aurelia Grand
              </h2>
              <p className="text-xs font-mono text-[#FAF8F5]/75">
                14 Colonnade Avenue, Heritage Quarter &middot; Est. 1928
              </p>
            </div>

            <div className="sm:text-right space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-[#B08D57]/60 bg-[#FAF8F5]/10 rounded-sm font-mono text-sm tracking-[0.14em]">
                <KeyRound className="w-4 h-4 text-[#B08D57]" />
                <span>
                  Room {booking.rooms?.room_number ?? "Assigned"} &bull; Floor{" "}
                  {booking.rooms?.floor ?? "-"}
                </span>
              </div>
              <div>
                <span
                  className={`inline-block px-2.5 py-0.5 border text-[10px] font-mono uppercase tracking-[0.14em] rounded-sm ${
                    STATUS_BADGE[booking.status].classes
                  }`}
                >
                  {STATUS_BADGE[booking.status].label}
                </span>
              </div>
            </div>
          </div>

          {/* Core Reservation Details */}
          <div className="p-6 sm:p-8 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-[#E5DFD5]">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  Booking Reference
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#1B3022]">
                  {booking.booking_ref}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  Room Category
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-[#1C1B19]">
                  {booking.rooms?.category ?? "Residence"}
                </p>
                <p className="text-xs text-[#6E6A63]">
                  {booking.rooms?.bed_type} &middot; {booking.rooms?.size_sqft} sq. ft.
                </p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  Check-In (14:00)
                </p>
                <p className="mt-1 font-mono text-base font-medium text-[#1C1B19]">
                  {booking.check_in}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  Check-Out (11:00)
                </p>
                <p className="mt-1 font-mono text-base font-medium text-[#1C1B19]">
                  {booking.check_out}
                </p>
                <p className="text-xs font-mono text-[#6E6A63]">
                  {nights} {nights === 1 ? "Night" : "Nights"}
                </p>
              </div>
            </div>

            {/* Guest Info & Stay Selections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#B08D57]">
                  Registered Guest
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4 border-b border-[#E5DFD5]/60 pb-1.5">
                    <dt className="text-[#6E6A63]">Guest Name</dt>
                    <dd className="font-medium text-[#1C1B19]">
                      {booking.guest_name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#E5DFD5]/60 pb-1.5">
                    <dt className="text-[#6E6A63]">Email</dt>
                    <dd className="font-mono text-xs text-[#1C1B19]">
                      {booking.guest_email}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#E5DFD5]/60 pb-1.5">
                    <dt className="text-[#6E6A63]">Phone</dt>
                    <dd className="font-mono text-xs text-[#1C1B19]">
                      {booking.guest_phone}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#6E6A63]">Occupancy</dt>
                    <dd className="font-mono text-xs text-[#1C1B19]">
                      {booking.guests_count}{" "}
                      {booking.guests_count === 1 ? "Guest" : "Guests"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-3">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#B08D57]">
                  Plan, Enhancements &amp; Folio Total
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4 border-b border-[#E5DFD5]/60 pb-1.5">
                    <dt className="text-[#6E6A63]">Dining Plan</dt>
                    <dd className="font-medium text-[#1C1B19]">{mealLabel}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#E5DFD5]/60 pb-1.5">
                    <dt className="text-[#6E6A63]">Add-ons</dt>
                    <dd className="text-right text-[#1C1B19]">
                      {paidAddons.length > 0 ? paidAddons.join(", ") : "None"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#E5DFD5]/60 pb-1.5">
                    <dt className="text-[#6E6A63]">Promo Code</dt>
                    <dd className="font-mono text-xs text-[#1C1B19]">
                      {booking.promo_code ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between items-baseline gap-4 pt-1">
                    <dt className="font-mono text-xs uppercase tracking-[0.14em] text-[#1C1B19]">
                      Confirmed Total
                    </dt>
                    <dd className="font-mono text-2xl font-semibold text-[#1B3022]">
                      ₹{booking.total_amount.toLocaleString("en-IN")}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {specialRequestNote && (
              <div className="p-4 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-xs">
                <span className="font-mono uppercase tracking-[0.14em] text-[#6E6A63]">
                  Guest Note:{" "}
                </span>
                <span className="text-[#1C1B19]">{specialRequestNote}</span>
              </div>
            )}

            {/* Action Bar (Hidden when printing) */}
            <div className="no-print pt-6 border-t border-[#E5DFD5] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#B08D57]" />
                  <span>Print / Save Voucher</span>
                </button>

                <Link
                  href="/rooms"
                  className="px-5 py-2.5 border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#B08D57] text-xs font-medium tracking-[0.14em] uppercase text-[#1C1B19] rounded-sm transition-colors"
                >
                  Book Another Room
                </Link>
              </div>

              {booking.status === "confirmed" && (
                <div>
                  {confirmingCancel ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-[#9B2C2C]">
                        Release Room {booking.rooms?.room_number}?
                      </span>
                      <button
                        type="button"
                        disabled={cancelling}
                        onClick={handleCancelBooking}
                        className="px-4 py-2 bg-[#9B2C2C] text-[#FFFFFF] text-xs font-mono uppercase tracking-[0.12em] rounded-sm cursor-pointer disabled:opacity-60"
                      >
                        {cancelling ? "Cancelling..." : "Yes, Cancel Stay"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingCancel(false)}
                        className="px-3 py-2 border border-[#E5DFD5] text-xs font-mono text-[#6E6A63] rounded-sm cursor-pointer"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingCancel(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#9B2C2C]/35 text-[#9B2C2C] hover:bg-[#FDF2F2] text-xs font-mono uppercase tracking-[0.12em] rounded-sm transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel Reservation</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
