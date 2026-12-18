import type { Metadata } from "next";
import { OverviewView } from "@/components/workspace/overview-view";

export const metadata: Metadata = {
  title: "Overview",
  description: "Reconciliation position for the current browser session.",
};

export default function Page() {
  return <OverviewView />;
}
