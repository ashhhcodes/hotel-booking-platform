"use client";

import { useState, useEffect, useMemo, useCallback, type FormEvent } from "react";
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Unlock,
  UtensilsCrossed,
  Wrench,
  X,
} from "lucide-react";
import {
  supabase,
  type BookingStatus,
  type Inquiry,
  type MealPlan,
  type MenuItem,
  type MenuMealPeriod,
  type Room,
  type RoomStatus,
  type TableReservation,
  type TableReservationStatus,
} from "@/lib/supabase";

const DEMO_PIN = "2026";
const SESSION_KEY = "aurelia_admin_unlocked";

interface AdminBookingRow {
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
  rooms: {
    room_number: string;
    category: string;
    floor: number;
  } | null;
}

type AdminTab = "rack" | "reservations" | "menu" | "inquiries";

const FLOOR_GROUPS = [
  { floor: 1, title: "Floor 01 · Standard Heritage (101–112)" },
  { floor: 2, title: "Floor 02 · Deluxe Garden (201–212)" },
  { floor: 3, title: "Floor 03 · Executive Balcony (301–310)" },
  { floor: 4, title: "Floor 04 · Royal Suite (401–406)" },
];

const MEAL_PLAN_LABELS: Record<MealPlan, string> = {
  room_only: "Room Only",
  breakfast: "Breakfast",
  half_board: "Half Board",
  full_board: "Full Board",
};

const BOOKING_STATUS_STYLES: Record<BookingStatus, string> = {
  confirmed: "border-[#1B3022]/30 bg-[#F2EDE4] text-[#1B3022]",
  checked_in: "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]",
  checked_out: "border-[#E5DFD5] bg-[#FAF8F5] text-[#6E6A63]",
  cancelled: "border-[#9B2C2C]/35 bg-[#FDF2F2] text-[#9B2C2C]",
};

