import { createSampleWorkspace } from "@/lib/demo/sample";
import type { WorkspaceState } from "@/lib/domain/types";
import { loadStateFromRaw } from "@/lib/workspace/storage";

export const GUEST_STORAGE_KEY = "reconvvia.guest.v1";
export const GUEST_LABEL = "Guest workspace — labelled sample records, not customer financial data";

export function createGuestWorkspace(): WorkspaceState {
  return createSampleWorkspace();
}

export function loadGuestWorkspace(): WorkspaceState {
  if (typeof sessionStorage === "undefined") return createGuestWorkspace();
  try {
    const raw = sessionStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createGuestWorkspace();
    const parsed = loadStateFromRaw(raw);
    if (!parsed.profile) return createGuestWorkspace();
    return parsed;
  } catch {
    return createGuestWorkspace();
  }
}

export function saveGuestWorkspace(state: WorkspaceState): void {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify({ version: 1, state }));
}

export function clearGuestWorkspace(): void {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.removeItem(GUEST_STORAGE_KEY);
}
