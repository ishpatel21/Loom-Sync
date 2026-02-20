/**
 * Store — bridges UI state to the CRDT layer.
 *
 * Replace this thin stub with your preferred state manager
 * (Zustand, Jotai, Redux Toolkit, etc.) as the app grows.
 */

export type AppState = {
  roomId: string;
  connected: boolean;
};

const listeners = new Set<(state: AppState) => void>();

let state: AppState = {
  roomId: 'default-room',
  connected: false,
};

export function getState(): AppState {
  return state;
}

export function setState(patch: Partial<AppState>): void {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn: (state: AppState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
