"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Lock } from "lucide-react";

const PRIMARY_LINKS = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/rooms" },
  { label: "Dining", href: "/dining" },
  { label: "Facilities", href: "/facilities" },
  { label: "Experiences", href: "/experiences" },
  { label: "Events", href: "/events" },
];

const SECONDARY_LINKS = [
  { label: "Gallery", href: "/gallery" },
  { label: "Offers", href: "/offers" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "My Bookings", href: "/bookings" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5DFD5]">
      {/* Upper Editorial Utility Bar */}
      <div className="hidden lg:block border-b border-[#E5DFD5] bg-[#F2EDE4]/70">
        <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between text-[11px] tracking-[0.14em] uppercase text-[#6E6A63]">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[#1C1B19]">EST. 1928</span>
            <span className="h-3 w-px bg-[#E5DFD5]" aria-hidden="true" />
            <span>40 Numbered Residences &amp; Courtyard Table</span>
          </div>

          <nav aria-label="Guest Services" className="flex items-center gap-5">
            {SECONDARY_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors hover:text-[#1C1B19] ${
                  isActive(item.href)
                    ? "text-[#1B3022] font-semibold underline decoration-[#B08D57] underline-offset-4"
                    : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
            <span className="h-3 w-px bg-[#E5DFD5]" aria-hidden="true" />
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 transition-colors hover:text-[#1B3022] ${
                isActive("/admin")
                  ? "text-[#1B3022] font-semibold"
                  : "text-[#6E6A63]"
              }`}
            >
              <Lock className="w-3 h-3 text-[#B08D57]" />
              <span>Staff Panel</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Architectural Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="group flex flex-col leading-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-[0.16em] uppercase text-[#1C1B19] group-hover:text-[#1B3022] transition-colors">
            The Aurelia Grand
          </span>
          <span className="mt-1 text-[10px] font-mono tracking-[0.26em] uppercase text-[#B08D57]">
            Heritage Wing · Courtyard Dining
          </span>
        </Link>

        {/* Primary Desktop Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {PRIMARY_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors ${
                  active
                    ? "text-[#1B3022]"
                    : "text-[#6E6A63] hover:text-[#1C1B19]"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#B08D57]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/rooms"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#1B3022] text-[#FAF8F5] text-xs font-medium tracking-[0.14em] uppercase rounded-sm hover:bg-[#264230] transition-colors border border-[#1B3022]"
          >
            Reserve Stay
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[#E5DFD5] bg-[#FFFFFF] text-[#1C1B19] rounded-sm hover:border-[#B08D57] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5DFD5] bg-[#FAF8F5]">
          <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
            <div>
              <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#B08D57] mb-3">
                Explore the Estate
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PRIMARY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2.5 text-xs tracking-[0.12em] uppercase border rounded-sm transition-colors ${
                      isActive(item.href)
                        ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                        : "border-[#E5DFD5] bg-[#FFFFFF] text-[#1C1B19] hover:border-[#B08D57]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#6E6A63] mb-3">
                Guest Directory
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SECONDARY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2.5 text-xs tracking-[0.12em] uppercase border rounded-sm transition-colors ${
                      isActive(item.href)
                        ? "border-[#1B3022] bg-[#F2EDE4] text-[#1B3022] font-semibold"
                        : "border-[#E5DFD5] bg-[#FFFFFF] text-[#6E6A63] hover:text-[#1C1B19]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-xs tracking-[0.12em] uppercase border border-[#E5DFD5] bg-[#F2EDE4] text-[#1C1B19] rounded-sm inline-flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-[#B08D57]" />
                  <span>Staff Panel</span>
                </Link>
              </div>
            </div>

            <Link
              href="/rooms"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center py-3 bg-[#1B3022] text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm"
            >
              Check Room Availability
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
