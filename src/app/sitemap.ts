import type { MetadataRoute } from "next";

const PUBLIC_ROUTES = [
  "",
  "/rooms",
  "/dining",
  "/facilities",
  "/experiences",
  "/events",
  "/gallery",
  "/offers",
  "/about",
  "/contact",
  "/book",
  "/bookings",
];

const ROOM_SLUGS = [
  "standard-heritage",
  "deluxe-garden",
  "executive-balcony",
  "royal-suite",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://aurelia-grand.vercel.app";
  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === "" || route === "/rooms" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route === "/rooms" || route === "/dining" ? 0.9 : 0.8,
  }));

  const roomEntries: MetadataRoute.Sitemap = ROOM_SLUGS.map((slug) => ({
    url: `${baseUrl}/rooms/${slug}`,
    lastModified,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  return [...staticEntries, ...roomEntries];
}
