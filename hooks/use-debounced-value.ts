import { useEffect, useState } from "react";

// Returns `value` once it has stopped changing for `delayMs`. Each change
// clears the previous timer, so only the last value gets through.
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
