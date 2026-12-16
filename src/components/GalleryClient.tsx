"use client";

import { useState, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

type GalleryCategory =
  | "All"
  | "Rooms & Suites"
  | "Dining & Bar"
  | "Architecture"
  | "Pool & Spa";

interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategory, "All">;
  title: string;
  caption: string;
  image: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g-1",
    category: "Architecture",
    title: "The 1928 West Colonnade",
    caption: "Restored sandstone arches framing the central frangipani courtyard.",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-2",
    category: "Rooms & Suites",
    title: "Royal Suite — Floor 04",
    caption: "Corner salon with hand-turned teak four-poster and panoramic terrace.",
    image:
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-3",
    category: "Dining & Bar",
    title: "Evening Service at The Courtyard",
    caption: "Candlelit open-air supper featuring 24-hour Dal Aurelia and seasonal grills.",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-4",
    category: "Pool & Spa",
    title: "22-Meter Heated Infinity Pool",
    caption: "Basalt-lined lap pool maintained at 28°C behind the garden wing.",
    image:
      "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-5",
    category: "Rooms & Suites",
    title: "Deluxe Garden Alcove",
    caption: "Second-floor sanctuary with cushioned reading daybed and courtyard light.",
    image:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-6",
    category: "Architecture",
    title: "Heritage Facade at Dusk",
    caption: "Lime-washed masonry illuminated along Colonnade Avenue.",
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-7",
    category: "Dining & Bar",
    title: "Morning Veranda Breakfast",
    caption: "Estate filter kaapi, fermented hoppers, and sourdough loaves.",
    image:
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-8",
    category: "Pool & Spa",
    title: "Prana Ayurvedic Suite",
    caption: "Quiet limestone therapy room for Abhyanga and steam rituals.",
    image:
      "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-9",
    category: "Rooms & Suites",
    title: "Executive Balcony Veranda",
    caption: "Private stone-balustraded balcony overlooking heritage treetops.",
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-10",
    category: "Architecture",
    title: "The Durbar Reception Hall",
    caption: "High-ceilinged pillared salon hosting weddings and chamber recitals.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-11",
    category: "Dining & Bar",
    title: "Courtyard Lunch Table",
    caption: "Charred seasonal small plates and regional thalis harvested daily.",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "g-12",
    category: "Rooms & Suites",
    title: "Standard Heritage Quarter",
    caption: "Quiet ground-floor chambers with solid teak joinery and rain showers.",
    image:
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1400&q=80",
  },
];

const CATEGORIES: GalleryCategory[] = [
  "All",
  "Rooms & Suites",
  "Dining & Bar",
  "Architecture",
  "Pool & Spa",
];

export default function GalleryClient() {
  const [selectedCategory, setSelectedCategory] =
    useState<GalleryCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (selectedCategory === "All") return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const activeItem =
    lightboxIndex !== null && visibleItems[lightboxIndex]
      ? visibleItems[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, visibleItems.length]);

  return (
    <div className="space-y-10">
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5DFD5]">
        <div
          role="tablist"
          aria-label="Gallery Categories"
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(category);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-2 text-xs tracking-[0.1em] uppercase border rounded-sm transition-colors cursor-pointer ${
                  active
                    ? "border-[#1B3022] bg-[#1B3022] text-[#FAF8F5]"
                    : "border-[#E5DFD5] bg-[#FFFFFF] text-[#1C1B19] hover:border-[#B08D57]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-[#6E6A63]">
          {visibleItems.length}{" "}
          {visibleItems.length === 1 ? "Photograph" : "Photographs"}
        </span>
      </div>

      {/* Editorial Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleItems.map((item, idx) => (
          <figure
            key={item.id}
            className="group bg-[#FFFFFF] border border-[#E5DFD5] rounded-sm overflow-hidden flex flex-col"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(idx)}
              aria-label={`Open ${item.title} in lightbox`}
              className="relative aspect-[4/3] bg-[#F2EDE4] overflow-hidden text-left cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute bottom-3 right-3 w-8 h-8 bg-[#FAF8F5]/90 border border-[#E5DFD5] flex items-center justify-center rounded-sm text-[#1C1B19] opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </button>
            <figcaption className="p-5 space-y-1.5">
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#B08D57]">
                {item.category}
              </p>
              <h2 className="font-serif text-xl font-medium text-[#1C1B19]">
                {item.title}
              </h2>
              <p className="text-xs text-[#6E6A63] leading-relaxed">
                {item.caption}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Accessible Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-[#1C1B19]/92 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5DFD5] bg-[#F2EDE4]">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#B08D57]">
                  {activeItem.category}
                </span>
                <span className="font-mono text-xs text-[#6E6A63]">
                  {lightboxIndex + 1} / {visibleItems.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="w-8 h-8 border border-[#E5DFD5] bg-[#FFFFFF] flex items-center justify-center rounded-sm text-[#1C1B19] hover:border-[#B08D57] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-[16/10] bg-[#1C1B19]">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="w-full h-full object-contain"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visibleItems.length) %
                          visibleItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#FAF8F5]/90 border border-[#E5DFD5] flex items-center justify-center rounded-sm text-[#1C1B19] hover:bg-[#FFFFFF] cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % visibleItems.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#FAF8F5]/90 border border-[#E5DFD5] flex items-center justify-center rounded-sm text-[#1C1B19] hover:bg-[#FFFFFF] cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 sm:p-6 bg-[#FFFFFF] border-t border-[#E5DFD5] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-2xl font-medium text-[#1C1B19]">
                  {activeItem.title}
                </h3>
                <p className="text-sm text-[#6E6A63] mt-0.5">
                  {activeItem.caption}
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
                Use &larr; / &rarr; or Esc
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
