import type { Metadata } from "next";
import Link from "next/link";
import { ExceptionsView } from "@/components/workspace/exceptions-view";

export const metadata: Metadata = {
  title: "Discrepancies",
  description: "Review and classify sample discrepancies in the guest workspace.",
};

export default function Page() {
  return (
    <div>
      <ExceptionsView />
      <p className="mt-6 text-sm leading-6 text-secondary">
        After a balance is confirmed outstanding,{" "}
        <Link href="/workspace/recovery" className="font-semibold text-primary">
          prepare a recovery draft
        </Link>
        . Nothing is sent from the guest workspace.
      </p>
    </div>
  );
}
