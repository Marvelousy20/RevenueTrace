import { createGuestWorkspace, loadGuestWorkspace, saveGuestWorkspace } from "@/lib/guest/session";
import type { WorkspaceState } from "@/lib/domain/types";
import { workspaceReducer, type WorkspaceAction } from "@/lib/workspace/reducer";

let state: WorkspaceState = createGuestWorkspace();
let hydrated = false;
const serverState: WorkspaceState = createGuestWorkspace();
const listeners = new Set<() => void>();

export function subscribeWorkspace(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getWorkspaceState(): WorkspaceState {
  if (!hydrated && typeof window !== "undefined") {
    state = loadGuestWorkspace();
    hydrated = true;
  }
  return state;
}

export function getServerWorkspaceState(): WorkspaceState {
  return serverState;
}

export function dispatchWorkspace(action: WorkspaceAction): void {
  if (!hydrated && typeof window !== "undefined") {
    state = loadGuestWorkspace();
    hydrated = true;
  }
  state = action.type === "reset" ? createGuestWorkspace() : workspaceReducer(state, action);
  if (typeof window !== "undefined") saveGuestWorkspace(state);
  for (const listener of listeners) listener();
}
