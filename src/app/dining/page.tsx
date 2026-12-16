import type { Metadata } from "next";
import DiningClient from "@/components/DiningClient";
import { supabase, type MenuItem, type MenuMealPeriod } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Courtyard Restaurant & Menus",
  description:
    "Explore Breakfast, Lunch, Dinner, and Beverage menus at The Courtyard Restaurant and reserve your table online.",
};

const VALID_PERIODS: MenuMealPeriod[] = [
  "breakfast",
  "lunch",
  "dinner",
  "beverages",
];

export default async function DiningPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const resolved = await searchParams;
  const initialPeriod: MenuMealPeriod = VALID_PERIODS.includes(
    resolved.period as MenuMealPeriod
  )
    ? (resolved.period as MenuMealPeriod)
    : "breakfast";

  const { data } = await supabase
    .from("menu_items")
    .select("*")
    .order("is_signature", { ascending: false })
    .order("course", { ascending: true })
    .order("name", { ascending: true });

  const menuItems = (data ?? []) as MenuItem[];

  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      {/* Header */}
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
                Farm-to-Table Courtyard Dining
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
                The Courtyard Restaurant
              </h1>
              <p className="text-base text-[#6E6A63] leading-relaxed max-w-2xl">
                Seasonal regional menus cooked over charcoal and stone, served
                beneath century-old frangipani trees across four daily services.
              </p>
            </div>

            <div className="lg:col-span-4 lg:text-right font-mono text-xs text-[#6E6A63] space-y-1">
              <p className="text-[#1C1B19] font-medium">
                {menuItems.length} Curated Plates &amp; Pours
              </p>
              <p>Prices in INR &middot; Taxes as applicable</p>
            </div>
          </div>
        </div>
      </section>

      {/* Menus & Table Booking */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <DiningClient menuItems={menuItems} initialPeriod={initialPeriod} />
      </section>
    </div>
  );
}
