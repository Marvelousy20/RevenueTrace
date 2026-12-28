import type { Metadata } from "next";
import { WorkspaceApp } from "@/components/workspace/workspace-app";
import { brand } from "@/lib/brand";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Guest workspace",
    template: `%s — ${brand.name}`,
  },
  description: "Explore the Reconvvia guest workspace with labelled Northline Trading sample invoices, payments, reconciliation and AI insights. No account is required.",
  robots: { index: true, follow: true },
};

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <WorkspaceApp>{children}</WorkspaceApp>;
}
