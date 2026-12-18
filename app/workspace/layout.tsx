import type { Metadata } from "next";
import { WorkspaceApp } from "@/components/workspace/workspace-app";
import { brand } from "@/lib/brand";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Workspace",
    template: `%s — ${brand.name}`,
  },
  description: "Local reconciliation workspace. Records stay in this browser session.",
  robots: { index: false, follow: false },
};

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <WorkspaceApp>{children}</WorkspaceApp>;
}
