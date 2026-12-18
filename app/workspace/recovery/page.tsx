import type { Metadata } from "next";
import { RecoveryView } from "@/components/workspace/recovery-view";

export const metadata: Metadata = {
  title: "Recovery",
  description: "Draft follow-ups for balances classified as confirmed outstanding.",
};

export default function Page() {
  return <RecoveryView />;
}
