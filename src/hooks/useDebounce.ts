import { useEffect, useState } from 'react';

/**
 * Returns `value`, but only after it has stopped changing for `delay` ms.
 *
 * Used for search: the text box updates on every keystroke, but the API is
 * only called once the user pauses typing.
 *
 * How it works:
 * 1. Each time `value` changes, the effect starts a timer.
 * 2. If `value` changes again before the timer fires, React runs the
 *    effect's cleanup first, which cancels the old timer, then starts a new one.
 * 3. Only when a timer is allowed to finish does the returned value update.
 */
export function useDebounce<T>(value: T, delay: number): T {
  // The "settled" value. It starts equal to the first value.
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    // Cleanup: runs before the next effect (a new keystroke) or on unmount.
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
