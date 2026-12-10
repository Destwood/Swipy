"use client";

import { useCallback, useSyncExternalStore } from "react";

const EVENT = "swipy:stored-value";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useStoredValue(key: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );

  const write = useCallback(
    (value: string) => {
      try {
        window.localStorage.setItem(key, value);
      } catch {}
      window.dispatchEvent(new Event(EVENT));
    },
    [key],
  );

  return [raw, write] as const;
}
