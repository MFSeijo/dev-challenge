import { act, fireEvent, render, screen } from "@testing-library/react";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PostsView } from "@/app/posts/posts-view";
import type { Post } from "@/lib/types";

const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

// The page as the user sees it, with SWR swapped through SWRConfig: requests
// never answer, because these tests only count them.
function renderPostsView() {
  const fetcher = vi.fn<(url: string) => Promise<Post[]>>(
    () => new Promise(() => {}),
  );
  render(
    <SWRConfig
      value={{ fetcher, provider: () => new Map(), shouldRetryOnError: false }}
    >
      <PostsView />
    </SWRConfig>,
  );

  return {
    searchedUrls: () =>
      fetcher.mock.calls.map(([url]) => url).filter((url) => url !== POSTS_URL),
    type: (value: string) =>
      fireEvent.change(screen.getByLabelText("Filter by user ID"), {
        target: { value },
      }),
    wait: (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms)),
  };
}

describe("PostsView search", () => {
  it("makes one request for user 10 when 1 and 0 are typed 200 ms apart", async () => {
    const { searchedUrls, type, wait } = renderPostsView();

    type("1");
    await wait(200);
    type("10");
    await wait(500);

    expect(searchedUrls()).toEqual([`${POSTS_URL}?userId=10`]);
  });
});
