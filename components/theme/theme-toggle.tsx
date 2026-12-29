"use client";

import { useTheme } from "@/components/theme/theme-provider";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/icons";
import type { ThemePreference } from "@/lib/theme";

const options: Array<{ id: ThemePreference; label: string; icon: typeof SunIcon }> = [
  { id: "light", label: "Light", icon: SunIcon },
  { id: "dark", label: "Dark", icon: MoonIcon },
  { id: "system", label: "System", icon: MonitorIcon },
];

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={`inline-flex rounded-[12px] border border-line bg-elevated ${compact ? "p-0.5" : "p-1"}`}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const selected = preference === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-label={option.label}
            title={option.label}
            aria-pressed={selected}
            onClick={() => setPreference(option.id)}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] transition-colors duration-200 ${
              selected ? "bg-primary-soft text-ink" : "text-secondary hover:text-ink"
            }`}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}
