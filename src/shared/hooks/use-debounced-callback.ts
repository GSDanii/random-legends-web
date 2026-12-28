import { useCallback, useEffect, useRef } from 'react';

export function useDebouncedCallback(callback: (value: string) => void, delay: number) {
  const latest = useRef(callback);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    latest.current = callback;
  }, [callback]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  // The latest callback runs, so a change made while waiting is not undone.
  const schedule = (value: string): void => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      latest.current(value);
    }, delay);
  };

  const isPending = useCallback((): boolean => timer.current !== null, []);

  return { schedule, isPending };
}
