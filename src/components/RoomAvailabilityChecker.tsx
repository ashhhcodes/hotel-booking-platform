"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Users, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase, type RoomAvailability } from "@/lib/supabase";

interface RoomAvailabilityCheckerProps {
  slug: string;
  category: string;
  pricePerNight: number;
  maxGuests: number;
  totalRooms: number;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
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

export default function RoomAvailabilityChecker({
  slug,
  category,
  pricePerNight,
  maxGuests,
  totalRooms,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
}: RoomAvailabilityCheckerProps) {
  const today = formatDateInput(new Date());
  const [checkIn, setCheckIn] = useState<string>(initialCheckIn || today);
  const [checkOut, setCheckOut] = useState<string>(
    initialCheckOut || addDays(today, 2)
  );
  const [guests, setGuests] = useState<number>(
    Math.min(Math.max(initialGuests || 2, 1), maxGuests)
  );

  const [availableCount, setAvailableCount] = useState<number | null>(null);
  const [checking, setChecking] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const nights = diffNights(checkIn, checkOut);
  const estimatedRoomTotal = nights * pricePerNight;

  const checkLiveAvailability = async (inDate: string, outDate: string) => {
    if (!inDate || !outDate || outDate <= inDate) {
      setErrorMsg("Check-out must be after check-in.");
      return;
    }

    setChecking(true);
    setErrorMsg(null);

    const { data, error } = await supabase.rpc("get_room_availability", {
      p_check_in: inDate,
      p_check_out: outDate,
    });

    if (error) {
      setErrorMsg("Could not verify live room count right now.");
      setChecking(false);
      return;
    }

    const match = ((data ?? []) as RoomAvailability[]).find(
      (r) => r.slug === slug
    );
    setAvailableCount(match ? Number(match.available_rooms) : 0);
    setChecking(false);
  };

  useEffect(() => {
    checkLiveAvailability(checkIn, checkOut);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleCheckInChange = (value: string) => {
    const nextOut = value >= checkOut ? addDays(value, 1) : checkOut;
    setCheckIn(value);
    setCheckOut(nextOut);
    checkLiveAvailability(value, nextOut);
  };

  const handleCheckOutChange = (value: string) => {
    setCheckOut(value);
    checkLiveAvailability(checkIn, value);
  };

  const isSoldOut = availableCount === 0;
  const bookParams = new URLSearchParams({
    slug,
    checkIn,
    checkOut,
    guests: String(guests),
  });

  return (
    <aside className="bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-7 rounded-sm space-y-6">
      <div className="pb-5 border-b border-[#E5DFD5] flex items-baseline justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
            Nightly Tariff
          </p>
          <p className="mt-1 font-mono text-3xl font-medium text-[#1B3022]">
            ₹{pricePerNight.toLocaleString("en-IN")}
          </p>
        </div>
        <span className="text-xs font-mono text-[#6E6A63]">+ GST</span>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="detail-check-in"
              className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
            >
              <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>Check-In</span>
            </label>
            <input
              id="detail-check-in"
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
            />
          </div>

          <div>
            <label
              htmlFor="detail-check-out"
              className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
            >
              <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>Check-Out</span>
            </label>
            <input
              id="detail-check-out"
              type="date"
              min={addDays(checkIn, 1)}
              value={checkOut}
              onChange={(e) => handleCheckOutChange(e.target.value)}
              className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="detail-guests"
            className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            <Users className="w-3.5 h-3.5 text-[#B08D57]" />
            <span>Guests (Max {maxGuests})</span>
          </label>
          <select
            id="detail-guests"
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          >
            {Array.from({ length: maxGuests }, (_, idx) => idx + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "Guest" : "Guests"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Inventory Result */}
      <div
        className={`p-3.5 border rounded-sm text-xs font-mono flex items-start gap-2.5 ${
          errorMsg || isSoldOut
            ? "border-[#9B2C2C]/30 bg-[#FDF2F2] text-[#9B2C2C]"
            : "border-[#1B3022]/25 bg-[#F2EDE4] text-[#1B3022]"
        }`}
      >
        {checking ? (
          <span>Checking live {category} availability...</span>
        ) : errorMsg ? (
          <>
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </>
        ) : availableCount !== null ? (
          isSoldOut ? (
            <>
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                All {totalRooms} {category} rooms are booked or under maintenance
                for these dates.
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#1B3022]" />
              <span>
                {availableCount} of {totalRooms} {category} rooms available for{" "}
                {nights} {nights === 1 ? "night" : "nights"}.
              </span>
            </>
          )
        ) : null}
      </div>

      {/* Price Breakdown */}
      <div className="pt-4 border-t border-[#E5DFD5] space-y-2 text-xs">
        <div className="flex items-center justify-between text-[#6E6A63]">
          <span className="font-mono">
            ₹{pricePerNight.toLocaleString("en-IN")} &times; {nights}{" "}
            {nights === 1 ? "night" : "nights"}
          </span>
          <span className="font-mono text-[#1C1B19]">
            ₹{estimatedRoomTotal.toLocaleString("en-IN")}
          </span>
        </div>
        <p className="text-[11px] text-[#6E6A63]">
          Meal plans, airport transfers, and promo codes (
          <span className="font-mono text-[#1C1B19]">DIRECT15</span>) are
          selectable in the next step.
        </p>
      </div>

      {isSoldOut ? (
        <Link
          href={`/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#1B3022] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors"
        >
          <span>Check Other Room Tiers</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      ) : (
        <Link
          href={`/book?${bookParams.toString()}`}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm transition-colors"
        >
          <span>Reserve This Room</span>
          <ArrowRight className="w-4 h-4 text-[#B08D57]" />
        </Link>
      )}
    </aside>
  );
}
