import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePosts } from "@/hooks/use-posts";
import type { Post, UserIdFilter } from "@/lib/types";

const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";
// SWR's loadingTimeout when the browser does not report a slow connection,
// which is always the case in jsdom. The app does not override it.
const LOADING_TIMEOUT_MS = 3000;

const user = (userId: string): UserIdFilter => ({ kind: "user", userId });
const userUrl = (userId: string) => `${POSTS_URL}?userId=${userId}`;
const somePosts: Post[] = [{ userId: 2, id: 11, title: "title", body: "body" }];

type Request = { resolve: (posts: Post[]) => void; reject: (error: Error) => void };

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

// Renders the hook with SWR swapped through SWRConfig, as CLAUDE.md intends:
// a fake fetcher whose requests the test answers by hand, a fresh cache, and
// no automatic retries so every step is decided by the test.
function renderUsePosts(filter: UserIdFilter) {
  const requests = new Map<string, Request[]>();
  const fetcher = vi.fn(
    (url: string) =>
      new Promise<Post[]>((resolve, reject) => {
        requests.set(url, [...(requests.get(url) ?? []), { resolve, reject }]);
      }),
  );
  const config = { fetcher, provider: () => new Map(), shouldRetryOnError: false };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <SWRConfig value={config}>{children}</SWRConfig>
  );
  const view = renderHook((props: { filter: UserIdFilter }) => usePosts(props.filter), {
    wrapper,
    initialProps: { filter },
  });

  function next(url: string): Request {
    const request = requests.get(url)?.shift();
    if (!request) throw new Error(`No pending request for ${url}`);
    return request;
  }

  return {
    ...view,
    fetcher,
    search: (newFilter: UserIdFilter) => view.rerender({ filter: newFilter }),
    wait: (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms)),
    answer: (url: string, posts: Post[]) => act(async () => next(url).resolve(posts)),
    fail: (url: string) => act(async () => next(url).reject(new Error("Failed to fetch"))),
  };
}

describe("usePosts request key", () => {
  it("requests every post when the box is empty", () => {
    const { fetcher } = renderUsePosts({ kind: "all" });

    expect(fetcher).toHaveBeenCalledWith(POSTS_URL);
  });

  it("requests /posts?userId=3 when searching user 3", () => {
    const { fetcher } = renderUsePosts(user("3"));

    expect(fetcher).toHaveBeenCalledWith(userUrl("3"));
  });

  it("makes no request for invalid input", () => {
    const { fetcher, result } = renderUsePosts({ kind: "invalid" });

    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
  });
});

describe("usePosts isSlow", () => {
  it("is false while a search has not reached the loading timeout", async () => {
    const { result, wait } = renderUsePosts(user("1"));

    await wait(LOADING_TIMEOUT_MS - 1);

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isSlow).toBe(false);
  });

  it("turns true once SWR reports the search as slow", async () => {
    const { result, wait } = renderUsePosts(user("1"));

    await wait(LOADING_TIMEOUT_MS);

    expect(result.current.isSlow).toBe(true);
  });

  it("turns false in the same render when the search changes", async () => {
    const { result, wait, search } = renderUsePosts(user("1"));
    await wait(LOADING_TIMEOUT_MS);

    search(user("2"));

    expect(result.current.isSlow).toBe(false);
  });

  it("stays false for a search that answers before the timeout", async () => {
    const { result, wait, answer } = renderUsePosts(user("2"));

    await wait(1000);
    await answer(userUrl("2"), somePosts);
    await wait(LOADING_TIMEOUT_MS);

    expect(result.current.data).toEqual(somePosts);
    expect(result.current.isSlow).toBe(false);
  });

  it("is true again when going back to a search that is still slow", async () => {
    const { result, wait, search, answer } = renderUsePosts(user("1"));
    await wait(LOADING_TIMEOUT_MS);
    search(user("2"));
    await answer(userUrl("2"), somePosts);

    search(user("1"));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isSlow).toBe(true);
  });

  it("turns false when the slow search succeeds", async () => {
    const { result, wait, answer } = renderUsePosts(user("1"));
    await wait(LOADING_TIMEOUT_MS);

    await answer(userUrl("1"), somePosts);

    expect(result.current.isSlow).toBe(false);
  });

  it("turns false when the slow search fails", async () => {
    const { result, wait, fail } = renderUsePosts(user("3"));
    await wait(LOADING_TIMEOUT_MS);

    await fail(userUrl("3"));

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.isSlow).toBe(false);
  });

  it("waits for its own timeout again when the user retries after an error", async () => {
    const { result, wait, fail } = renderUsePosts(user("3"));
    await wait(LOADING_TIMEOUT_MS);
    await fail(userUrl("3"));

    act(() => result.current.retry());
    await wait(10);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.isSlow).toBe(false);

    await wait(LOADING_TIMEOUT_MS);
    expect(result.current.isSlow).toBe(true);
  });

  it("turns false when the retry fails too", async () => {
    const { result, wait, fail } = renderUsePosts(user("3"));
    await wait(LOADING_TIMEOUT_MS);
    await fail(userUrl("3"));
    act(() => result.current.retry());
    await wait(LOADING_TIMEOUT_MS);

    await fail(userUrl("3"));

    expect(result.current.isSlow).toBe(false);
  });
});
