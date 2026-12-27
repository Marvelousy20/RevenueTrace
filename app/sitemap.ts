import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

const pages = [
  "/",
  "/demo",
  "/platform",
  "/how-it-works",
  "/industries",
  "/pricing",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({
    url: path === "/" ? brand.url : `${brand.url}${path}`,
    changeFrequency: path === "/" || path === "/demo" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/demo" ? 0.9 : 0.7,
  }));
}
