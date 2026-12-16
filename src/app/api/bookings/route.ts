import { NextRequest, NextResponse } from "next/server";
import {
  supabase,
  type CreateHotelBookingResult,
  type MealPlan,
} from "@/lib/supabase";
import {
  ADDON_PRICES,
  SPECIAL_REQUEST_PREFIX,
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
const VALID_MEAL_PLANS = new Set<MealPlan>([
  "room_only",
  "breakfast",
  "half_board",
  "full_board",
]);

const BOOKING_SELECT = `
  id,
  booking_ref,
  room_id,
  guest_name,
  guest_email,
  guest_phone,
  check_in,
  check_out,
  guests_count,
  meal_plan,
  addons,
  promo_code,
  total_amount,
  status,
  created_at,
  rooms (
    room_number,
    category,
    floor,
    bed_type,
    size_sqft,
    image_url
  )
`;

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref")?.trim() ?? "";
  const email = request.nextUrl.searchParams.get("email")?.trim().toLowerCase() ?? "";

  if (!ref || !email) {
    return NextResponse.json(
      { error: "Both booking reference and guest email are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_SELECT)
    .ilike("booking_ref", ref)
    .ilike("guest_email", email)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: error.message || "Failed to look up reservation." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      {
        error:
          "No reservation found matching that booking reference and email address.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ booking: data });
}

interface CreateBookingBody {
  slug?: string;
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  check_in?: string;
  check_out?: string;
  guests_count?: number;
  meal_plan?: MealPlan;
  addons?: string[];
  promo_code?: string | null;
  special_requests?: string | null;
}

export async function POST(request: NextRequest) {
  let body: CreateBookingBody;
  try {
    body = (await request.json()) as CreateBookingBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const slug = body.slug?.trim() ?? "";
  const guestName = body.guest_name?.trim() ?? "";
  const guestEmail = body.guest_email?.trim().toLowerCase() ?? "";
  const guestPhone = body.guest_phone?.trim() ?? "";
  const checkIn = body.check_in?.trim() ?? "";
  const checkOut = body.check_out?.trim() ?? "";
  const guestsCount = Number(body.guests_count ?? 2);
  const mealPlan: MealPlan = VALID_MEAL_PLANS.has(body.meal_plan as MealPlan)
    ? (body.meal_plan as MealPlan)
    : "room_only";
  const rawAddons = Array.isArray(body.addons) ? body.addons : [];
  const promoCode = body.promo_code?.trim() || null;
  const specialRequests = body.special_requests?.trim() ?? "";

  if (!VALID_SLUGS.has(slug)) {
    return NextResponse.json(
      { error: "Invalid room category selected." },
      { status: 400 }
    );
  }

  if (!guestName || !guestEmail || !guestPhone) {
    return NextResponse.json(
      { error: "Guest name, email, and phone number are required." },
      { status: 400 }
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  if (!ISO_DATE_RE.test(checkIn) || !ISO_DATE_RE.test(checkOut)) {
    return NextResponse.json(
      { error: "Valid check-in and check-out dates are required." },
      { status: 400 }
    );
  }

  const nights = calculateNights(checkIn, checkOut);
  if (nights <= 0) {
    return NextResponse.json(
      { error: "Check-out date must be after check-in date." },
      { status: 400 }
    );
  }

  // Fetch canonical nightly rate & max capacity from DB
  const { data: roomTier, error: tierError } = await supabase
    .from("rooms")
    .select("price_per_night, max_guests")
    .eq("slug", slug)
    .limit(1)
    .maybeSingle();

  if (tierError || !roomTier) {
    return NextResponse.json(
      { error: "Unable to verify room tier tariff." },
      { status: 500 }
    );
  }

  if (
    !Number.isFinite(guestsCount) ||
    guestsCount < 1 ||
    guestsCount > roomTier.max_guests
  ) {
    return NextResponse.json(
      {
        error: `Guest count for this tier must be between 1 and ${roomTier.max_guests}.`,
      },
      { status: 400 }
    );
  }

  const validAddons = Array.from(
    new Set(rawAddons.filter((item) => Object.hasOwn(ADDON_PRICES, item)))
  );

  const pricing = calculateBookingTotal({
    pricePerNight: roomTier.price_per_night,
    nights,
    mealPlan,
    addons: validAddons,
    promoCode,
  });

  if (promoCode && !pricing.promoValid) {
    return NextResponse.json(
      { error: pricing.promoMessage || "Invalid promo code." },
      { status: 400 }
    );
  }

  const persistedAddons = specialRequests
    ? [...validAddons, `${SPECIAL_REQUEST_PREFIX}${specialRequests.slice(0, 240)}`]
    : validAddons;

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "create_hotel_booking",
    {
      p_slug: slug,
      p_guest_name: guestName,
      p_guest_email: guestEmail,
      p_guest_phone: guestPhone,
      p_check_in: checkIn,
      p_check_out: checkOut,
      p_guests_count: guestsCount,
      p_meal_plan: mealPlan,
      p_addons: persistedAddons,
      p_promo_code: pricing.appliedPromoCode,
      p_total_amount: pricing.totalAmount,
    }
  );

  if (rpcError) {
    const msg = rpcError.message || "Unable to complete booking.";
    if (msg.toLowerCase().includes("no rooms available")) {
      return NextResponse.json(
        {
          error:
            "All rooms in this category are booked for your selected dates. Please pick different dates or another category.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const resultRow = (Array.isArray(rpcData)
    ? rpcData[0]
    : rpcData) as CreateHotelBookingResult | undefined;

  if (!resultRow?.booking_ref) {
    return NextResponse.json(
      { error: "Reservation did not return a confirmation reference." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      booking_id: resultRow.booking_id,
      booking_ref: resultRow.booking_ref,
      room_number: resultRow.room_number,
      total_amount: pricing.totalAmount,
    },
    { status: 201 }
  );
}

interface CancelBookingBody {
  booking_ref?: string;
  guest_email?: string;
  action?: string;
}

export async function PATCH(request: NextRequest) {
  let body: CancelBookingBody;
  try {
    body = (await request.json()) as CancelBookingBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const bookingRef = body.booking_ref?.trim() ?? "";
  const guestEmail = body.guest_email?.trim().toLowerCase() ?? "";
  const action = body.action?.trim();

  if (action !== "cancel" || !bookingRef || !guestEmail) {
    return NextResponse.json(
      { error: "Valid booking_ref, guest_email, and action='cancel' are required." },
      { status: 400 }
    );
  }

  const { data: existing, error: fetchError } = await supabase
    .from("bookings")
    .select("id, status")
    .ilike("booking_ref", bookingRef)
    .ilike("guest_email", guestEmail)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json(
      { error: fetchError.message || "Failed to look up reservation." },
      { status: 500 }
    );
  }

  if (!existing) {
    return NextResponse.json(
      { error: "Reservation not found." },
      { status: 404 }
    );
  }

  if (existing.status !== "confirmed") {
    return NextResponse.json(
      {
        error: `Only confirmed reservations can be cancelled online (current status: ${existing.status}).`,
      },
      { status: 409 }
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", existing.id)
    .select(BOOKING_SELECT)
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: updateError?.message || "Failed to cancel reservation." },
      { status: 500 }
    );
  }

  return NextResponse.json({ booking: updated });
}
