import { act, renderHook } from '@testing-library/react-native';

import { useDebounce } from '../src/hooks/useDebounce';

// Fake timers let the test move the clock forward by hand, to the exact ms.
beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

/** Moves the fake clock forward, inside `act` so React applies the update. */
async function wait(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

test('returns the first value straight away', async () => {
  const { result } = await renderHook(() => useDebounce('dune', 400));
  expect(result.current).toBe('dune');
});

test('waits the full delay before giving back a new value', async () => {
  const { result, rerender } = await renderHook(
    ({ value }: { value: string }) => useDebounce(value, 400),
    { initialProps: { value: '' } },
  );

  await rerender({ value: 'dune' });
  await wait(399);
  expect(result.current).toBe(''); // 1 ms early: still the old value

  await wait(1);
  expect(result.current).toBe('dune'); // exactly 400 ms: updated
});

test('each new value restarts the timer, so only the last one comes out', async () => {
  const seen: string[] = [];
  const { rerender } = await renderHook(
    ({ value }: { value: string }) => {
      const debounced = useDebounce(value, 400);
      seen.push(debounced);
      return debounced;
    },
    { initialProps: { value: '' } },
  );

  // Typing "d", "du", "dun", "dune", 100 ms apart (faster than 400 ms).
  for (const value of ['d', 'du', 'dun', 'dune']) {
    await rerender({ value });
    await wait(100);
  }
  await wait(400);

  // The in-between values were never given back.
  expect(new Set(seen)).toEqual(new Set(['', 'dune']));
});

test('unmounting cancels the waiting timer', async () => {
  // React runs its own timers too, so counting all timers isn't enough.
  // Instead, watch for the hook's own timer (the one with the 400 ms delay).
  const setSpy = jest.spyOn(globalThis, 'setTimeout');
  const clearSpy = jest.spyOn(globalThis, 'clearTimeout');

  const { rerender, unmount } = await renderHook(
    ({ value }: { value: string }) => useDebounce(value, 400),
    { initialProps: { value: '' } },
  );
  await rerender({ value: 'dune' });

  // The ID of the latest 400 ms timer: the one waiting to give back "dune".
  const delays = setSpy.mock.calls.map(call => call[1]);
  const timerId = setSpy.mock.results[delays.lastIndexOf(400)]?.value;
  expect(timerId).toBeDefined();
  expect(clearSpy).not.toHaveBeenCalledWith(timerId);

  await unmount();

  // The cleanup cleared it, so nothing updates after the screen is gone.
  expect(clearSpy).toHaveBeenCalledWith(timerId);

  setSpy.mockRestore();
  clearSpy.mockRestore();
});

test('a new delay restarts the timer with that delay', async () => {
  const { result, rerender } = await renderHook(
    ({ value, delay }: { value: string; delay: number }) =>
      useDebounce(value, delay),
    { initialProps: { value: '', delay: 400 } },
  );

  await rerender({ value: 'dune', delay: 1000 });
  await wait(400);
  expect(result.current).toBe(''); // the old 400 ms delay no longer applies

  await wait(600);
  expect(result.current).toBe('dune'); // 1000 ms in total
});

test('works with values that are not strings', async () => {
  const { result, rerender } = await renderHook(
    ({ value }: { value: number }) => useDebounce(value, 400),
    { initialProps: { value: 1 } },
  );

  await rerender({ value: 2 });
  expect(result.current).toBe(1);

  await wait(400);
  expect(result.current).toBe(2);
});