const TABLE_STATUS_STYLES: Record<TableReservationStatus, string> = {
  confirmed: "border-[#1B3022]/30 bg-[#F2EDE4] text-[#1B3022]",
  seated: "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]",
  cancelled: "border-[#9B2C2C]/35 bg-[#FDF2F2] text-[#9B2C2C]",
};

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AdminDashboardClient() {
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [checkingSession, setCheckingSession] = useState<boolean>(true);
  const [pinInput, setPinInput] = useState<string>("");
  const [pinError, setPinError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("rack");
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Core data tables
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<AdminBookingRow[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tableReservations, setTableReservations] = useState<
    TableReservation[]
  >([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  // Tab 1: Room Rack Inspector
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [togglingRoomId, setTogglingRoomId] = useState<string | null>(null);

  // Tab 2: Reservations Filters
  const [resSearch, setResSearch] = useState<string>("");
  const [resStatusFilter, setResStatusFilter] = useState<
    "all" | BookingStatus
  >("all");
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(
    null
  );

  // Tab 3: Restaurant Menu CMS
  const [menuPeriodFilter, setMenuPeriodFilter] = useState<
    "all" | MenuMealPeriod
  >("all");
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [savingMenuId, setSavingMenuId] = useState<string | null>(null);

  const [newDishName, setNewDishName] = useState("");
  const [newDishDesc, setNewDishDesc] = useState("");
  const [newDishPeriod, setNewDishPeriod] =
    useState<MenuMealPeriod>("dinner");
  const [newDishCourse, setNewDishCourse] = useState("Mains");
  const [newDishPrice, setNewDishPrice] = useState("650");
  const [newDishVeg, setNewDishVeg] = useState(true);
  const [newDishSignature, setNewDishSignature] = useState(false);
  const [addingDish, setAddingDish] = useState(false);

  // Tab 4: Table Reservations & Inquiries
  const [updatingTableId, setUpdatingTableId] = useState<string | null>(null);
  const [inquiryTypeFilter, setInquiryTypeFilter] = useState<
    "all" | "event" | "contact"
  >("all");

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(SESSION_KEY);
      if (saved === "1") {
        setUnlocked(true);
      }
    } catch {
      // ignore storage errors
    } finally {
      setCheckingSession(false);
    }
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    setActionError(null);

    const [roomsRes, bookingsRes, menuRes, tablesRes, inquiriesRes] =
      await Promise.all([
        supabase
          .from("rooms")
          .select("*")
          .order("room_number", { ascending: true }),
        supabase
          .from("bookings")
          .select("*, rooms ( room_number, category, floor )")
          .order("created_at", { ascending: false }),
        supabase
          .from("menu_items")
          .select("*")
          .order("meal_period", { ascending: true })
          .order("course", { ascending: true })
          .order("name", { ascending: true }),
        supabase
          .from("table_reservations")
          .select("*")
          .order("reservation_date", { ascending: true })
          .order("created_at", { ascending: false }),
        supabase
          .from("inquiries")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

    const firstErr =
      roomsRes.error ||
      bookingsRes.error ||
      menuRes.error ||
      tablesRes.error ||
      inquiriesRes.error;

    if (firstErr) {
      setActionError(firstErr.message || "Failed to load hotel operations data.");
    }

    const loadedRooms = (roomsRes.data ?? []) as Room[];
    const loadedBookings = (bookingsRes.data ?? []) as AdminBookingRow[];
    const loadedMenu = (menuRes.data ?? []) as MenuItem[];
    const loadedTables = (tablesRes.data ?? []) as TableReservation[];
    const loadedInquiries = (inquiriesRes.data ?? []) as Inquiry[];

    setRooms(loadedRooms);
    setBookings(loadedBookings);
    setMenuItems(loadedMenu);
    setTableReservations(loadedTables);
    setInquiries(loadedInquiries);

    const initialPrices: Record<string, string> = {};
    for (const item of loadedMenu) {
      initialPrices[item.id] = String(item.price);
    }
    setPriceEdits(initialPrices);

    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadAllData();
    }
  }, [unlocked, loadAllData]);

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEMO_PIN) {
      setPinError(null);
      setUnlocked(true);
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore
      }
    } else {
      setPinError("Incorrect PIN. Use Demo PIN 2026 to inspect the Staff Control Panel.");
    }
  };

  const handleAutoFillDemoPin = () => {
    setPinInput(DEMO_PIN);
    setPinError(null);
    setUnlocked(true);
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore
    }
  };

  const handleLockPanel = () => {
    setUnlocked(false);
    setPinInput("");
    setSelectedRoomId(null);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const today = getTodayIso();

  // Map each room_id to active bookings (confirmed or checked_in with check_out >= today)
  const activeBookingsByRoom = useMemo(() => {
    const map = new Map<string, AdminBookingRow[]>();
    for (const b of bookings) {
      if (
        (b.status === "confirmed" || b.status === "checked_in") &&
        b.check_out >= today
      ) {
        const list = map.get(b.room_id) ?? [];
        list.push(b);
        map.set(b.room_id, list);
      }
    }
    for (const [roomId, list] of map.entries()) {
      list.sort((a, b) => {
        if (a.status === "checked_in" && b.status !== "checked_in") return -1;
        if (b.status === "checked_in" && a.status !== "checked_in") return 1;
        return a.check_in.localeCompare(b.check_in);
      });
      map.set(roomId, list);
    }
    return map;
  }, [bookings, today]);

  // KPIs
  const kpis = useMemo(() => {
    const totalRooms = rooms.length || 40;
    const maintenanceRooms = rooms.filter(
      (r) => r.status === "maintenance"
    ).length;
    const occupiedRooms = rooms.filter((r) =>
      activeBookingsByRoom.has(r.id)
    ).length;
    const occupancyPct = Math.round((occupiedRooms / totalRooms) * 100);
    const activeRevenue = bookings
      .filter((b) => b.status === "confirmed" || b.status === "checked_in")
      .reduce((sum, b) => sum + (b.total_amount ?? 0), 0);

    return {
      totalRooms,
      occupiedRooms,
      occupancyPct,
      maintenanceRooms,
      activeRevenue,
      tablesCount: tableReservations.length,
      inquiriesCount: inquiries.length,
    };
  }, [rooms, activeBookingsByRoom, bookings, tableReservations, inquiries]);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId]
  );

  // Actions
  const handleToggleMaintenance = async (room: Room) => {
    const nextStatus: RoomStatus =
      room.status === "maintenance" ? "available" : "maintenance";
    setTogglingRoomId(room.id);
    setActionError(null);
    setActionBanner(null);

    const { error } = await supabase
      .from("rooms")
      .update({ status: nextStatus })
      .eq("id", room.id);

    setTogglingRoomId(null);

    if (error) {
      setActionError(error.message || "Failed to update room status.");
      return;
    }

    setRooms((prev) =>
      prev.map((r) => (r.id === room.id ? { ...r, status: nextStatus } : r))
    );
    setActionBanner(
      `Room ${room.room_number} marked as ${
        nextStatus === "maintenance" ? "Maintenance" : "Available"
      }.`
    );
  };

  const handleBookingStatusChange = async (
    booking: AdminBookingRow,
    nextStatus: BookingStatus
  ) => {
    setUpdatingBookingId(booking.id);
    setActionError(null);
    setActionBanner(null);

    const { error } = await supabase
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", booking.id);

    setUpdatingBookingId(null);

    if (error) {
      setActionError(error.message || "Failed to update booking status.");
      return;
    }

    setBookings((prev) =>
      prev.map((b) => (b.id === booking.id ? { ...b, status: nextStatus } : b))
    );
    setActionBanner(
      `Reservation ${booking.booking_ref} updated to ${nextStatus.replace(
        "_",
        " "
      )}.`
    );
  };

  const handleToggleDishAvailability = async (dish: MenuItem) => {
    const nextAvailable = !dish.is_available;
    setSavingMenuId(dish.id);
    setActionError(null);

    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: nextAvailable })
      .eq("id", dish.id);

    setSavingMenuId(null);

    if (error) {
      setActionError(error.message || "Failed to update dish stock.");
      return;
    }

    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === dish.id ? { ...m, is_available: nextAvailable } : m
      )
    );
    setActionBanner(
      `${dish.name} marked as ${nextAvailable ? "In Stock" : "Sold Out"}.`
    );
  };

  const handleSaveDishPrice = async (dish: MenuItem) => {
    const parsedPrice = Number(priceEdits[dish.id]);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setActionError("Dish price must be a positive number in INR.");
      return;
    }

    setSavingMenuId(dish.id);
    setActionError(null);

    const { error } = await supabase
      .from("menu_items")
      .update({ price: Math.round(parsedPrice) })
      .eq("id", dish.id);

    setSavingMenuId(null);

    if (error) {
      setActionError(error.message || "Failed to update dish price.");
      return;
    }

    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === dish.id ? { ...m, price: Math.round(parsedPrice) } : m
      )
    );
    setActionBanner(
      `Updated ${dish.name} price to ₹${Math.round(parsedPrice).toLocaleString(
        "en-IN"
      )}.`
    );
  };

  const handleAddDish = async (e: FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionBanner(null);

    const parsedPrice = Number(newDishPrice);
    if (
      !newDishName.trim() ||
      !newDishDesc.trim() ||
      !newDishCourse.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0
    ) {
      setActionError(
        "Please provide dish name, description, course, and a valid positive price."
      );
      return;
    }

    setAddingDish(true);

    const { data, error } = await supabase
      .from("menu_items")
      .insert([
        {
          name: newDishName.trim(),
          description: newDishDesc.trim(),
          meal_period: newDishPeriod,
          course: newDishCourse.trim(),
          price: Math.round(parsedPrice),
          is_veg: newDishVeg,
          is_signature: newDishSignature,
          is_available: true,
        },
      ])
      .select()
      .single();

    setAddingDish(false);

    if (error || !data) {
      setActionError(error?.message || "Failed to add new dish.");
      return;
    }

    const created = data as MenuItem;
    setMenuItems((prev) => [created, ...prev]);
    setPriceEdits((prev) => ({ ...prev, [created.id]: String(created.price) }));
    setNewDishName("");
    setNewDishDesc("");
    setNewDishSignature(false);
    setActionBanner(`Added "${created.name}" to ${created.meal_period} menu.`);
  };

  const handleTableStatusChange = async (
    reservation: TableReservation,
    nextStatus: TableReservationStatus
  ) => {
    setUpdatingTableId(reservation.id);
    setActionError(null);

    const { error } = await supabase
      .from("table_reservations")
      .update({ status: nextStatus })
      .eq("id", reservation.id);

    setUpdatingTableId(null);

    if (error) {
      setActionError(error.message || "Failed to update table reservation.");
      return;
    }

    setTableReservations((prev) =>
      prev.map((t) =>
        t.id === reservation.id ? { ...t, status: nextStatus } : t
      )
    );
    setActionBanner(
      `Table booking for ${reservation.guest_name} updated to ${nextStatus}.`
    );
  };

  // Filtered Views
  const filteredBookings = useMemo(() => {
    const q = resSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (resStatusFilter !== "all" && b.status !== resStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        b.booking_ref.toLowerCase().includes(q) ||
        b.guest_name.toLowerCase().includes(q) ||
        b.guest_email.toLowerCase().includes(q) ||
        (b.rooms?.room_number ?? "").toLowerCase().includes(q)
      );
    });
  }, [bookings, resSearch, resStatusFilter]);

  const filteredMenuItems = useMemo(() => {
    if (menuPeriodFilter === "all") return menuItems;
    return menuItems.filter((item) => item.meal_period === menuPeriodFilter);
  }, [menuItems, menuPeriodFilter]);

  const filteredInquiries = useMemo(() => {
    if (inquiryTypeFilter === "all") return inquiries;
    return inquiries.filter((i) => i.inquiry_type === inquiryTypeFilter);
  }, [inquiries, inquiryTypeFilter]);

  if (checkingSession) {
    return (
      <div className="max-w-md mx-auto py-20">
        <div className="h-64 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm animate-pulse" />
      </div>
    );
  }

  // PIN GATE VIEW
  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto py-12 sm:py-20">
        <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-8 rounded-sm space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 mx-auto border border-[#E5DFD5] bg-[#F2EDE4] flex items-center justify-center rounded-sm">
              <Lock className="w-5 h-5 text-[#1B3022]" />
            </div>
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#B08D57]">
              Front Desk &amp; Management
            </p>
            <h1 className="font-serif text-3xl font-medium text-[#1C1B19]">
              Staff Control Panel
            </h1>
            <p className="text-xs text-[#6E6A63]">
              Enter the 4-digit staff PIN to access the 40-room rack, live
              reservations, menu CMS, and guest inquiries.
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="staff-pin"
                className="block text-[10px] font-mono tracking-[0.18em] uppercase text-[#6E6A63]"
              >
                Staff Access PIN
              </label>
              <input
                id="staff-pin"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                autoFocus
                className="mt-1.5 w-full px-4 py-3 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-lg tracking-[0.4em] text-center text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            {pinError && (
              <p className="text-xs font-mono text-[#9B2C2C] text-center">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5 text-[#B08D57]" />
              <span>Unlock Staff Panel</span>
            </button>
          </form>

          <div className="pt-4 border-t border-[#E5DFD5] space-y-2.5 text-center">
            <p className="text-[11px] font-mono text-[#6E6A63]">
              Portfolio Reviewer Access
            </p>
            <button
              type="button"
              onClick={handleAutoFillDemoPin}
              className="w-full py-2.5 border border-[#B08D57]/60 bg-[#FAF8F5] hover:bg-[#F2EDE4] text-[#1C1B19] text-xs font-mono uppercase tracking-[0.12em] rounded-sm transition-colors cursor-pointer"
            >
              Auto-Fill Demo PIN (2026)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // UNLOCKED STAFF CONTROL PANEL
  return (
    <div className="space-y-8">
      {/* Top Staff Header Bar */}
      <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 sm:p-6 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#B08D57]">
            Operations Console &middot; Live Supabase Sync
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            The Aurelia Grand — Staff Control Panel
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadAllData}
            disabled={loadingData}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#B08D57] text-xs font-mono uppercase tracking-[0.12em] text-[#1C1B19] rounded-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#B08D57] ${
                loadingData ? "animate-spin" : ""
              }`}
            />
            <span>{loadingData ? "Syncing..." : "Refresh Live Data"}</span>
          </button>

          <button
            type="button"
            onClick={handleLockPanel}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#1B3022] bg-[#1B3022] text-[#FAF8F5] hover:bg-[#264230] text-xs font-mono uppercase tracking-[0.12em] rounded-sm transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#B08D57]" />
            <span>Lock Panel</span>
          </button>
        </div>
      </div>

      {/* Live KPI Strip */}
      <section
        aria-label="Live Property KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 rounded-sm space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
            Occupied / Active Rooms
          </p>
          <div className="flex items-baseline justify-between">
            <p className="font-mono text-2xl font-semibold text-[#1B3022]">
              {kpis.occupiedRooms} / {kpis.totalRooms} Rooms
            </p>
            <span className="font-mono text-sm text-[#B08D57]">
              {kpis.occupancyPct}%
            </span>
          </div>
          <p className="text-[11px] text-[#6E6A63]">
            Checked-in or upcoming confirmed stays
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 rounded-sm space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
            Rooms Under Maintenance
          </p>
          <p className="font-mono text-2xl font-semibold text-[#1C1B19]">
            {kpis.maintenanceRooms}{" "}
            {kpis.maintenanceRooms === 1 ? "Room" : "Rooms"}
          </p>
          <p className="text-[11px] text-[#6E6A63]">
            Excluded from online booking allocation
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 rounded-sm space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
            Confirmed &amp; Active Revenue
          </p>
          <p className="font-mono text-2xl font-semibold text-[#1B3022]">
            ₹{kpis.activeRevenue.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#6E6A63]">
            Across confirmed &amp; checked-in folios
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 rounded-sm space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
            Dining Tables &amp; Inquiries
          </p>
          <p className="font-mono text-2xl font-semibold text-[#1C1B19]">
            {kpis.tablesCount + kpis.inquiriesCount} Total
          </p>
          <p className="font-mono text-[11px] text-[#6E6A63]">
            {kpis.tablesCount} tables &middot; {kpis.inquiriesCount} inquiries
          </p>
        </div>
      </section>

      {/* Feedback Banners */}
      {actionBanner && (
        <div className="p-3.5 bg-[#F2EDE4] border border-[#1B3022]/30 rounded-sm flex items-center justify-between gap-3 text-xs font-mono text-[#1B3022]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {actionBanner}
          </span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            aria-label="Dismiss notice"
            className="cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-3.5 bg-[#FDF2F2] border border-[#9B2C2C]/35 rounded-sm flex items-center justify-between gap-3 text-xs font-mono text-[#9B2C2C]">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {actionError}
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 Management Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Staff Control Panel Sections"
        className="grid grid-cols-2 lg:grid-cols-4 border border-[#E5DFD5] bg-[#FFFFFF] divide-y lg:divide-y-0 lg:divide-x divide-[#E5DFD5] rounded-sm"
      >
        {(
          [
            {
              id: "rack",
              label: "40-Room Live Rack",
              count: `${rooms.length} Rooms`,
              icon: Building2,
            },
            {
              id: "reservations",
              label: "Reservations Manager",
              count: `${bookings.length} Folios`,
              icon: KeyRound,
            },
            {
              id: "menu",
              label: "Restaurant Menu CMS",
              count: `${menuItems.length} Plates`,
              icon: UtensilsCrossed,
            },
            {
              id: "inquiries",
              label: "Tables & Inquiries",
              count: `${tableReservations.length + inquiries.length} Logs`,
              icon: Mail,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`p-4 text-left transition-colors cursor-pointer ${
                active
                  ? "bg-[#1B3022] text-[#FAF8F5]"
                  : "bg-[#FFFFFF] text-[#1C1B19] hover:bg-[#F2EDE4]/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon
                  className={`w-4 h-4 ${
                    active ? "text-[#B08D57]" : "text-[#6E6A63]"
                  }`}
                />
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                    active ? "text-[#B08D57]" : "text-[#6E6A63]"
                  }`}
                >
                  {tab.count}
                </span>
              </div>
              <p className="mt-2 font-serif text-lg font-medium">
                {tab.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: 40-ROOM LIVE RACK GRID */}
      {/* =================================================================== */}
      {activeTab === "rack" && (
        <section className="space-y-8">
          {/* Legend + Inspector */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FFFFFF] border border-[#E5DFD5] px-5 py-3.5 rounded-sm text-xs font-mono">
            <div className="flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 border border-[#E5DFD5] bg-[#FFFFFF]" />
                Available
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 border border-[#1B3022] bg-[#1B3022]" />
                Occupied / Reserved
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 border border-[#B08D57] bg-[#F2EDE4]" />
                Maintenance
              </span>
            </div>
            <span className="text-[#6E6A63]">
              Click any room tile to inspect booking or toggle maintenance
            </span>
          </div>

          {/* Room Detail & Action Drawer */}
          {selectedRoom && (
            <div className="bg-[#FFFFFF] border-2 border-[#B08D57] p-6 rounded-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5DFD5]">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B08D57]">
                    Room Inspector &middot; Floor 0{selectedRoom.floor}
                  </p>
                  <h2 className="font-serif text-3xl font-medium text-[#1C1B19]">
                    Room {selectedRoom.room_number} &mdash;{" "}
                    {selectedRoom.category}
                  </h2>
                  <p className="font-mono text-xs text-[#6E6A63] mt-1">
                    {selectedRoom.bed_type} &middot; {selectedRoom.size_sqft}{" "}
                    sq. ft. &middot; ₹
                    {selectedRoom.price_per_night.toLocaleString("en-IN")}/night
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={togglingRoomId === selectedRoom.id}
                    onClick={() => handleToggleMaintenance(selectedRoom)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em] rounded-sm border transition-colors cursor-pointer disabled:opacity-60 ${
                      selectedRoom.status === "maintenance"
                        ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                        : "border-[#B08D57] bg-[#F2EDE4] text-[#1C1B19] hover:bg-[#B08D57]/20"
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>
                      {togglingRoomId === selectedRoom.id
                        ? "Updating..."
                        : selectedRoom.status === "maintenance"
                        ? "Return to Available"
                        : "Set Maintenance Mode"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRoomId(null)}
                    aria-label="Close room inspector"
                    className="w-9 h-9 border border-[#E5DFD5] flex items-center justify-center rounded-sm text-[#6E6A63] hover:text-[#1C1B19] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {(() => {
                const roomBookings =
                  activeBookingsByRoom.get(selectedRoom.id) ?? [];
                if (roomBookings.length === 0) {
                  return (
                    <p className="text-sm text-[#6E6A63]">
                      No active or upcoming confirmed reservations currently
                      assigned to Room {selectedRoom.room_number}.
                    </p>
                  );
                }
                return (
                  <div className="space-y-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">
                      Active &amp; Upcoming Stays Assigned
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {roomBookings.map((b) => (
                        <div
                          key={b.id}
                          className="p-4 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold text-[#1B3022]">
                              {b.booking_ref}
                            </span>
                            <span
                              className={`px-2 py-0.5 border text-[10px] font-mono uppercase rounded-sm ${
                                BOOKING_STATUS_STYLES[b.status]
                              }`}
                            >
                              {b.status.replace("_", " ")}
                            </span>
                          </div>
                          <p className="font-medium text-sm text-[#1C1B19]">
                            {b.guest_name}
                          </p>
                          <p className="font-mono text-[#6E6A63]">
                            {b.check_in} &rarr; {b.check_out} &middot; ₹
                            {b.total_amount.toLocaleString("en-IN")}
                          </p>
                          <p className="text-[#6E6A63]">
                            {b.guest_email} &middot; {b.guest_phone}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Floor-by-Floor 40-Room Grid */}
          <div className="space-y-8">
            {FLOOR_GROUPS.map((group) => {
              const floorRooms = rooms.filter((r) => r.floor === group.floor);
              return (
                <div key={group.floor} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-2">
                    <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
                      {group.title}
                    </h2>
                    <span className="font-mono text-xs text-[#6E6A63]">
                      {floorRooms.length} Rooms
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {floorRooms.map((room) => {
                      const activeList =
                        activeBookingsByRoom.get(room.id) ?? [];
                      const primaryBooking = activeList[0] ?? null;
                      const isMaintenance = room.status === "maintenance";
                      const isOccupied = Boolean(primaryBooking);
                      const isSelected = selectedRoomId === room.id;

                      let tileClasses =
                        "bg-[#FFFFFF] border-[#E5DFD5] text-[#1C1B19] hover:border-[#B08D57]";
                      if (isMaintenance) {
                        tileClasses =
                          "bg-[#F2EDE4] border-[#B08D57] text-[#6E6A63]";
                      } else if (isOccupied) {
                        tileClasses =
                          "bg-[#1B3022] border-[#1B3022] text-[#FAF8F5]";
                      }

                      return (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => setSelectedRoomId(room.id)}
                          className={`p-3.5 border rounded-sm text-left transition-all cursor-pointer flex flex-col justify-between min-h-[108px] ${tileClasses} ${
                            isSelected ? "ring-2 ring-[#B08D57]" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 w-full">
                            <span className="font-mono text-base font-semibold">
                              {room.room_number}
                            </span>
                            {isMaintenance ? (
                              <Wrench className="w-3.5 h-3.5 text-[#B08D57]" />
                            ) : isOccupied ? (
                              <span className="font-mono text-[10px] text-[#B08D57] uppercase">
                                {primaryBooking.status === "checked_in"
                                  ? "In-House"
                                  : "Booked"}
                              </span>
                            ) : (
                              <span className="font-mono text-[10px] text-[#6E6A63] uppercase">
                                Open
                              </span>
                            )}
                          </div>

                          <div className="mt-2 space-y-0.5 text-[11px] leading-tight">
                            {isMaintenance ? (
                              <p className="font-mono text-[10px] uppercase tracking-[0.08em]">
                                Maintenance
                              </p>
                            ) : primaryBooking ? (
                              <>
                                <p className="font-mono text-[10px] text-[#B08D57]">
                                  {primaryBooking.booking_ref}
                                </p>
                                <p className="font-medium truncate">
                                  {primaryBooking.guest_name}
                                </p>
                                <p className="font-mono text-[10px] text-[#FAF8F5]/75">
                                  {primaryBooking.check_in.slice(5)} &rarr;{" "}
                                  {primaryBooking.check_out.slice(5)}
                                </p>
                              </>
                            ) : (
                              <p className="text-[#6E6A63] truncate">
                                {room.category}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 2: RESERVATIONS MANAGER */}
      {/* =================================================================== */}
      {activeTab === "reservations" && (
        <section className="space-y-6">
          <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#6E6A63] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={resSearch}
                onChange={(e) => setResSearch(e.target.value)}
                placeholder="Search ref (AUR-...), guest name, email, or room #..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  "all",
                  "confirmed",
                  "checked_in",
                  "checked_out",
                  "cancelled",
                ] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setResStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-mono uppercase tracking-[0.1em] border rounded-sm cursor-pointer transition-colors ${
                    resStatusFilter === st
                      ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                      : "border-[#E5DFD5] bg-[#FAF8F5] text-[#1C1B19] hover:border-[#B08D57]"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EDE4] border-b border-[#E5DFD5] text-[10px] font-mono uppercase tracking-[0.14em] text-[#6E6A63]">
                  <th className="py-3.5 px-4 font-medium">Ref &amp; Room</th>
                  <th className="py-3.5 px-4 font-medium">Guest</th>
                  <th className="py-3.5 px-4 font-medium">Dates &amp; Plan</th>
                  <th className="py-3.5 px-4 font-medium">Total</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD5] text-sm">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-sm text-[#6E6A63]"
                    >
                      No reservations match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAF8F5]">
                      <td className="py-4 px-4 align-top">
                        <p className="font-mono font-semibold text-[#1B3022]">
                          {b.booking_ref}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#6E6A63]">
                          Room {b.rooms?.room_number ?? "—"} &middot;{" "}
                          {b.rooms?.category ?? ""}
                        </p>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <p className="font-medium text-[#1C1B19]">
                          {b.guest_name}
                        </p>
                        <p className="text-xs font-mono text-[#6E6A63]">
                          {b.guest_email}
                        </p>
                        <p className="text-xs font-mono text-[#6E6A63]">
                          {b.guest_phone}
                        </p>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <p className="font-mono text-xs text-[#1C1B19]">
                          {b.check_in} &rarr; {b.check_out}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6E6A63]">
                          {MEAL_PLAN_LABELS[b.meal_plan]} &middot;{" "}
                          {b.guests_count} Guests
                        </p>
                      </td>

                      <td className="py-4 px-4 align-top font-mono font-medium text-[#1C1B19]">
                        ₹{b.total_amount.toLocaleString("en-IN")}
                        {b.promo_code && (
                          <p className="text-[10px] text-[#B08D57]">
                            {b.promo_code}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top">
                        <span
                          className={`inline-block px-2.5 py-0.5 border text-[10px] font-mono uppercase tracking-[0.12em] rounded-sm ${
                            BOOKING_STATUS_STYLES[b.status]
                          }`}
                        >
                          {b.status.replace("_", " ")}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-top text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          {b.status === "confirmed" && (
                            <>
                              <button
                                type="button"
                                disabled={updatingBookingId === b.id}
                                onClick={() =>
                                  handleBookingStatusChange(b, "checked_in")
                                }
                                className="px-3 py-1.5 bg-[#1B3022] hover:bg-[#264230] text-[#FAF8F5] text-[11px] font-mono uppercase tracking-[0.1em] rounded-sm cursor-pointer disabled:opacity-50"
                              >
                                Check In
                              </button>
                              <button
                                type="button"
                                disabled={updatingBookingId === b.id}
                                onClick={() =>
                                  handleBookingStatusChange(b, "cancelled")
                                }
                                className="px-3 py-1.5 border border-[#9B2C2C]/35 text-[#9B2C2C] hover:bg-[#FDF2F2] text-[11px] font-mono uppercase tracking-[0.1em] rounded-sm cursor-pointer disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {b.status === "checked_in" && (
                            <button
                              type="button"
                              disabled={updatingBookingId === b.id}
                              onClick={() =>
                                handleBookingStatusChange(b, "checked_out")
                              }
                              className="px-3 py-1.5 border border-[#1B3022] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-[11px] font-mono uppercase tracking-[0.1em] rounded-sm cursor-pointer disabled:opacity-50"
                            >
                              Check Out
                            </button>
                          )}
                          {(b.status === "checked_out" ||
                            b.status === "cancelled") && (
                            <span className="text-xs font-mono text-[#6E6A63]">
                              Closed
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 3: RESTAURANT MENU CMS */}
      {/* =================================================================== */}
      {activeTab === "menu" && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Menu Items List */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-4 rounded-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(
                  ["all", "breakfast", "lunch", "dinner", "beverages"] as const
                ).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setMenuPeriodFilter(period)}
                    className={`px-3 py-1.5 text-xs font-mono uppercase tracking-[0.1em] border rounded-sm cursor-pointer ${
                      menuPeriodFilter === period
                        ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                        : "border-[#E5DFD5] bg-[#FAF8F5] text-[#1C1B19] hover:border-[#B08D57]"
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-[#6E6A63]">
                {filteredMenuItems.length} Dishes
              </span>
            </div>

            <div className="space-y-3">
              {filteredMenuItems.map((dish) => (
                <div
                  key={dish.id}
                  className={`p-5 border rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    dish.is_available
                      ? "bg-[#FFFFFF] border-[#E5DFD5]"
                      : "bg-[#F2EDE4]/70 border-[#E5DFD5]"
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`w-3 h-3 border flex items-center justify-center ${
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
                      <h3 className="font-serif text-xl font-medium text-[#1C1B19]">
                        {dish.name}
                      </h3>
                      <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#FAF8F5] border border-[#E5DFD5] text-[#6E6A63] rounded-sm">
                        {dish.meal_period} &middot; {dish.course}
                      </span>
                      {dish.is_signature && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#B08D57]">
                          <Sparkles className="w-3 h-3" />
                          Signature
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E6A63] leading-relaxed">
                      {dish.description}
                    </p>
                  </div>

                  {/* Inline Price Edit + Stock Toggle */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <div className="flex items-center border border-[#E5DFD5] bg-[#FAF8F5] rounded-sm overflow-hidden">
                      <span className="px-2 font-mono text-xs text-[#6E6A63]">
                        ₹
                      </span>
                      <input
                        type="number"
                        min={1}
                        aria-label={`Price for ${dish.name}`}
                        value={priceEdits[dish.id] ?? String(dish.price)}
                        onChange={(e) =>
                          setPriceEdits((prev) => ({
                            ...prev,
                            [dish.id]: e.target.value,
                          }))
                        }
                        className="w-20 py-1.5 pr-2 bg-transparent font-mono text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingMenuId === dish.id}
                        onClick={() => handleSaveDishPrice(dish)}
                        className="px-2.5 py-1.5 bg-[#F2EDE4] border-l border-[#E5DFD5] hover:bg-[#1B3022] hover:text-[#FAF8F5] text-[10px] font-mono uppercase cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={savingMenuId === dish.id}
                      onClick={() => handleToggleDishAvailability(dish)}
                      className={`px-3 py-1.5 border text-[11px] font-mono uppercase tracking-[0.1em] rounded-sm cursor-pointer transition-colors ${
                        dish.is_available
                          ? "border-[#1B3022]/30 bg-[#F2EDE4] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5]"
                          : "border-[#9B2C2C]/35 bg-[#FDF2F2] text-[#9B2C2C]"
                      }`}
                    >
                      {dish.is_available ? "In Stock" : "Sold Out"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 4 Columns: Add New Dish Form */}
          <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5DFD5] p-6 rounded-sm space-y-4">
            <div className="pb-3 border-b border-[#E5DFD5]">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#B08D57]">
                Menu CMS
              </p>
              <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
                Add New Dish
              </h2>
            </div>

            <form onSubmit={handleAddDish} className="space-y-3.5">
              <div>
                <label
                  htmlFor="new-dish-name"
                  className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#6E6A63]"
                >
                  Dish Name *
                </label>
                <input
                  id="new-dish-name"
                  type="text"
                  required
                  value={newDishName}
                  onChange={(e) => setNewDishName(e.target.value)}
                  placeholder="Malabar Jackfruit Roast"
                  className="mt-1 w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                />
              </div>

              <div>
                <label
                  htmlFor="new-dish-desc"
                  className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#6E6A63]"
                >
                  Description *
                </label>
                <textarea
                  id="new-dish-desc"
                  rows={2}
                  required
                  value={newDishDesc}
                  onChange={(e) => setNewDishDesc(e.target.value)}
                  placeholder="Slow-caramelized tender jackfruit with curry leaves and cracked Tellicherry pepper."
                  className="mt-1 w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-dish-period"
                    className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#6E6A63]"
                  >
                    Meal Period *
                  </label>
                  <select
                    id="new-dish-period"
                    value={newDishPeriod}
                    onChange={(e) =>
                      setNewDishPeriod(e.target.value as MenuMealPeriod)
                    }
                    className="mt-1 w-full px-2.5 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-xs text-[#1C1B19]"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="beverages">Beverages &amp; Desserts</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="new-dish-price"
                    className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#6E6A63]"
                  >
                    Price (₹) *
                  </label>
                  <input
                    id="new-dish-price"
                    type="number"
                    min={1}
                    required
                    value={newDishPrice}
                    onChange={(e) => setNewDishPrice(e.target.value)}
                    className="mt-1 w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-xs text-[#1C1B19]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-dish-course"
                  className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#6E6A63]"
                >
                  Course *
                </label>
                <input
                  id="new-dish-course"
                  type="text"
                  required
                  value={newDishCourse}
                  onChange={(e) => setNewDishCourse(e.target.value)}
                  placeholder="Starters, Mains, Desserts..."
                  className="mt-1 w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19]"
                />
              </div>

              <div className="flex items-center gap-5 pt-1 text-xs text-[#1C1B19]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newDishVeg}
                    onChange={(e) => setNewDishVeg(e.target.checked)}
                    className="accent-[#1B3022]"
                  />
                  <span>Vegetarian</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newDishSignature}
                    onChange={(e) => setNewDishSignature(e.target.checked)}
                    className="accent-[#1B3022]"
                  />
                  <span>Chef&apos;s Signature</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={addingDish}
                className="w-full py-3 bg-[#1B3022] hover:bg-[#264230] disabled:opacity-60 text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#B08D57]" />
                <span>{addingDish ? "Publishing..." : "Publish to Live Menu"}</span>
              </button>
            </form>
          </aside>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 4: DINING TABLES & INQUIRIES */}
      {/* =================================================================== */}
      {activeTab === "inquiries" && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Courtyard Table Reservations */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-2">
              <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
                Courtyard Table Reservations
              </h2>
              <span className="font-mono text-xs text-[#6E6A63]">
                {tableReservations.length} Bookings
              </span>
            </div>

            {tableReservations.length === 0 ? (
              <div className="p-8 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm text-center text-sm text-[#6E6A63]">
                No table reservations recorded yet. Bookings made on /dining
                appear here immediately.
              </div>
            ) : (
              <div className="space-y-3">
                {tableReservations.map((t) => (
                  <article
                    key={t.id}
                    className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 rounded-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl font-medium text-[#1C1B19]">
                          {t.guest_name}
                        </p>
                        <p className="font-mono text-xs text-[#6E6A63]">
                          {t.guest_email} &middot; {t.guest_phone}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 border text-[10px] font-mono uppercase rounded-sm ${
                          TABLE_STATUS_STYLES[t.status]
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#1B3022] pt-2 border-t border-[#E5DFD5]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
                        {t.reservation_date}
                      </span>
                      <span className="uppercase">{t.meal_period}</span>
                      <span>{t.party_size} Guests</span>
                    </div>

                    {t.special_requests && (
                      <p className="text-xs text-[#6E6A63] italic">
                        Note: {t.special_requests}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {(["confirmed", "seated", "cancelled"] as const).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={
                              updatingTableId === t.id || t.status === st
                            }
                            onClick={() => handleTableStatusChange(t, st)}
                            className={`px-3 py-1 border text-[10px] font-mono uppercase tracking-[0.1em] rounded-sm cursor-pointer disabled:opacity-45 ${
                              t.status === st
                                ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                                : "border-[#E5DFD5] bg-[#FAF8F5] text-[#1C1B19] hover:border-[#B08D57]"
                            }`}
                          >
                            {st}
                          </button>
                        )
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Event & Contact Inquiries */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DFD5] pb-2">
              <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
                Event &amp; Contact Inquiries
              </h2>
              <div className="flex gap-1.5">
                {(["all", "event", "contact"] as const).map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setInquiryTypeFilter(tp)}
                    className={`px-2.5 py-1 border text-[10px] font-mono uppercase rounded-sm cursor-pointer ${
                      inquiryTypeFilter === tp
                        ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                        : "border-[#E5DFD5] bg-[#FFFFFF] text-[#6E6A63]"
                    }`}
                  >
                    {tp}
                  </button>
                ))}
              </div>
            </div>

            {filteredInquiries.length === 0 ? (
              <div className="p-8 bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm text-center text-sm text-[#6E6A63]">
                No inquiries logged yet. Submissions from /events and /contact
                appear here automatically.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredInquiries.map((inq) => (
                  <article
                    key={inq.id}
                    className="bg-[#FFFFFF] border border-[#E5DFD5] p-5 rounded-sm space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 border text-[10px] font-mono uppercase tracking-[0.12em] rounded-sm mb-1.5 ${
                            inq.inquiry_type === "event"
                              ? "border-[#B08D57] bg-[#F2EDE4] text-[#1C1B19]"
                              : "border-[#E5DFD5] bg-[#FAF8F5] text-[#6E6A63]"
                          }`}
                        >
                          {inq.inquiry_type}
                        </span>
                        <h3 className="font-serif text-xl font-medium text-[#1C1B19]">
                          {inq.subject}
                        </h3>
                      </div>
                      <span className="font-mono text-[10px] text-[#6E6A63] shrink-0">
                        {inq.created_at.slice(0, 10)}
                      </span>
                    </div>

                    <p className="text-xs font-mono text-[#6E6A63]">
                      {inq.name} &middot; {inq.email} &middot; {inq.phone}
                    </p>

                    {inq.inquiry_type === "event" &&
                      (inq.event_date || inq.guest_count) && (
                        <p className="text-xs font-mono text-[#1B3022]">
                          Event Date: {inq.event_date ?? "TBD"} &middot;{" "}
                          {inq.guest_count ?? "—"} Pax
                        </p>
                      )}

                    <p className="text-sm text-[#1C1B19] leading-relaxed pt-2 border-t border-[#E5DFD5]">
                      {inq.message}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
