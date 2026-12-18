import type { Metadata } from "next";
import { ExceptionsView } from "@/components/workspace/exceptions-view";

export const metadata: Metadata = {
  title: "Exceptions",
  description: "Classify unpaid invoices, unallocated payments, adjustments and unresolved differences.",
};

export default function Page() {
  return <ExceptionsView />;
}
