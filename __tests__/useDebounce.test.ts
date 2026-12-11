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
