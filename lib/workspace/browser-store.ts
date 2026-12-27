import { brand } from "@/lib/brand";
import type { WorkspaceState } from "@/lib/domain/types";
import { workspaceReducer, type WorkspaceAction } from "@/lib/workspace/reducer";
import { initialState } from "@/lib/workspace/state";
import { loadState } from "@/lib/workspace/storage";

let state: WorkspaceState = typeof window === "undefined" ? initialState : loadState();
const listeners = new Set<() => void>();

export function subscribeWorkspace(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getWorkspaceState(): WorkspaceState {
  return state;
}

export function getServerWorkspaceState(): WorkspaceState {
  return initialState;
}

export function dispatchWorkspace(action: WorkspaceAction): void {
  state = workspaceReducer(state, action);
  if (typeof window !== "undefined") {
    localStorage.setItem(brand.storageKey, JSON.stringify({ version: 1, state }));
    sessionStorage.removeItem(brand.storageKey);
    localStorage.removeItem(brand.legacyStorageKey);
    sessionStorage.removeItem(brand.legacyStorageKey);
  }
  for (const listener of listeners) listener();
}
