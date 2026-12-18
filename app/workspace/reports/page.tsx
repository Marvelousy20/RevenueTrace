import type { Metadata } from "next";
import { ReportsView } from "@/components/workspace/reports-view";

export const metadata: Metadata = {
  title: "Reports",
  description: "Local reconciliation summary and CSV export.",
};

export default function Page() {
  return <ReportsView />;
}
