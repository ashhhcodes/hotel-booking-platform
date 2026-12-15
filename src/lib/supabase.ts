import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type RoomSlug =
  | "standard-heritage"
  | "deluxe-garden"
  | "executive-balcony"
  | "royal-suite";

export type RoomCategory =
  | "Standard Heritage"
  | "Deluxe Garden"
  | "Executive Balcony"
  | "Royal Suite";

export type RoomStatus = "available" | "maintenance";

export interface Room {
  id: string;
  room_number: string;
  floor: number;
  category: RoomCategory | string;
  slug: RoomSlug | string;
  price_per_night: number;
  max_guests: number;
  size_sqft: number;
  bed_type: string;
  status: RoomStatus;
  description: string;
  amenities: string[];
  image_url: string;
}

export type MealPlan = "room_only" | "breakfast" | "half_board" | "full_board";

export type BookingStatus =
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export interface Booking {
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
}

export type MenuMealPeriod = "breakfast" | "lunch" | "dinner" | "beverages";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  meal_period: MenuMealPeriod;
  course: string;
  price: number;
  is_veg: boolean;
  is_signature: boolean;
  is_available: boolean;
  created_at: string;
}

export type DiningMealPeriod = "breakfast" | "lunch" | "dinner";
export type TableReservationStatus = "confirmed" | "seated" | "cancelled";

export interface TableReservation {
  id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  reservation_date: string;
  meal_period: DiningMealPeriod;
  party_size: number;
  special_requests: string | null;
  status: TableReservationStatus;
  created_at: string;
}

export type InquiryType = "contact" | "event";

export interface Inquiry {
  id: string;
  inquiry_type: InquiryType;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  event_date: string | null;
  guest_count: number | null;
  created_at: string;
}

export interface RoomAvailability {
  slug: RoomSlug | string;
  category: RoomCategory | string;
  price_per_night: number;
  max_guests: number;
  size_sqft: number;
  bed_type: string;
  total_rooms: number;
  available_rooms: number;
}

export interface CreateHotelBookingResult {
  booking_id: string;
  booking_ref: string;
  room_number: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "[supabase] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Database queries will fail until configured."
  );
}

export const supabase: SupabaseClient = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key"
);
