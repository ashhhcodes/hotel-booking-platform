import type { Metadata } from "next";
import GalleryClient from "@/components/GalleryClient";

export const metadata: Metadata = {
  title: "Visual Gallery",
  description:
    "Browse architectural photography of rooms, suites, Courtyard dining, the 1928 colonnades, and Prana Spa at The Aurelia Grand.",
};

export default function GalleryPage() {
  return (
    <div className="bg-[#FAF8F5] text-[#1C1B19]">
      <section className="border-b border-[#E5DFD5] bg-[#F2EDE4]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B08D57]">
              Architectural Archive
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#1C1B19]">
              Visual Gallery
            </h1>
            <p className="text-base text-[#6E6A63] leading-relaxed">
              A study of natural courtyard light, lime-plastered masonry,
              restored teak chambers, and evening dining across the estate.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <GalleryClient />
      </section>
    </div>
  );
}
