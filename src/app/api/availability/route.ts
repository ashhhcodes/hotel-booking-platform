import { NextRequest, NextResponse } from "next/server";
import { supabase, type RoomAvailability } from "@/lib/supabase";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const checkIn = request.nextUrl.searchParams.get("checkIn") ?? "";
  const checkOut = request.nextUrl.searchParams.get("checkOut") ?? "";

  if (!ISO_DATE_RE.test(checkIn) || !ISO_DATE_RE.test(checkOut)) {
    return NextResponse.json(
      { error: "Valid checkIn and checkOut dates (YYYY-MM-DD) are required." },
      { status: 400 }
    );
  }

  if (checkOut <= checkIn) {
    return NextResponse.json(
      { error: "Check-out date must be after check-in date." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase.rpc("get_room_availability", {
    p_check_in: checkIn,
    p_check_out: checkOut,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch live room availability." },
      { status: 500 }
    );
  }

  const tiers = ((data ?? []) as RoomAvailability[]).map((row) => ({
    slug: row.slug,
    category: row.category,
    price_per_night: Number(row.price_per_night),
    max_guests: Number(row.max_guests),
    size_sqft: Number(row.size_sqft),
    bed_type: row.bed_type,
    total_rooms: Number(row.total_rooms),
    available_rooms: Number(row.available_rooms),
  }));

  return NextResponse.json({ checkIn, checkOut, tiers });
}
