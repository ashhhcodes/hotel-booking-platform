"use client";

import { useState, useMemo, type FormEvent } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  UtensilsCrossed,
  Users,
} from "lucide-react";
import {
  supabase,
  type DiningMealPeriod,
  type MenuItem,
  type MenuMealPeriod,
  type TableReservation,
} from "@/lib/supabase";

interface DiningClientProps {
  menuItems: MenuItem[];
  initialPeriod: MenuMealPeriod;
}

type DietaryFilter = "all" | "veg" | "non_veg" | "signature";

const MEAL_TABS: {
  id: MenuMealPeriod;
  label: string;
  hours: string;
  note: string;
}[] = [
  {
    id: "breakfast",
    label: "Breakfast",
    hours: "7:00 AM – 10:30 AM",
    note: "Served on the sunlit east veranda with estate filter coffee.",
  },
  {
    id: "lunch",
    label: "Lunch",
    hours: "12:30 PM – 3:30 PM",
    note: "Regional courtyard thalis, coastal plates, and charred grills.",
  },
  {
    id: "dinner",
    label: "Dinner",
    hours: "7:00 PM – 11:00 PM",
    note: "Candlelit open-air dining featuring 24-hour slow-cooked classics.",
  },
  {
    id: "beverages",
    label: "Beverages & Desserts",
    hours: "All Day · 7:00 AM – 11:00 PM",
    note: "Zero-proof botanical spritzes, single-origin coffee, and patisserie.",
  },
];

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DiningClient({
  menuItems,
  initialPeriod,
}: DiningClientProps) {
  const today = formatDateInput(new Date());

  const [activePeriod, setActivePeriod] =
    useState<MenuMealPeriod>(initialPeriod);
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>("all");

  // Table Reservation Form State
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [reservationDate, setReservationDate] = useState(today);
  const [tableMealPeriod, setTableMealPeriod] = useState<DiningMealPeriod>(
    initialPeriod === "beverages" ? "dinner" : initialPeriod
  );
  const [partySize, setPartySize] = useState<number>(2);
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] =
    useState<TableReservation | null>(null);

  const activeTabMeta =
    MEAL_TABS.find((t) => t.id === activePeriod) ?? MEAL_TABS[0];

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (item.meal_period !== activePeriod) return false;
      if (dietaryFilter === "veg" && !item.is_veg) return false;
      if (dietaryFilter === "non_veg" && item.is_veg) return false;
      if (dietaryFilter === "signature" && !item.is_signature) return false;
      return true;
    });
  }, [menuItems, activePeriod, dietaryFilter]);

  // Group dishes by course for editorial ledger presentation
  const groupedCourses = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filteredItems) {
      const existing = map.get(item.course);
      if (existing) {
        existing.push(item);
      } else {
        map.set(item.course, [item]);
      }
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const handlePeriodSwitch = (period: MenuMealPeriod) => {
    setActivePeriod(period);
    if (period !== "beverages") {
      setTableMealPeriod(period);
    }
  };

  const handleReserveTable = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      setFormError("Please complete your name, email address, and phone number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (!reservationDate || reservationDate < today) {
      setFormError("Reservation date cannot be in the past.");
      return;
    }

    if (partySize < 1 || partySize > 20) {
      setFormError("Party size must be between 1 and 20 guests.");
      return;
    }

    setSubmitting(true);

    const { data, error } = await supabase
      .from("table_reservations")
      .insert([
        {
          guest_name: guestName.trim(),
          guest_email: guestEmail.trim().toLowerCase(),
          guest_phone: guestPhone.trim(),
          reservation_date: reservationDate,
          meal_period: tableMealPeriod,
          party_size: partySize,
          special_requests: specialRequests.trim() || null,
          status: "confirmed",
        },
      ])
      .select()
      .single();

    setSubmitting(false);

    if (error || !data) {
      setFormError(
        error?.message ||
          "Could not complete table reservation. Please try again."
      );
      return;
    }

    setConfirmedReservation(data as TableReservation);
  };

  const resetForm = () => {
    setConfirmedReservation(null);
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setSpecialRequests("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* Left 8 Columns: Interactive Menu Tabs, Dietary Filters & Dish Ledger */}
      <div className="lg:col-span-8 space-y-8">
        {/* Meal Period Tabs */}
        <div
          role="tablist"
          aria-label="Meal Periods"
          className="grid grid-cols-2 sm:grid-cols-4 border border-[#E5DFD5] bg-[#FFFFFF] divide-y sm:divide-y-0 sm:divide-x divide-[#E5DFD5] rounded-sm"
        >
          {MEAL_TABS.map((tab) => {
            const active = activePeriod === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handlePeriodSwitch(tab.id)}
                className={`p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1B3022] text-[#FAF8F5]"
                    : "bg-[#FFFFFF] text-[#1C1B19] hover:bg-[#F2EDE4]/60"
                }`}
              >
                <p className="font-serif text-lg font-medium">{tab.label}</p>
                <p
                  className={`mt-1 font-mono text-[10px] tracking-[0.08em] ${
                    active ? "text-[#B08D57]" : "text-[#6E6A63]"
                  }`}
                >
                  {tab.hours}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Service Summary & Dietary Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5DFD5]">
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B08D57] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{activeTabMeta.hours}</span>
            </p>
            <p className="text-sm text-[#6E6A63]">{activeTabMeta.note}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: "All" },
                { id: "veg", label: "Vegetarian" },
                { id: "non_veg", label: "Non-Vegetarian" },
                { id: "signature", label: "Chef's Signature" },
              ] as const
            ).map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setDietaryFilter(filter.id)}
                className={`px-3 py-1.5 text-xs border rounded-sm transition-colors cursor-pointer ${
                  dietaryFilter === filter.id
                    ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                    : "border-[#E5DFD5] bg-[#FFFFFF] text-[#1C1B19] hover:border-[#B08D57]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Courses & Dishes */}
        {groupedCourses.length === 0 ? (
          <div className="p-10 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm text-center space-y-2">
            <p className="font-serif text-2xl text-[#1C1B19]">
              No dishes match this dietary selection.
            </p>
            <button
              type="button"
              onClick={() => setDietaryFilter("all")}
              className="mt-2 px-4 py-2 border border-[#1B3022] text-xs font-mono uppercase tracking-[0.12em] text-[#1B3022] rounded-sm cursor-pointer"
            >
              Show All Dishes
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {groupedCourses.map(([course, dishes]) => (
              <section key={course} className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-2">
                  <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
                    {course}
                  </h2>
                  <span className="font-mono text-[11px] text-[#6E6A63]">
                    {dishes.length} {dishes.length === 1 ? "Plate" : "Plates"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dishes.map((dish) => (
                    <article
                      key={dish.id}
                      className={`p-5 border rounded-sm flex flex-col justify-between space-y-3 ${
                        dish.is_available
                          ? "bg-[#FFFFFF] border-[#E5DFD5]"
                          : "bg-[#F2EDE4]/70 border-[#E5DFD5] opacity-75"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            {/* Veg / Non-Veg Marker */}
                            <span
                              title={
                                dish.is_veg ? "Vegetarian" : "Non-Vegetarian"
                              }
                              aria-label={
                                dish.is_veg ? "Vegetarian" : "Non-Vegetarian"
                              }
                              className={`mt-1.5 w-3.5 h-3.5 shrink-0 border flex items-center justify-center ${
                                dish.is_veg
                                  ? "border-[#1B3022]"
                                  : "border-[#8B3A2B]"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  dish.is_veg ? "bg-[#1B3022]" : "bg-[#8B3A2B]"
                                }`}
                              />
                            </span>
                            <h3 className="font-serif text-xl font-medium text-[#1C1B19] leading-snug">
                              {dish.name}
                            </h3>
                          </div>

                          <span className="font-mono text-base font-medium text-[#1B3022] shrink-0">
                            ₹{dish.price.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <p className="text-sm text-[#6E6A63] leading-relaxed pl-6">
                          {dish.description}
                        </p>
                      </div>

                      <div className="pl-6 flex flex-wrap items-center gap-2 pt-1">
                        {dish.is_signature && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#B08D57]/50 bg-[#FAF8F5] text-[10px] font-mono uppercase tracking-[0.12em] text-[#B08D57] rounded-sm">
                            <Award className="w-3 h-3" />
                            Chef&apos;s Signature
                          </span>
                        )}
                        {!dish.is_available && (
                          <span className="inline-flex items-center px-2 py-0.5 border border-[#9B2C2C]/35 bg-[#FDF2F2] text-[10px] font-mono uppercase tracking-[0.12em] text-[#9B2C2C] rounded-sm">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Right 4 Columns: Reserve a Table Form */}
      <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-7 rounded-sm">
        <div className="pb-4 border-b border-[#E5DFD5] space-y-1">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57] flex items-center gap-1.5">
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Courtyard Seating</span>
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
            Reserve a Table
          </h2>
          <p className="text-xs text-[#6E6A63]">
            Open to both resident guests and visiting diners.
          </p>
        </div>

        {confirmedReservation ? (
          <div className="pt-6 space-y-5">
            <div className="p-4 bg-[#F2EDE4] border border-[#1B3022]/25 rounded-sm space-y-3">
              <div className="flex items-center gap-2 text-[#1B3022]">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-serif text-xl font-medium">
                  Table Confirmed
                </span>
              </div>
              <p className="text-xs text-[#6E6A63]">
                We look forward to welcoming{" "}
                <strong className="text-[#1C1B19]">
                  {confirmedReservation.guest_name}
                </strong>
                .
              </p>
              <dl className="pt-2 border-t border-[#E5DFD5] space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <dt className="text-[#6E6A63]">Reference</dt>
                  <dd className="text-[#1B3022] font-semibold">
                    TBL-{confirmedReservation.id.slice(0, 6).toUpperCase()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E6A63]">Date</dt>
                  <dd className="text-[#1C1B19]">
                    {confirmedReservation.reservation_date}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E6A63]">Service</dt>
                  <dd className="uppercase text-[#1C1B19]">
                    {confirmedReservation.meal_period}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E6A63]">Party Size</dt>
                  <dd className="text-[#1C1B19]">
                    {confirmedReservation.party_size}{" "}
                    {confirmedReservation.party_size === 1 ? "Guest" : "Guests"}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="w-full py-3 border border-[#1B3022] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm transition-colors cursor-pointer"
            >
              Book Another Table
            </button>
          </div>
        ) : (
          <form onSubmit={handleReserveTable} className="pt-5 space-y-4">
            <div>
              <label
                htmlFor="tbl-name"
                className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                Full Name *
              </label>
              <input
                id="tbl-name"
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Aarav Mehta"
                className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="tbl-email"
                  className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                >
                  Email *
                </label>
                <input
                  id="tbl-email"
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                />
              </div>

              <div>
                <label
                  htmlFor="tbl-phone"
                  className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                >
                  Phone *
                </label>
                <input
                  id="tbl-phone"
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 98200 00000"
                  className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="tbl-date"
                  className="flex items-center gap-1 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                >
                  <Calendar className="w-3 h-3 text-[#B08D57]" />
                  <span>Date *</span>
                </label>
                <input
                  id="tbl-date"
                  type="date"
                  min={today}
                  required
                  value={reservationDate}
                  onChange={(e) => setReservationDate(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                />
              </div>

              <div>
                <label
                  htmlFor="tbl-party"
                  className="flex items-center gap-1 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                >
                  <Users className="w-3 h-3 text-[#B08D57]" />
                  <span>Party Size *</span>
                </label>
                <select
                  id="tbl-party"
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                  className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((size) => (
                    <option key={size} value={size}>
                      {size} {size === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                  <option value={15}>15 Guests</option>
                  <option value={20}>20 Guests</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="tbl-period"
                className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                Meal Service *
              </label>
              <select
                id="tbl-period"
                value={tableMealPeriod}
                onChange={(e) =>
                  setTableMealPeriod(e.target.value as DiningMealPeriod)
                }
                className="mt-1.5 w-full px-3 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              >
                <option value="breakfast">
                  Breakfast (7:00 AM – 10:30 AM)
                </option>
                <option value="lunch">Lunch (12:30 PM – 3:30 PM)</option>
                <option value="dinner">Dinner (7:00 PM – 11:00 PM)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="tbl-requests"
                className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
              >
                Seating or Dietary Notes
              </label>
              <textarea
                id="tbl-requests"
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Courtyard table, nut allergy, anniversary..."
                className="mt-1.5 w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            {formError && (
              <p className="text-xs font-mono text-[#9B2C2C]">{formError}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#1B3022] hover:bg-[#264230] disabled:opacity-60 text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm transition-colors cursor-pointer"
            >
              {submitting ? "Confirming Table..." : "Confirm Table Reservation"}
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
