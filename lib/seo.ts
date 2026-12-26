import type { Metadata } from "next";
import { brand } from "@/lib/brand";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = path === "/" ? brand.url : `${brand.url}${path}`;
  const fullTitle = path === "/" ? brand.title : `${title} — ${brand.name}`;

  return {
    title: path === "/" ? { absolute: brand.title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: brand.name,
      type: "website",
      locale: "en",
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
    },
  };
}
