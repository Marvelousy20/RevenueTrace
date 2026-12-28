import type { Metadata } from "next";
import { InsightsView } from "@/components/workspace/insights-view";

export const metadata: Metadata = {
  title: "AI insights",
  description: "Generate AI insights from the labelled guest workspace sample records.",
};

export default function Page() {
  return <InsightsView />;
}
