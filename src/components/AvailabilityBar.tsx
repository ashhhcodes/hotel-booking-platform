"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Users, ArrowRight } from "lucide-react";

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
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export default function AvailabilityBar() {
  const router = useRouter();
  const today = formatDateInput(new Date());
  const defaultOut = addDays(today, 2);

  const [checkIn, setCheckIn] = useState<string>(today);
  const [checkOut, setCheckOut] = useState<string>(defaultOut);
  const [guests, setGuests] = useState<number>(2);

  const nights = diffNights(checkIn, checkOut);

  const handleCheckInChange = (value: string) => {
    setCheckIn(value);
    if (value >= checkOut) {
      setCheckOut(addDays(value, 1));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeCheckOut = checkOut > checkIn ? checkOut : addDays(checkIn, 1);
    const params = new URLSearchParams({
      checkIn,
      checkOut: safeCheckOut,
      guests: String(guests),
    });
    router.push(`/rooms?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Check Room Availability"
      className="w-full bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm shadow-lg"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#E5DFD5]">
        {/* Check-in */}
        <div className="md:col-span-3 p-4 sm:p-5 flex flex-col justify-between">
          <label
            htmlFor="hero-check-in"
            className="flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] uppercase text-[#6E6A63]"
          >
            <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
            <span>Check-In</span>
          </label>
          <input
            id="hero-check-in"
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => handleCheckInChange(e.target.value)}
            required
            className="mt-2 w-full bg-transparent text-sm font-mono text-[#1C1B19] focus:outline-none cursor-pointer"
          />
        </div>

        {/* Check-out */}
        <div className="md:col-span-3 p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="hero-check-out"
              className="flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] uppercase text-[#6E6A63]"
            >
              <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>Check-Out</span>
            </label>
            <span className="text-[10px] font-mono text-[#B08D57]">
              {nights} {nights === 1 ? "Night" : "Nights"}
            </span>
          </div>
          <input
            id="hero-check-out"
            type="date"
            min={addDays(checkIn, 1)}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            required
            className="mt-2 w-full bg-transparent text-sm font-mono text-[#1C1B19] focus:outline-none cursor-pointer"
          />
        </div>

        {/* Guests */}
        <div className="md:col-span-3 p-4 sm:p-5 flex flex-col justify-between">
          <label
            htmlFor="hero-guests"
            className="flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] uppercase text-[#6E6A63]"
          >
            <Users className="w-3.5 h-3.5 text-[#B08D57]" />
            <span>Guests</span>
          </label>
          <select
            id="hero-guests"
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="mt-2 w-full bg-transparent text-sm font-medium text-[#1C1B19] focus:outline-none cursor-pointer"
          >
            <option value={1}>1 Guest</option>
            <option value={2}>2 Guests</option>
            <option value={3}>3 Guests</option>
            <option value={4}>4 Guests</option>
          </select>
        </div>

        {/* Submit */}
        <div className="md:col-span-3 p-3 sm:p-4 flex items-stretch bg-[#FAF8F5]/60">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm transition-colors cursor-pointer"
          >
            <span>Check Availability</span>
            <ArrowRight className="w-4 h-4 text-[#B08D57]" />
          </button>
        </div>
      </div>
    </form>
  );
}
