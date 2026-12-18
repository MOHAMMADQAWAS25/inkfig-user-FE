import { useSyncExternalStore } from "react";

const key = "inkfig.data-saver.v1";
const listeners = new Set<() => void>();
type Network = EventTarget & { saveData?: boolean; effectiveType?: string };
function network() {
  return (navigator as Navigator & { connection?: Network }).connection;
}
export type DataSaverMode = "off" | "on" | "automatic";
function readPreference(): DataSaverMode {
  try {
    const value = localStorage.getItem(key);
    // Keep existing explicit on/off choices. Missing or invalid values default to off.
    if (value === "1") return "on";
    if (value === "automatic") return "automatic";
  } catch { /* Storage can be disabled. */ }
  return "off";
}
let mode = readPreference();
function notify() { listeners.forEach(listener => listener()); }
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) {
    mode = readPreference();
    notify();
  }
}
function subscribe(listener: () => void) {
  if (!listeners.size) {
    window.addEventListener("storage", sync);
    network()?.addEventListener?.("change", notify);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("storage", sync);
      network()?.removeEventListener?.("change", notify);
    }
  };
}
export function setDataSaver(value: DataSaverMode) {
  mode = value;
  const stored = value === "automatic" ? value : value === "on" ? "1" : "0";
  try { localStorage.setItem(key, stored); } catch { /* Keep the tab preference. */ }
  notify();
}
function networkSavesData() {
  const connection = network();
  return !!connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType ?? "");
}
export function constrained() {
  return mode === "on" || (mode === "automatic" && networkSavesData());
}
export function useDataSaverMode() {
  return useSyncExternalStore(subscribe, () => mode);
}
export function useDataSaver() {
  return useSyncExternalStore(subscribe, constrained);
}

export function previewCandidates<T extends {w: number}>(variants: readonly T[], saving: boolean) {
  if (!saving || variants.length < 2) return variants;
  const small = variants.filter(size => size.w <= 474);
  return small.length ? small : [variants.reduce((a, b) => a.w < b.w ? a : b)];
}
