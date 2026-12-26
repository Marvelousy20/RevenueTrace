import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

const pages = ["/", "/platform", "/how-it-works", "/industries", "/pricing", "/about", "/contact", "/privacy", "/terms"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({
    url: path === "/" ? brand.url : `${brand.url}${path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
