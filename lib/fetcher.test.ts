import { afterEach, describe, expect, it, vi } from "vitest";
import { fetcher } from "@/lib/fetcher";

const URL = "https://jsonplaceholder.typicode.com/posts";

afterEach(() => {
  vi.unstubAllGlobals();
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
});
