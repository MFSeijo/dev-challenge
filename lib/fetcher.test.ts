import { afterEach, describe, expect, it, vi } from "vitest";
import { fetcher } from "@/lib/fetcher";

const URL = "https://jsonplaceholder.typicode.com/posts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("fetcher", () => {
  it("returns the parsed JSON body when the response is OK", async () => {
    const posts = [{ userId: 1, id: 1, title: "title", body: "body" }];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify(posts))),
    );

    await expect(fetcher(URL)).resolves.toEqual(posts);
  });

  it("throws an error naming the URL and the status when the response is not OK", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Server error", { status: 500 })),
    );

    await expect(fetcher(URL)).rejects.toThrow(
      `Request to ${URL} failed with status 500`,
    );
  });

  it("lets a network failure reach SWR as an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(fetcher(URL)).rejects.toThrow("Failed to fetch");
  });

  it("fails, so SWR retries it, when no full answer arrives within 20 seconds", async () => {
    // The fake timers do not move jsdom's AbortSignal.timeout, so the test
    // hands the fetcher a signal it can abort itself.
    const timeout = new AbortController();
    const timeoutSpy = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(timeout.signal);
    // Like a real fetch: never answers, and rejects with the abort reason.
    const neverAnswers = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = init?.signal;
          signal?.addEventListener("abort", () => reject(signal.reason));
        }),
    );
    vi.stubGlobal("fetch", neverAnswers);

    const request = fetcher(URL);
    timeout.abort(new DOMException("The operation timed out.", "TimeoutError"));

    expect(timeoutSpy).toHaveBeenCalledWith(20_000);
    expect(neverAnswers).toHaveBeenCalledWith(URL, { signal: timeout.signal });
    await expect(request).rejects.toMatchObject({ name: "TimeoutError" });
  });
});
