import type { Metadata } from "next";
import { RecordsView } from "@/components/workspace/records-view";

export const metadata: Metadata = {
  title: "Invoices",
  description: "Review labelled sample invoices in the Reconvvia guest workspace.",
};

export default function Page() {
  return <RecordsView section="invoices" />;
}
