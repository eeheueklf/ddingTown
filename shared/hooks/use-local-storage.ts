"use client"

import { useState, useCallback, useEffect } from "react"

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) setValue(JSON.parse(stored) as T);
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    setValue(prev => {
      const resolved = typeof next === "function"
        ? (next as (p: T) => T)(prev)
        : next;
      try { localStorage.setItem(key, JSON.stringify(resolved)); } catch {}
      return resolved;
    });
  }, [key]);

  const remove = useCallback(() => {
    setValue(initial);
    try { localStorage.removeItem(key); } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [value, set, remove] as const;
}
