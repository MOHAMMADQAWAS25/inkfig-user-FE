import { useSyncExternalStore } from "react";

const key = "inkfig.data-saver.v1";
const listeners = new Set<() => void>();
type Network = EventTarget & { saveData?: boolean; effectiveType?: string };
function network() {
  return (navigator as Navigator & { connection?: Network }).connection;
}
function readPreference() {
  try { return localStorage.getItem(key) === "1"; } catch { return false; }
}
let enabled = readPreference();
function notify() { listeners.forEach(listener => listener()); }
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) {
    enabled = readPreference();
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
export function setDataSaver(value: boolean) {
  enabled = value;
  try { localStorage.setItem(key, value ? "1" : "0"); } catch { /* Keep the tab preference. */ }
  notify();
}
function networkSavesData() {
  const connection = network();
  return !!connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType ?? "");
}
function constrained() {
  return enabled || networkSavesData();
}
export function useNetworkDataSaver() {
  return useSyncExternalStore(subscribe, networkSavesData);
}
export function useDataSaver(manualOnly = false) {
  return useSyncExternalStore(subscribe, manualOnly ? () => enabled : constrained);
}

export function previewCandidates<T extends {w: number}>(variants: readonly T[], saving: boolean) {
  if (!saving || variants.length < 2) return variants;
  const small = variants.filter(size => size.w <= 474);
  return small.length ? small : [variants.reduce((a, b) => a.w < b.w ? a : b)];
}
