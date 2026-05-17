"use client"

import { useState } from "react"

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? (JSON.parse(stored) as T) : initial;
    } catch { return initial; }
  });

  const set = (next: T | ((prev: T) => T)) => {
    setValue(prev => {
      const resolved = typeof next === "function"
        ? (next as (p: T) => T)(prev)
        : next;
      try { localStorage.setItem(key, JSON.stringify(resolved)); } catch {}
      return resolved;
    });
  };

  const remove = () => {
    setValue(initial);
    try { localStorage.removeItem(key); } catch {}
  };

  return [value, set, remove] as const;
}
