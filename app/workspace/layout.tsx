import type { Metadata } from "next";
import { WorkspaceApp } from "@/components/workspace/workspace-app";
import { brand } from "@/lib/brand";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Workspace",
    template: `%s — ${brand.name}`,
  },
  description: "RevenueTrace workspace for matching payments, reviewing discrepancies and drafting recovery for verified balances.",
  robots: { index: false, follow: false },
};

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <WorkspaceApp>{children}</WorkspaceApp>;
}
