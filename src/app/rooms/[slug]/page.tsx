import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  Check,
  KeyRound,
  Layers,
  Maximize2,
  Users,
} from "lucide-react";
import RoomAvailabilityChecker from "@/components/RoomAvailabilityChecker";
import { supabase, type Room } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const VALID_SLUGS = [
  "standard-heritage",
  "deluxe-garden",
  "executive-balcony",
  "royal-suite",
] as const;

type ValidSlug = (typeof VALID_SLUGS)[number];

const TIER_GALLERY: Record<ValidSlug, string[]> = {
  "standard-heritage": [
    "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80",
  ],
  "deluxe-garden": [
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=900&q=80",
  ],
  "executive-balcony": [
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80",
  ],
  "royal-suite": [
    "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80",
  ],
};

const TIER_LABELS: Record<ValidSlug, string> = {
  "standard-heritage": "Standard Heritage",
  "deluxe-garden": "Deluxe Garden",
  "executive-balcony": "Executive Balcony",
  "royal-suite": "Royal Suite",
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!VALID_SLUGS.includes(slug as ValidSlug)) {
    return { title: "Room Not Found" };
  }
  const label = TIER_LABELS[slug as ValidSlug];
  return {
    title: label,
    description: `Specifications, amenities, and live availability for the ${label} tier at The Aurelia Grand.`,
  };
}

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string }>;
}) {
  const { slug } = await params;

  if (!VALID_SLUGS.includes(slug as ValidSlug)) {
    notFound();
  }

  const resolvedSearch = await searchParams;
  const checkIn =
    resolvedSearch.checkIn && ISO_DATE_RE.test(resolvedSearch.checkIn)
      ? resolvedSearch.checkIn
      : "";
  const checkOut =
    resolvedSearch.checkOut && ISO_DATE_RE.test(resolvedSearch.checkOut)
      ? resolvedSearch.checkOut
      : "";
  const guestsParam = Number(resolvedSearch.guests);
  const initialGuests =
    Number.isFinite(guestsParam) && guestsParam >= 1 ? guestsParam : 2;

  const { data: roomsData } = await supabase
    .from("rooms")
    .select("*")
    .eq("slug", slug)
    .order("room_number", { ascending: true });

  const wingRooms = (roomsData ?? []) as Room[];
  if (wingRooms.length === 0) {
    notFound();
  }

  const primary = wingRooms[0];
  const amenities = Array.isArray(primary.amenities) ? primary.amenities : [];
  const galleryImages = TIER_GALLERY[slug as ValidSlug];
  const otherTiers = VALID_SLUGS.filter((s) => s !== slug);

  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <Link
            href="/rooms"
            className="inline-flex items-center gap-2 text-[#6E6A63] hover:text-[#1B3022] uppercase tracking-[0.14em]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Rooms</span>
          </Link>
          <span className="text-[#B08D57] uppercase tracking-[0.16em]">
            Floor 0{primary.floor} &middot; {wingRooms.length} Residences
          </span>
        </div>
      </div>

      {/* Hero Editorial Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 aspect-[16/10] border border-[#E5DFD5] bg-[#F2EDE4] overflow-hidden rounded-sm">
            <img
              src={primary.image_url || galleryImages[0]}
              alt={primary.category}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4">
            {galleryImages.slice(1).map((imgUrl, idx) => (
              <div
                key={imgUrl}
                className="aspect-[16/10] lg:aspect-[16/9] border border-[#E5DFD5] bg-[#F2EDE4] overflow-hidden rounded-sm"
              >
                <img
                  src={imgUrl}
                  alt={`${primary.category} interior view ${idx + 2}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Availability Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Columns: Specs, Story, Amenities, Physical Room Numbers */}
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-4">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                Category Specification
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1C1B19]">
                {primary.category}
              </h1>
              <p className="text-base sm:text-lg text-[#6E6A63] leading-relaxed">
                {primary.description}
              </p>
            </div>

            {/* Architectural Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#E5DFD5] bg-[#FFFFFF] divide-y sm:divide-y-0 sm:divide-x divide-[#E5DFD5] rounded-sm">
              <div className="p-4 space-y-1">
                <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  <Maximize2 className="w-3.5 h-3.5 text-[#B08D57]" />
                  Area
                </span>
                <p className="font-mono text-sm font-medium text-[#1C1B19]">
                  {primary.size_sqft} sq. ft.
                </p>
              </div>
              <div className="p-4 space-y-1">
                <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  <Users className="w-3.5 h-3.5 text-[#B08D57]" />
                  Capacity
                </span>
                <p className="font-mono text-sm font-medium text-[#1C1B19]">
                  Up to {primary.max_guests} Guests
                </p>
              </div>
              <div className="p-4 space-y-1">
                <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  <Layers className="w-3.5 h-3.5 text-[#B08D57]" />
                  Location
                </span>
                <p className="font-mono text-sm font-medium text-[#1C1B19]">
                  Floor 0{primary.floor}
                </p>
              </div>
              <div className="p-4 space-y-1">
                <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E6A63]">
                  <BedDouble className="w-3.5 h-3.5 text-[#B08D57]" />
                  Bedding
                </span>
                <p className="text-sm font-medium text-[#1C1B19]">
                  {primary.bed_type}
                </p>
              </div>
            </div>

            {/* Amenities Grid */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                In-Room Provisions &amp; Amenities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-3 p-3.5 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19]"
                  >
                    <Check className="w-4 h-4 text-[#B08D57] shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Physical Room Wing Directory */}
            <div className="space-y-4 pt-6 border-t border-[#E5DFD5]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
                  Residences in This Wing
                </h2>
                <span className="text-xs font-mono text-[#6E6A63]">
                  Room numbers assigned atomically at checkout
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {wingRooms.map((room) => (
                  <div
                    key={room.id}
                    className={`px-3 py-2.5 border rounded-sm text-center ${
                      room.status === "maintenance"
                        ? "border-[#E5DFD5] bg-[#F2EDE4] text-[#6E6A63]"
                        : "border-[#E5DFD5] bg-[#FFFFFF] text-[#1C1B19]"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 font-mono text-sm font-medium">
                      <KeyRound className="w-3 h-3 text-[#B08D57]" />
                      <span>{room.room_number}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] font-mono uppercase tracking-[0.1em] text-[#6E6A63]">
                      {room.status === "maintenance" ? "Maint." : "Active"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* House Policies */}
            <div className="p-6 bg-[#F2EDE4] border border-[#E5DFD5] rounded-sm space-y-2 text-sm text-[#6E6A63]">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1C1B19]">
                Stay Protocols
              </p>
              <p>
                Check-in begins at <span className="font-mono text-[#1C1B19]">14:00</span>{" "}
                and check-out is at <span className="font-mono text-[#1C1B19]">11:00</span>.
                Early luggage storage and Courtyard Conservatory access are
                included for all arrivals.
              </p>
            </div>
          </div>

          {/* Right 5 Columns: Live Availability & Direct Booking Box */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <RoomAvailabilityChecker
              slug={primary.slug}
              category={primary.category}
              pricePerNight={primary.price_per_night}
              maxGuests={primary.max_guests}
              totalRooms={wingRooms.length}
              initialCheckIn={checkIn}
              initialCheckOut={checkOut}
              initialGuests={initialGuests}
            />
          </div>
        </div>

        {/* Compare Other Tiers */}
        <div className="mt-16 pt-12 border-t border-[#E5DFD5] space-y-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
            Explore Other Categories
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {otherTiers.map((otherSlug) => (
              <Link
                key={otherSlug}
                href={`/rooms/${otherSlug}`}
                className="p-5 bg-[#FFFFFF] border border-[#E5DFD5] hover:border-[#B08D57] rounded-sm transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="font-serif text-xl font-medium text-[#1C1B19]">
                    {TIER_LABELS[otherSlug]}
                  </p>
                  <p className="mt-1 text-xs font-mono text-[#6E6A63]">
                    View specifications &rarr;
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
