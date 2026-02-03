import { useSyncExternalStore } from "react";

let currentHasFace: boolean | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return currentHasFace;
}

export function setHasFace(value: boolean | null) {
  currentHasFace = value;
  listeners.forEach((listener) => listener());
}

export function useHasFace() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
