import type { Metadata } from "next";
import { RecordsView } from "@/components/workspace/records-view";

export const metadata: Metadata = {
  title: "Records",
  description: "Enter invoices, payments and file metadata in the local workspace.",
};

export default function Page() {
  return <RecordsView />;
}
