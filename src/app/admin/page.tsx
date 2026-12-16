import type { Metadata } from "next";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Staff Control Panel",
  description:
    "Operations console for managing the 40-room rack, live reservations, Restaurant Menu CMS, dining tables, and guest inquiries.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19] min-h-[75vh]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <AdminDashboardClient />
      </section>
    </div>
  );
}
