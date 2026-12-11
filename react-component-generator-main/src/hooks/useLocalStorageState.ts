import { useEffect, useState } from 'react';

export function useLocalStorageState<T>(
  key: string,
  initialValue: T,
  restore: (value: unknown) => T | undefined,
) {
  const storageKey = `react-component-generator:${key}`;
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved === null ? initialValue : restore(JSON.parse(saved)) ?? initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Keep the current session usable when storage is unavailable or full.
    }
  }, [storageKey, value]);

  return [value, setValue] as const;
}
