"use client";

import { useState, useEffect, useMemo, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Tag,
  Users,
} from "lucide-react";
import type { MealPlan, RoomAvailability } from "@/lib/supabase";
import {
  ADDON_OPTIONS,
  MEAL_PLAN_OPTIONS,
  calculateBookingTotal,
  calculateNights,
} from "@/lib/pricing";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VALID_SLUGS = new Set([
  "standard-heritage",
  "deluxe-garden",
  "executive-balcony",
  "royal-suite",
]);

const FALLBACK_TIERS: RoomAvailability[] = [
  {
    slug: "standard-heritage",
    category: "Standard Heritage",
    price_per_night: 4500,
    max_guests: 2,
    size_sqft: 280,
    bed_type: "Queen Heritage Bed",
    total_rooms: 12,
    available_rooms: 12,
  },
  {
    slug: "deluxe-garden",
    category: "Deluxe Garden",
    price_per_night: 6800,
    max_guests: 3,
    size_sqft: 360,
    bed_type: "King Bed + Window Daybed",
    total_rooms: 12,
    available_rooms: 12,
  },
  {
    slug: "executive-balcony",
    category: "Executive Balcony",
    price_per_night: 9500,
    max_guests: 3,
    size_sqft: 450,
    bed_type: "King Canopy Bed",
    total_rooms: 10,
    available_rooms: 10,
  },
  {
    slug: "royal-suite",
    category: "Royal Suite",
    price_per_night: 15000,
    max_guests: 4,
    size_sqft: 720,
    bed_type: "Four-Poster King + Living Salon",
    total_rooms: 6,
    available_rooms: 6,
  },
];

function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return formatDateInput(dt);
}

