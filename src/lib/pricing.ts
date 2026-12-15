import type { MealPlan } from "@/lib/supabase";

export interface MealPlanOption {
  id: MealPlan;
  label: string;
  pricePerNight: number;
  description: string;
}

export const MEAL_PLAN_OPTIONS: MealPlanOption[] = [
  {
    id: "room_only",
    label: "Room Only",
    pricePerNight: 0,
    description: "Accommodations with estate fiber, pool & studio access",
  },
  {
    id: "breakfast",
    label: "Breakfast Included",
    pricePerNight: 600,
    description: "Daily veranda breakfast service (7:00 AM – 10:30 AM)",
  },
  {
    id: "half_board",
    label: "Half Board",
    pricePerNight: 1400,
    description: "Daily breakfast plus candlelit Courtyard Dinner",
  },
  {
    id: "full_board",
    label: "Full Board",
    pricePerNight: 2100,
    description: "Breakfast, Courtyard Thali Lunch, and Dinner included",
  },
];

export const MEAL_PLAN_RATES: Record<MealPlan, number> = {
  room_only: 0,
  breakfast: 600,
  half_board: 1400,
  full_board: 2100,
};

export interface AddonOption {
  id: string;
  label: string;
  price: number;
  description: string;
}

export const ADDON_OPTIONS: AddonOption[] = [
  {
    id: "Airport Sedan Pickup",
    label: "Airport Sedan Pickup",
    price: 1200,
    description: "Chauffeur-driven executive sedan arrival transfer (one-way)",
  },
  {
    id: "60-Min Spa Session",
    label: "60-Min Spa Session",
    price: 2500,
    description: "Classical Abhyanga or restorative therapy at Prana Spa",
  },
];

export const ADDON_PRICES: Record<string, number> = {
  "Airport Sedan Pickup": 1200,
  "60-Min Spa Session": 2500,
};

export const PROMO_CODES = {
  DIRECT15: "DIRECT15",
  WEEKEND20: "WEEKEND20",
  DINEFREE: "DINEFREE",
} as const;

export const SPECIAL_REQUEST_PREFIX = "Request: ";

export function calculateNights(checkIn: string, checkOut: string): number {
  const [y1, m1, d1] = checkIn.split("-").map(Number);
  const [y2, m2, d2] = checkOut.split("-").map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 0;

  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  const diffDays = Math.round((utc2 - utc1) / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

export interface BookingPricingInput {
  pricePerNight: number;
  nights: number;
  mealPlan: MealPlan;
  addons: string[];
  promoCode?: string | null;
}

export interface BookingPricingResult {
  nights: number;
  baseRoomTotal: number;
  mealPlanRatePerNight: number;
  mealPlanTotal: number;
  addonsTotal: number;
  subtotal: number;
  discountAmount: number;
  appliedPromoCode: string | null;
  promoValid: boolean;
  promoMessage: string | null;
  totalAmount: number;
}

export function calculateBookingTotal({
  pricePerNight,
  nights,
  mealPlan,
  addons,
  promoCode,
}: BookingPricingInput): BookingPricingResult {
  const safeNights = Math.max(1, nights);
  const baseRoomTotal = pricePerNight * safeNights;
  const mealPlanRatePerNight = MEAL_PLAN_RATES[mealPlan] ?? 0;
  const mealPlanTotal = mealPlanRatePerNight * safeNights;

  const uniqueValidAddons = Array.from(
    new Set(addons.filter((item) => Object.hasOwn(ADDON_PRICES, item)))
  );
  const addonsTotal = uniqueValidAddons.reduce(
    (sum, item) => sum + (ADDON_PRICES[item] ?? 0),
    0
  );

  const subtotal = baseRoomTotal + mealPlanTotal + addonsTotal;

  const normalizedPromo = promoCode ? promoCode.trim().toUpperCase() : "";
  let discountAmount = 0;
  let appliedPromoCode: string | null = null;
  let promoValid = true;
  let promoMessage: string | null = null;

  if (normalizedPromo) {
    if (normalizedPromo === PROMO_CODES.DIRECT15) {
      discountAmount = Math.round(baseRoomTotal * 0.15);
      appliedPromoCode = PROMO_CODES.DIRECT15;
      promoMessage = "15% direct-booking savings applied on room tariff.";
    } else if (normalizedPromo === PROMO_CODES.WEEKEND20) {
      if (safeNights >= 2) {
        discountAmount = Math.round(baseRoomTotal * 0.2);
        appliedPromoCode = PROMO_CODES.WEEKEND20;
        promoMessage = "20% savings applied for 2+ nights on room tariff.";
      } else {
        promoValid = false;
        promoMessage = "WEEKEND20 requires a stay of at least 2 nights.";
      }
    } else if (normalizedPromo === PROMO_CODES.DINEFREE) {
      if (subtotal >= 4000) {
        discountAmount = 1500;
        appliedPromoCode = PROMO_CODES.DINEFREE;
        promoMessage = "Flat ₹1,500 dining privilege applied.";
      } else {
        promoValid = false;
        promoMessage = "DINEFREE requires a minimum subtotal of ₹4,000.";
      }
    } else {
      promoValid = false;
      promoMessage =
        "Unrecognized code. Active codes: DIRECT15, WEEKEND20, or DINEFREE.";
    }
  }

  const totalAmount = Math.max(0, subtotal - discountAmount);

  return {
    nights: safeNights,
    baseRoomTotal,
    mealPlanRatePerNight,
    mealPlanTotal,
    addonsTotal,
    subtotal,
    discountAmount,
    appliedPromoCode,
    promoValid,
    promoMessage,
    totalAmount,
  };
}
