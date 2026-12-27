import { DEMO_STORAGE_KEY, createSampleWorkspace } from "@/lib/demo/sample";
import type { MatchSuggestion, ReconciliationRun } from "@/lib/domain/matching";
import type { WorkspaceState } from "@/lib/domain/types";
import { workspaceReducer, type WorkspaceAction } from "@/lib/workspace/reducer";

export interface DemoActivity {
  id: string;
  at: string;
  text: string;
}

export interface DemoState {
  workspace: WorkspaceState;
  run: ReconciliationRun | null;
  rejected: string[];
  activity: DemoActivity[];
}

export function initialDemoState(): DemoState {
  return {
    workspace: createSampleWorkspace(),
    run: null,
    rejected: [],
    activity: [{ id: "start", at: "2026-11-18T09:00:00.000Z", text: "Sample workspace loaded. Records are labelled sample data." }],
  };
}

export function loadDemoState(): DemoState {
  if (typeof sessionStorage === "undefined") return initialDemoState();
  try {
    const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return initialDemoState();
    const parsed = JSON.parse(raw) as DemoState;
    if (!parsed?.workspace?.profile) return initialDemoState();
    return parsed;
  } catch {
    return initialDemoState();
  }
}

export function saveDemoState(state: DemoState): void {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
}

export function applyWorkspaceAction(state: DemoState, action: WorkspaceAction, note?: string): DemoState {
  const workspace = workspaceReducer(state.workspace, action);
  return withActivity({ ...state, workspace }, note);
}

export function withActivity(state: DemoState, text?: string): DemoState {
  if (!text) return state;
  return {
    ...state,
    activity: [{ id: crypto.randomUUID(), at: new Date().toISOString(), text }, ...state.activity].slice(0, 20),
  };
}

export function pendingSuggestions(state: DemoState): MatchSuggestion[] {
  if (!state.run) return [];
  const allocatedPairs = new Set(state.workspace.allocations.map((item) => `${item.invoiceId}:${item.paymentId}`));
  return state.run.suggestions.filter((suggestion) => {
    if (state.rejected.includes(suggestion.id)) return false;
    return !suggestion.invoiceIds.every((invoiceId) =>
      suggestion.paymentIds.every((paymentId) => allocatedPairs.has(`${invoiceId}:${paymentId}`)),
    );
  });
}
