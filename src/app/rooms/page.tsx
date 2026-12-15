import type { Metadata } from "next";
import RoomsCatalogClient, {
  type RoomTierSummary,
} from "@/components/RoomsCatalogClient";
import { supabase, type Room, type RoomAvailability } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rooms & Suites",
  description:
    "Browse 40 numbered rooms and suites across four tiers at The Aurelia Grand with live date-based inventory availability.",
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string }>;
}) {
  const resolved = await searchParams;
  const checkIn =
    resolved.checkIn && ISO_DATE_RE.test(resolved.checkIn)
      ? resolved.checkIn
      : "";
  const checkOut =
    resolved.checkOut && ISO_DATE_RE.test(resolved.checkOut)
      ? resolved.checkOut
      : "";
  const guestsParam = Number(resolved.guests);
  const guests =
    Number.isFinite(guestsParam) && guestsParam >= 1 && guestsParam <= 4
      ? guestsParam
      : 1;

  const hasValidDates = Boolean(checkIn && checkOut && checkOut > checkIn);

  const { data: roomsData } = await supabase
    .from("rooms")
    .select("*")
    .order("price_per_night", { ascending: true })
    .order("room_number", { ascending: true });

  const rooms = (roomsData ?? []) as Room[];

  // Group physical rooms into the 4 category tiers
  const tierMap = new Map<string, RoomTierSummary>();
  for (const room of rooms) {
    const existing = tierMap.get(room.slug);
    if (!existing) {
      tierMap.set(room.slug, {
        slug: room.slug,
        category: room.category,
        floor: room.floor,
        price_per_night: room.price_per_night,
        max_guests: room.max_guests,
        size_sqft: room.size_sqft,
        bed_type: room.bed_type,
        description: room.description,
        amenities: Array.isArray(room.amenities) ? room.amenities : [],
        image_url: room.image_url,
        total_rooms: 1,
        available_rooms: null,
      });
    } else {
      existing.total_rooms += 1;
    }
  }

  if (hasValidDates) {
    const { data: availData } = await supabase.rpc("get_room_availability", {
      p_check_in: checkIn,
      p_check_out: checkOut,
    });

    const availRows = (availData ?? []) as RoomAvailability[];
    for (const row of availRows) {
      const target = tierMap.get(row.slug);
      if (target) {
        target.available_rooms = Number(row.available_rooms);
        target.total_rooms = Number(row.total_rooms);
      }
    }
  }

  const initialTiers = Array.from(tierMap.values()).sort(
    (a, b) => a.price_per_night - b.price_per_night
  );

  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Inventory · 40 Numbered Residences
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
              Rooms &amp; Suites
            </h1>
            <p className="text-base text-[#6E6A63] leading-relaxed">
              Four distinct tiers arranged across four floors. Every online
              reservation atomically locks and assigns a specific room number
              from our live inventory.
            </p>
          </div>
        </div>
      </section>

      {/* Catalog & Live Availability */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <RoomsCatalogClient
          initialTiers={initialTiers}
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          initialGuests={guests}
          hasInitialDates={hasValidDates}
        />
      </section>
    </div>
  );
}
