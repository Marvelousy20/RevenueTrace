import { initialDemoState, loadDemoState, saveDemoState, type DemoState } from "@/lib/demo/store";

let state: DemoState = initialDemoState();
let hydrated = false;
const listeners = new Set<() => void>();

export function subscribeDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getDemoState(): DemoState {
  if (!hydrated && typeof window !== "undefined") {
    state = loadDemoState();
    hydrated = true;
  }
  return state;
}

export function getServerDemoState(): DemoState {
  return initialDemoState();
}

export function setDemoState(next: DemoState): void {
  state = next;
  hydrated = true;
  if (typeof window !== "undefined") saveDemoState(state);
  for (const listener of listeners) listener();
}
