import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const DELAY_MS = 500;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function renderDebounced(initial: string) {
  return renderHook(({ value }) => useDebouncedValue(value, DELAY_MS), {
    initialProps: { value: initial },
  });
}

describe("useDebouncedValue", () => {
  it("returns the first value right away", () => {
    const { result } = renderDebounced("");

    expect(result.current).toBe("");
  });

  it("keeps the old value until the new one has been still for the whole delay", () => {
    const { result, rerender } = renderDebounced("");

    rerender({ value: "3" });
    act(() => vi.advanceTimersByTime(DELAY_MS - 1));
    expect(result.current).toBe("");

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("3");
  });

  it("restarts the wait on every change, so only the last value gets through", () => {
    const { result, rerender } = renderDebounced("");
    const seen: string[] = [];

    rerender({ value: "1" });
    seen.push(result.current);
    act(() => vi.advanceTimersByTime(300));
    rerender({ value: "10" });
    seen.push(result.current);
    act(() => vi.advanceTimersByTime(300));
    seen.push(result.current);
    act(() => vi.advanceTimersByTime(200));
    seen.push(result.current);

    // 600 ms after "1" but only 300 ms after "10": "1" never comes out.
    expect(seen).toEqual(["", "", "", "10"]);
  });
});
