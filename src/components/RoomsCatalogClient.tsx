"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  Filter,
  Maximize2,
  RotateCcw,
  Users,
} from "lucide-react";
import { supabase, type RoomAvailability } from "@/lib/supabase";

export interface RoomTierSummary {
  slug: string;
  category: string;
  floor: number;
  price_per_night: number;
  max_guests: number;
  size_sqft: number;
  bed_type: string;
  description: string;
  amenities: string[];
  image_url: string;
  total_rooms: number;
  available_rooms: number | null;
}

interface RoomsCatalogClientProps {
  initialTiers: RoomTierSummary[];
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
  hasInitialDates: boolean;
}

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return formatDateInput(dt);
}

function diffNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const diff = Math.round(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diff > 0 ? diff : 1;
}

export default function RoomsCatalogClient({
  initialTiers,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  hasInitialDates,
}: RoomsCatalogClientProps) {
  const router = useRouter();
  const today = formatDateInput(new Date());

  const [tiers, setTiers] = useState<RoomTierSummary[]>(initialTiers);
  const [checkIn, setCheckIn] = useState<string>(initialCheckIn || today);
  const [checkOut, setCheckOut] = useState<string>(
    initialCheckOut || addDays(today, 2)
  );
  const [datesApplied, setDatesApplied] = useState<boolean>(hasInitialDates);
  const [appliedRange, setAppliedRange] = useState<{
    checkIn: string;
    checkOut: string;
  } | null>(
    hasInitialDates
      ? { checkIn: initialCheckIn, checkOut: initialCheckOut }
      : null
  );

  // Filters
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [minGuests, setMinGuests] = useState<number>(initialGuests || 1);
  const [maxTariff, setMaxTariff] = useState<number>(0); // 0 means any

  const [loadingAvailability, setLoadingAvailability] = useState<boolean>(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null
  );

  const handleCheckInChange = (value: string) => {
    setCheckIn(value);
    if (value >= checkOut) {
      setCheckOut(addDays(value, 1));
    }
  };

  const recalculateAvailability = async (
    targetIn: string,
    targetOut: string,
    guestsCount: number
  ) => {
    if (!targetIn || !targetOut || targetOut <= targetIn) {
      setAvailabilityError("Check-out date must be after check-in date.");
      return;
    }

    setLoadingAvailability(true);
    setAvailabilityError(null);

    const { data, error } = await supabase.rpc("get_room_availability", {
      p_check_in: targetIn,
      p_check_out: targetOut,
    });

    if (error) {
      setAvailabilityError(
        "Unable to verify live room inventory right now. Please try again."
      );
      setLoadingAvailability(false);
      return;
    }

    const availRows = (data ?? []) as RoomAvailability[];
    const availMap = new Map(
      availRows.map((row) => [row.slug, Number(row.available_rooms)])
    );

    setTiers((prev) =>
      prev.map((tier) => ({
        ...tier,
        available_rooms: availMap.has(tier.slug)
          ? (availMap.get(tier.slug) ?? 0)
          : tier.available_rooms,
      }))
    );
    setDatesApplied(true);
    setAppliedRange({ checkIn: targetIn, checkOut: targetOut });
    setLoadingAvailability(false);

    const params = new URLSearchParams({
      checkIn: targetIn,
      checkOut: targetOut,
      guests: String(guestsCount),
    });
    router.replace(`/rooms?${params.toString()}`, { scroll: false });
  };

  const handleClearDates = () => {
    setDatesApplied(false);
    setAppliedRange(null);
    setAvailabilityError(null);
    setTiers((prev) =>
      prev.map((tier) => ({ ...tier, available_rooms: null }))
    );
    router.replace("/rooms", { scroll: false });
  };

  const handleResetFilters = () => {
    setSelectedTier("all");
    setMinGuests(1);
    setMaxTariff(0);
  };

  const filteredTiers = useMemo(() => {
    return tiers.filter((tier) => {
      if (selectedTier !== "all" && tier.slug !== selectedTier) return false;
      if (minGuests > 1 && tier.max_guests < minGuests) return false;
      if (maxTariff > 0 && tier.price_per_night > maxTariff) return false;
      return true;
    });
  }, [tiers, selectedTier, minGuests, maxTariff]);

  const activeNights = appliedRange
    ? diffNights(appliedRange.checkIn, appliedRange.checkOut)
    : null;

  return (
    <div className="space-y-10">
      {/* Inline Date & Filter Workbench */}
      <section
        aria-label="Availability and Room Filters"
        className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm"
      >
        {/* Top Row: Live Date Availability Selector */}
        <div className="p-5 sm:p-6 border-b border-[#E5DFD5]">
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
              <div>
                <label
                  htmlFor="catalog-check-in"
                  className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.18em] uppercase text-[#6E6A63]"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
                  <span>Check-In Date</span>
                </label>
                <input
                  id="catalog-check-in"
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(e) => handleCheckInChange(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                />
              </div>

              <div>
                <label
                  htmlFor="catalog-check-out"
                  className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.18em] uppercase text-[#6E6A63]"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
                  <span>Check-Out Date</span>
                </label>
                <input
                  id="catalog-check-out"
                  type="date"
                  min={addDays(checkIn, 1)}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                />
              </div>

              <div>
                <label
                  htmlFor="catalog-guests"
                  className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.18em] uppercase text-[#6E6A63]"
                >
                  <Users className="w-3.5 h-3.5 text-[#B08D57]" />
                  <span>Minimum Guests</span>
                </label>
                <select
                  id="catalog-guests"
                  value={minGuests}
                  onChange={(e) => setMinGuests(Number(e.target.value))}
                  className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                >
                  <option value={1}>Any (1+ Guests)</option>
                  <option value={2}>2+ Guests</option>
                  <option value={3}>3+ Guests</option>
                  <option value={4}>4 Guests (Suite)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  recalculateAvailability(checkIn, checkOut, minGuests)
                }
                disabled={loadingAvailability}
                className="px-5 py-2.5 bg-[#1B3022] hover:bg-[#264230] disabled:opacity-60 text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors cursor-pointer"
              >
                {loadingAvailability
                  ? "Checking Inventory..."
                  : "Check Live Availability"}
              </button>

              {datesApplied && (
                <button
                  type="button"
                  onClick={handleClearDates}
                  className="px-4 py-2.5 border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#B08D57] text-xs font-mono uppercase tracking-[0.12em] text-[#6E6A63] hover:text-[#1C1B19] rounded-sm transition-colors cursor-pointer"
                >
                  Clear Dates
                </button>
              )}
            </div>
          </div>

          {availabilityError && (
            <p className="mt-3 text-xs font-mono text-[#9B2C2C]">
              {availabilityError}
            </p>
          )}
        </div>

        {/* Bottom Row: Tier & Price Filters */}
        <div className="px-5 sm:px-6 py-4 bg-[#F2EDE4]/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.14em] uppercase text-[#6E6A63] mr-2">
              <Filter className="w-3.5 h-3.5 text-[#B08D57]" />
              Category:
            </span>
            {[
              { value: "all", label: "All Tiers" },
              { value: "standard-heritage", label: "Standard Heritage" },
              { value: "deluxe-garden", label: "Deluxe Garden" },
              { value: "executive-balcony", label: "Executive Balcony" },
              { value: "royal-suite", label: "Royal Suite" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSelectedTier(option.value)}
                className={`px-3 py-1.5 text-xs tracking-[0.06em] border rounded-sm transition-colors cursor-pointer ${
                  selectedTier === option.value
                    ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                    : "border-[#E5DFD5] bg-[#FFFFFF] text-[#1C1B19] hover:border-[#B08D57]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="max-tariff-filter"
              className="text-[11px] font-mono tracking-[0.14em] uppercase text-[#6E6A63]"
            >
              Max Tariff:
            </label>
            <select
              id="max-tariff-filter"
              value={maxTariff}
              onChange={(e) => setMaxTariff(Number(e.target.value))}
              className="px-3 py-1.5 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm text-xs font-mono text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
            >
              <option value={0}>Any Tariff</option>
              <option value={5000}>Up to ₹5,000 / night</option>
              <option value={8000}>Up to ₹8,000 / night</option>
              <option value={10000}>Up to ₹10,000 / night</option>
              <option value={15000}>Up to ₹15,000 / night</option>
            </select>

            {(selectedTier !== "all" || minGuests > 1 || maxTariff > 0) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-mono text-[#1B3022] hover:text-[#B08D57] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Active Date Status Banner */}
      {datesApplied && appliedRange && (
        <div className="px-5 py-3.5 bg-[#F2EDE4] border border-[#E5DFD5] rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="font-mono text-[#1C1B19]">
            Live inventory checked for{" "}
            <span className="font-semibold text-[#1B3022]">
              {appliedRange.checkIn}
            </span>{" "}
            &rarr;{" "}
            <span className="font-semibold text-[#1B3022]">
              {appliedRange.checkOut}
            </span>{" "}
            ({activeNights} {activeNights === 1 ? "night" : "nights"})
          </div>
          <span className="font-mono text-[#6E6A63]">
            Showing {filteredTiers.length} of {tiers.length} room tiers
          </span>
        </div>
      )}

      {/* Room Cards Grid */}
      {filteredTiers.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-12 text-center rounded-sm space-y-4">
          <p className="font-serif text-2xl text-[#1C1B19]">
            No room categories match these criteria.
          </p>
          <p className="text-sm text-[#6E6A63]">
            Try raising your maximum nightly tariff or reducing minimum guest
            capacity.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-5 py-2.5 bg-[#1B3022] text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredTiers.map((tier) => {
            const hasLiveCount =
              datesApplied && tier.available_rooms !== null;
            const isSoldOut = hasLiveCount && tier.available_rooms === 0;

            const queryForLinks = new URLSearchParams();
            if (appliedRange) {
              queryForLinks.set("checkIn", appliedRange.checkIn);
              queryForLinks.set("checkOut", appliedRange.checkOut);
            }
            if (minGuests > 1) {
              queryForLinks.set("guests", String(minGuests));
            }
            const qs = queryForLinks.toString();
            const detailHref = qs
              ? `/rooms/${tier.slug}?${qs}`
              : `/rooms/${tier.slug}`;

            const bookParams = new URLSearchParams({ slug: tier.slug });
            if (appliedRange) {
              bookParams.set("checkIn", appliedRange.checkIn);
              bookParams.set("checkOut", appliedRange.checkOut);
            }
            bookParams.set(
              "guests",
              String(Math.min(minGuests, tier.max_guests))
            );
            const bookHref = `/book?${bookParams.toString()}`;

            return (
              <article
                key={tier.slug}
                className="bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#F2EDE4] overflow-hidden">
                    <img
                      src={tier.image_url}
                      alt={tier.category}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 bg-[#FAF8F5]/95 border border-[#E5DFD5] text-[10px] font-mono tracking-[0.16em] uppercase text-[#1C1B19] rounded-sm">
                      Floor 0{tier.floor} · {tier.total_rooms} Rooms Total
                    </div>
                  </div>

                  <div className="p-6 sm:p-7 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h2 className="font-serif text-3xl font-medium text-[#1C1B19]">
                          {tier.category}
                        </h2>
                        <p className="mt-1 text-xs font-mono text-[#6E6A63]">
                          {tier.bed_type}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-2xl font-medium text-[#1B3022]">
                          ₹{tier.price_per_night.toLocaleString("en-IN")}
                        </p>
                        <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#6E6A63]">
                          per night + taxes
                        </p>
                      </div>
                    </div>

                    {/* Availability Pill (editorial square badge, no rounded-full clutter) */}
                    <div
                      className={`px-3.5 py-2 border rounded-sm text-xs font-mono flex items-center justify-between ${
                        isSoldOut
                          ? "border-[#9B2C2C]/30 bg-[#FDF2F2] text-[#9B2C2C]"
                          : hasLiveCount
                          ? "border-[#1B3022]/25 bg-[#F2EDE4] text-[#1B3022]"
                          : "border-[#E5DFD5] bg-[#FAF8F5] text-[#6E6A63]"
                      }`}
                    >
                      {hasLiveCount ? (
                        isSoldOut ? (
                          <span>Sold Out for selected dates</span>
                        ) : (
                          <span>
                            {tier.available_rooms} of {tier.total_rooms}{" "}
                            {tier.category} rooms available for your dates
                          </span>
                        )
                      ) : (
                        <span>
                          {tier.total_rooms} rooms in inventory · Select dates
                          above for live count
                        </span>
                      )}
                      {activeNights && !isSoldOut && (
                        <span className="font-semibold">
                          ₹
                          {(
                            tier.price_per_night * activeNights
                          ).toLocaleString("en-IN")}{" "}
                          / {activeNights}n
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-[#6E6A63] leading-relaxed">
                      {tier.description}
                    </p>

                    {/* Key Specs */}
                    <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#E5DFD5] text-xs">
                      <div className="flex items-center gap-2 text-[#1C1B19] font-mono">
                        <Maximize2 className="w-3.5 h-3.5 text-[#B08D57]" />
                        <span>{tier.size_sqft} sq. ft.</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#1C1B19]">
                        <Users className="w-3.5 h-3.5 text-[#B08D57]" />
                        <span>Up to {tier.max_guests} Guests</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#1C1B19]">
                        <BedDouble className="w-3.5 h-3.5 text-[#B08D57]" />
                        <span className="truncate">
                          {tier.bed_type.split("+")[0].trim()}
                        </span>
                      </div>
                    </div>

                    {/* Amenities Preview */}
                    <ul className="grid grid-cols-2 gap-y-1.5 gap-x-4 pt-2 text-xs text-[#6E6A63]">
                      {tier.amenities.slice(0, 6).map((amenity) => (
                        <li key={amenity} className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#B08D57] shrink-0" />
                          <span className="truncate">{amenity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-6 sm:px-7 py-4 bg-[#FAF8F5] border-t border-[#E5DFD5] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={detailHref}
                    className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#1C1B19] hover:text-[#B08D57] transition-colors"
                  >
                    <span>Room Specs &amp; Gallery</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  {isSoldOut ? (
                    <span className="px-5 py-2.5 border border-[#E5DFD5] bg-[#F2EDE4] text-xs font-mono uppercase tracking-[0.12em] text-[#6E6A63] rounded-sm cursor-not-allowed">
                      Unavailable
                    </span>
                  ) : (
                    <Link
                      href={bookHref}
                      className="px-5 py-2.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
                    >
                      Book Now
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
