import type { Metadata } from "next";
import { OverviewView } from "@/components/workspace/overview-view";

export const metadata: Metadata = {
  title: "Overview",
  description: "Calculated reconciliation position for the labelled Northline Trading guest workspace.",
};

export default function Page() {
  return <OverviewView />;
}
