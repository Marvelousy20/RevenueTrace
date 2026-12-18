import type { Metadata } from "next";
import { MatchingView } from "@/components/workspace/matching-view";

export const metadata: Metadata = {
  title: "Matching",
  description: "Manually allocate payments to invoices in one currency.",
};

export default function Page() {
  return <MatchingView />;
}
