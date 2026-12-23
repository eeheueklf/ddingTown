"use client"

import { useState, useCallback, useEffect, useRef } from "react"

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const initialRef = useRef(initial);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      setValue(stored !== null ? (JSON.parse(stored) as T) : initialRef.current);
    } catch {}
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