export default function BookingCheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const today = formatDateInput(new Date());
  const tomorrow = addDays(today, 1);

  const paramSlug = searchParams.get("slug") ?? "";
  const paramCheckIn = searchParams.get("checkIn") ?? "";
  const paramCheckOut = searchParams.get("checkOut") ?? "";
  const paramGuests = Number(searchParams.get("guests") ?? "2");
  const paramPromo = searchParams.get("promo") ?? "";

  const initialCheckIn =
    ISO_DATE_RE.test(paramCheckIn) && paramCheckIn >= today
      ? paramCheckIn
      : tomorrow;
  const initialCheckOut =
    ISO_DATE_RE.test(paramCheckOut) && paramCheckOut > initialCheckIn
      ? paramCheckOut
      : addDays(initialCheckIn, 2);

  // Step 1: Stay & Tier
  const [selectedSlug, setSelectedSlug] = useState<string>(
    VALID_SLUGS.has(paramSlug) ? paramSlug : "deluxe-garden"
  );
  const [checkIn, setCheckIn] = useState<string>(initialCheckIn);
  const [checkOut, setCheckOut] = useState<string>(initialCheckOut);
  const [guestsCount, setGuestsCount] = useState<number>(
    Number.isFinite(paramGuests) && paramGuests >= 1 && paramGuests <= 4
      ? paramGuests
      : 2
  );

  // Live availability state
  const [tiers, setTiers] = useState<RoomAvailability[]>(FALLBACK_TIERS);
  const [loadingAvail, setLoadingAvail] = useState<boolean>(true);
  const [availError, setAvailError] = useState<string | null>(null);

  // Step 2: Meal Plan, Add-ons, Promo
  const [mealPlan, setMealPlan] = useState<MealPlan>("breakfast");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [promoInput, setPromoInput] = useState<string>(paramPromo.toUpperCase());
  const [appliedPromo, setAppliedPromo] = useState<string>(
    paramPromo.toUpperCase()
  );

  // Step 3: Guest Details & Submit
  const [guestName, setGuestName] = useState<string>("");
  const [guestEmail, setGuestEmail] = useState<string>("");
  const [guestPhone, setGuestPhone] = useState<string>("");
  const [specialRequests, setSpecialRequests] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchAvailability = async () => {
      if (!checkIn || !checkOut || checkOut <= checkIn) return;
      setLoadingAvail(true);
      setAvailError(null);
      try {
        const res = await fetch(
          `/api/availability?checkIn=${encodeURIComponent(
            checkIn
          )}&checkOut=${encodeURIComponent(checkOut)}`
        );
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Unable to verify live availability.");
        }
        if (active && Array.isArray(json.tiers) && json.tiers.length > 0) {
          setTiers(json.tiers);
        }
      } catch (err) {
        if (active) {
          setAvailError(
            err instanceof Error
              ? err.message
              : "Could not load live room inventory."
          );
        }
      } finally {
        if (active) setLoadingAvail(false);
      }
    };

    fetchAvailability();
    return () => {
      active = false;
    };
  }, [checkIn, checkOut]);

  const activeTier = useMemo(
    () => tiers.find((t) => t.slug === selectedSlug) ?? tiers[0],
    [tiers, selectedSlug]
  );

  // Clamp guest count whenever selected tier's max_guests is smaller
  useEffect(() => {
    if (activeTier && guestsCount > activeTier.max_guests) {
      setGuestsCount(activeTier.max_guests);
    }
  }, [activeTier, guestsCount]);

  const nights = calculateNights(checkIn, checkOut);

  const pricing = useMemo(
    () =>
      calculateBookingTotal({
        pricePerNight: activeTier.price_per_night,
        nights,
        mealPlan,
        addons: selectedAddons,
        promoCode: appliedPromo,
      }),
    [activeTier.price_per_night, nights, mealPlan, selectedAddons, appliedPromo]
  );

  const isTierSoldOut =
    !loadingAvail && activeTier.available_rooms <= 0;

  const handleCheckInChange = (value: string) => {
    setCheckIn(value);
    if (value >= checkOut) {
      setCheckOut(addDays(value, 1));
    }
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId)
        ? prev.filter((item) => item !== addonId)
        : [...prev, addonId]
    );
  };

  const handleApplyPromo = () => {
    setAppliedPromo(promoInput.trim().toUpperCase());
  };

  const handleConfirmBooking = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (isTierSoldOut) {
      setSubmitError(
        "The selected room tier is sold out for these dates. Please adjust dates or select another category."
      );
      return;
    }

    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      setSubmitError(
        "Please fill in your full name, email address, and phone number."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      setSubmitError("Please enter a valid email address.");
      return;
    }

    if (appliedPromo && !pricing.promoValid) {
      setSubmitError(
        pricing.promoMessage || "Please clear or fix the promo code before continuing."
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: selectedSlug,
          guest_name: guestName.trim(),
          guest_email: guestEmail.trim().toLowerCase(),
          guest_phone: guestPhone.trim(),
          check_in: checkIn,
          check_out: checkOut,
          guests_count: guestsCount,
          meal_plan: mealPlan,
          addons: selectedAddons,
          promo_code: pricing.appliedPromoCode,
          special_requests: specialRequests.trim() || null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setSubmitError(
          data.error || "Could not complete your reservation. Please try again."
        );
        setSubmitting(false);
        return;
      }

      const nextUrl = `/bookings?ref=${encodeURIComponent(
        data.booking_ref
      )}&email=${encodeURIComponent(guestEmail.trim().toLowerCase())}&new=1`;
      router.push(nextUrl);
    } catch {
      setSubmitError("Network error while confirming reservation. Please retry.");
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleConfirmBooking}
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
    >
      {/* Left 8 Columns: 3-Section Checkout */}
      <div className="lg:col-span-8 space-y-10">
        {/* SECTION 1: STAY & ROOM TIER */}
        <section className="bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-8 rounded-sm space-y-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5DFD5]">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
                Step 01
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                Stay Dates &amp; Room Tier
              </h2>
            </div>
            <span className="font-mono text-xs text-[#6E6A63]">
              {nights} {nights === 1 ? "Night" : "Nights"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="book-check-in"
                className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
                <span>Check-In *</span>
              </label>
              <input
                id="book-check-in"
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
                required
                className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div>
              <label
                htmlFor="book-check-out"
                className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
                <span>Check-Out *</span>
              </label>
              <input
                id="book-check-out"
                type="date"
                min={addDays(checkIn, 1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
                className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div>
              <label
                htmlFor="book-guests"
                className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                <Users className="w-3.5 h-3.5 text-[#B08D57]" />
                <span>Guests (Max {activeTier.max_guests})</span>
              </label>
              <select
                id="book-guests"
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              >
                {Array.from(
                  { length: activeTier.max_guests },
                  (_, idx) => idx + 1
                ).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {availError && (
            <p className="text-xs font-mono text-[#9B2C2C]">{availError}</p>
          )}

          {/* Room Tier Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tiers.map((tier) => {
              const selected = tier.slug === selectedSlug;
              const soldOut = !loadingAvail && tier.available_rooms <= 0;

              return (
                <button
                  key={tier.slug}
                  type="button"
                  onClick={() => setSelectedSlug(tier.slug)}
                  className={`p-4 text-left border rounded-sm transition-colors cursor-pointer flex flex-col justify-between space-y-3 ${
                    selected
                      ? "border-[#1B3022] bg-[#F2EDE4]/70"
                      : "border-[#E5DFD5] bg-[#FAF8F5]/60 hover:border-[#B08D57]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div>
                      <p className="font-serif text-xl font-medium text-[#1C1B19]">
                        {tier.category}
                      </p>
                      <p className="text-xs text-[#6E6A63] mt-0.5">
                        {tier.size_sqft} sq. ft. &middot; Max {tier.max_guests}{" "}
                        Guests
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-semibold text-[#1B3022]">
                        ₹{tier.price_per_night.toLocaleString("en-IN")}
                      </p>
                      <p className="text-[10px] font-mono text-[#6E6A63]">
                        / night
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full pt-2 border-t border-[#E5DFD5] text-[11px] font-mono">
                    {loadingAvail ? (
                      <span className="text-[#6E6A63]">
                        Checking live inventory...
                      </span>
                    ) : soldOut ? (
                      <span className="text-[#9B2C2C] font-medium">
                        Sold Out for dates
                      </span>
                    ) : (
                      <span className="text-[#1B3022]">
                        {tier.available_rooms} of {tier.total_rooms} available
                      </span>
                    )}
                    {selected && (
                      <span className="inline-flex items-center gap-1 text-[#B08D57] uppercase tracking-[0.12em]">
                        <Check className="w-3.5 h-3.5" />
                        Selected
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {isTierSoldOut && (
            <div className="p-4 border border-[#9B2C2C]/35 bg-[#FDF2F2] rounded-sm flex items-start gap-3 text-xs font-mono text-[#9B2C2C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                All {activeTier.total_rooms} {activeTier.category} rooms are
                reserved or under maintenance for {checkIn} &rarr; {checkOut}.
                Please select another room tier or adjust your dates.
              </span>
            </div>
          )}
        </section>

        {/* SECTION 2: MEAL PLAN, ADD-ONS & PROMO CODE */}
        <section className="bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-8 rounded-sm space-y-8">
          <div className="pb-4 border-b border-[#E5DFD5]">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
              Step 02
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
              Dining Plan, Add-ons &amp; Offer Code
            </h2>
          </div>

          {/* Meal Plan Radio Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono tracking-[0.16em] uppercase text-[#6E6A63]">
              Courtyard Dining Plan (Per Room / Night)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MEAL_PLAN_OPTIONS.map((plan) => {
                const selected = mealPlan === plan.id;
                return (
                  <label
                    key={plan.id}
                    className={`p-4 border rounded-sm cursor-pointer transition-colors flex flex-col justify-between space-y-2 ${
                      selected
                        ? "border-[#1B3022] bg-[#F2EDE4]/70"
                        : "border-[#E5DFD5] bg-[#FAF8F5]/50 hover:border-[#B08D57]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="meal_plan"
                          value={plan.id}
                          checked={selected}
                          onChange={() => setMealPlan(plan.id)}
                          className="mt-1 accent-[#1B3022]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#1C1B19]">
                            {plan.label}
                          </p>
                          <p className="text-xs text-[#6E6A63] mt-0.5">
                            {plan.description}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#1B3022] shrink-0">
                        {plan.pricePerNight === 0
                          ? "+₹0"
                          : `+₹${plan.pricePerNight.toLocaleString("en-IN")}`}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Stay Add-ons */}
          <div className="space-y-3 pt-2 border-t border-[#E5DFD5]">
            <h3 className="text-xs font-mono tracking-[0.16em] uppercase text-[#6E6A63]">
              Optional Stay Enhancements (Flat Per Stay)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ADDON_OPTIONS.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`p-4 border rounded-sm cursor-pointer transition-colors flex items-start justify-between gap-3 ${
                      checked
                        ? "border-[#1B3022] bg-[#F2EDE4]/70"
                        : "border-[#E5DFD5] bg-[#FAF8F5]/50 hover:border-[#B08D57]"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="mt-1 accent-[#1B3022]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#1C1B19]">
                          {addon.label}
                        </p>
                        <p className="text-xs text-[#6E6A63] mt-0.5">
                          {addon.description}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-medium text-[#1B3022] shrink-0">
                      +₹{addon.price.toLocaleString("en-IN")}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Promo Code */}
          <div className="space-y-3 pt-2 border-t border-[#E5DFD5]">
            <label
              htmlFor="promo-code-input"
              className="flex items-center gap-1.5 text-xs font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
            >
              <Tag className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>Seasonal Offer Code</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="promo-code-input"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Enter DIRECT15, WEEKEND20, or DINEFREE"
                className="flex-1 px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm uppercase text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-5 py-2.5 border border-[#1B3022] bg-[#FAF8F5] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors cursor-pointer"
              >
                Apply Code
              </button>
              {appliedPromo && (
                <button
                  type="button"
                  onClick={() => {
                    setPromoInput("");
                    setAppliedPromo("");
                  }}
                  className="px-4 py-2.5 border border-[#E5DFD5] text-xs font-mono text-[#6E6A63] hover:text-[#1C1B19] rounded-sm cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {appliedPromo && pricing.promoMessage && (
              <p
                className={`text-xs font-mono flex items-center gap-1.5 ${
                  pricing.promoValid ? "text-[#1B3022]" : "text-[#9B2C2C]"
                }`}
              >
                {pricing.promoValid ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3022]" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-[#9B2C2C]" />
                )}
                <span>{pricing.promoMessage}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#6E6A63]">
              <span>Quick codes:</span>
              {["DIRECT15", "WEEKEND20", "DINEFREE"].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setPromoInput(code);
                    setAppliedPromo(code);
                  }}
                  className="px-2 py-0.5 border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#B08D57] text-[#1C1B19] rounded-sm cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: GUEST DETAILS & MOCK PAYMENT */}
        <section className="bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-8 rounded-sm space-y-6">
          <div className="pb-4 border-b border-[#E5DFD5]">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
              Step 03
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
              Guest Details &amp; Confirmation
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="guest-name"
                className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                Primary Guest Full Name *
              </label>
              <input
                id="guest-name"
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Ananya Sharma"
                className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div>
              <label
                htmlFor="guest-email"
                className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                Email Address (for Voucher Lookup) *
              </label>
              <input
                id="guest-email"
                type="email"
                required
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="ananya@example.com"
                className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div>
              <label
                htmlFor="guest-phone"
                className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                Mobile Number *
              </label>
              <input
                id="guest-phone"
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+91 98200 12345"
                className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="special-requests"
                className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                Special Requests (Optional)
              </label>
              <textarea
                id="special-requests"
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Quiet courtyard wing preference, flight arrival time, feather-free pillows..."
                className="mt-1.5 w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>
          </div>

          {/* Mock Payment Guarantee Block */}
          <div className="p-4 bg-[#F2EDE4] border border-[#E5DFD5] rounded-sm flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-[#B08D57] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-[#6E6A63]">
              <p className="font-mono uppercase tracking-[0.14em] text-[#1C1B19] font-medium">
                Demo Guarantee &bull; No Card Charge
              </p>
              <p className="leading-relaxed">
                Settled at check-in upon presentation of ID. Confirming locks a
                specific room number atomically in our live 40-room database and
                generates your printable digital voucher immediately.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Right 4 Columns: Sticky Itemized Tariff Ledger */}
      <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-7 rounded-sm space-y-6">
        <div className="pb-4 border-b border-[#E5DFD5] space-y-1">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
            Reservation Summary
          </p>
          <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
            {activeTier.category}
          </h2>
          <p className="font-mono text-xs text-[#6E6A63]">
            {checkIn} &rarr; {checkOut} &middot; {pricing.nights}{" "}
            {pricing.nights === 1 ? "Night" : "Nights"} &middot; {guestsCount}{" "}
            {guestsCount === 1 ? "Guest" : "Guests"}
          </p>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6A63]">
              Room Tariff ({pricing.nights}n &times; ₹
              {activeTier.price_per_night.toLocaleString("en-IN")})
            </dt>
            <dd className="font-mono text-[#1C1B19]">
              ₹{pricing.baseRoomTotal.toLocaleString("en-IN")}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6A63]">
              Meal Plan ({MEAL_PLAN_OPTIONS.find((m) => m.id === mealPlan)?.label})
            </dt>
            <dd className="font-mono text-[#1C1B19]">
              ₹{pricing.mealPlanTotal.toLocaleString("en-IN")}
            </dd>
          </div>

          {selectedAddons.length > 0 && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#6E6A63]">
                Stay Add-ons ({selectedAddons.length})
              </dt>
              <dd className="font-mono text-[#1C1B19]">
                ₹{pricing.addonsTotal.toLocaleString("en-IN")}
              </dd>
            </div>
          )}

          {pricing.discountAmount > 0 && pricing.appliedPromoCode && (
            <div className="flex items-center justify-between gap-2 text-[#1B3022]">
              <dt className="font-mono text-xs uppercase">
                Promo ({pricing.appliedPromoCode})
              </dt>
              <dd className="font-mono font-medium">
                -₹{pricing.discountAmount.toLocaleString("en-IN")}
              </dd>
            </div>
          )}
        </dl>

        <div className="pt-4 border-t border-[#E5DFD5] flex items-baseline justify-between">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#6E6A63]">
              Total Payable
            </p>
            <p className="text-[11px] text-[#6E6A63]">Inclusive of hospitality fees</p>
          </div>
          <p className="font-mono text-3xl font-semibold text-[#1B3022]">
            ₹{pricing.totalAmount.toLocaleString("en-IN")}
          </p>
        </div>

        {submitError && (
          <div className="p-3 border border-[#9B2C2C]/35 bg-[#FDF2F2] rounded-sm text-xs font-mono text-[#9B2C2C]">
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || isTierSoldOut || loadingAvail}
          className="w-full py-4 bg-[#1B3022] hover:bg-[#264230] disabled:opacity-50 disabled:cursor-not-allowed text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>
            {submitting
              ? "Assigning Room Number..."
              : isTierSoldOut
              ? "Selected Tier Sold Out"
              : "Confirm Reservation"}
          </span>
          {!submitting && !isTierSoldOut && (
            <ArrowRight className="w-4 h-4 text-[#B08D57]" />
          )}
        </button>

        <div className="pt-2 flex items-center justify-between text-[11px] text-[#6E6A63]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B08D57]" />
            Instant physical room assignment
          </span>
          <Link href="/bookings" className="underline hover:text-[#1C1B19]">
            Existing booking?
          </Link>
        </div>
      </aside>
    </form>
  );
}
