import type { Metadata } from "next";
import { SettingsView } from "@/components/workspace/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Session profile, locale and reset for the local workspace.",
};

export default function Page() {
  return <SettingsView />;
}
