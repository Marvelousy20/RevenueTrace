import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/demo", "/platform", "/how-it-works", "/industries", "/pricing", "/about", "/contact", "/privacy", "/terms"],
      disallow: ["/workspace", "/workspace/", "/api/"],
    },
    sitemap: `${brand.url}/sitemap.xml`,
    host: brand.url,
  };
}
