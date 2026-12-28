import type { Metadata } from "next";
import { MatchingView } from "@/components/workspace/matching-view";

export const metadata: Metadata = {
  title: "Reconciliation",
  description: "Run reconciliation and approve or reject suggested matches in the guest workspace.",
};

export default function Page() {
  return <MatchingView />;
}
