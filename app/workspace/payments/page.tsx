import type { Metadata } from "next";
import { RecordsView } from "@/components/workspace/records-view";

export const metadata: Metadata = {
  title: "Payments and transactions",
  description: "Review labelled sample bank transactions and settlements in the Reconvvia guest workspace.",
};

export default function Page() {
  return <RecordsView section="payments" />;
}
