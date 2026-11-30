import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { PostResults } from "@/components/post-results";
import type { Post } from "@/lib/types";

type Props = ComponentProps<typeof PostResults>;

const previousPosts: Post[] = [
  { userId: 3, id: 21, title: "an earlier post", body: "body" },
];

// Defaults describe a finished search for every post with nothing on screen.
function props(overrides: Partial<Props>): Props {
  return {
    filter: { kind: "all" },
    posts: undefined,
    error: undefined,
    isLoading: false,
    isSlow: false,
    isValidating: false,
    onRetry: () => {},
    ...overrides,
  };
}

const user12: Props["filter"] = { kind: "user", userId: "12" };
const failure = new Error("Request failed with status 500");
const KEEPS_TRYING = "The page keeps trying on its own, or you can try again now.";

function status() {
  return screen.getByRole("status").textContent;
}

function listIsDimmed() {
  const wrapper = screen.getByRole("list").parentElement;
  return wrapper?.classList.contains("opacity-75") === true;
}

describe("PostResults", () => {
  it("says the posts are loading on the first load", () => {
    render(<PostResults {...props({ isLoading: true, isValidating: true })} />);

    expect(status()).toBe("Loading posts…");
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("says the page keeps trying, and offers Try again, when the first load fails", () => {
    render(<PostResults {...props({ error: failure })} />);

    expect(screen.getByRole("alert").textContent).toBe(
      `Could not load the posts. ${KEEPS_TRYING}`,
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeDefined();
    expect(status()).toBe("");
  });

  it("lists the posts once they load, with nothing in the status line", () => {
    render(<PostResults {...props({ posts: previousPosts })} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(listIsDimmed()).toBe(false);
    expect(status()).toBe("");
  });

  it("dims the previous list and names the user while a new search loads", () => {
    render(
      <PostResults
        {...props({
          filter: user12,
          posts: previousPosts,
          isLoading: true,
          isValidating: true,
        })}
      />,
    );

    expect(status()).toBe("Loading posts by user 12…");
    expect(listIsDimmed()).toBe(true);
  });

  it("keeps the previous list dimmed, with an error naming the user, when a search fails", () => {
    render(
      <PostResults
        {...props({ filter: user12, posts: previousPosts, error: failure })}
      />,
    );

    expect(screen.getByRole("alert").textContent).toBe(
      `Could not load the posts by user 12. Showing the last posts that loaded. ${KEEPS_TRYING}`,
    );
    expect(listIsDimmed()).toBe(true);
  });

  it("says the user has no posts when the search returns an empty list", () => {
    render(<PostResults {...props({ filter: user12, posts: [] })} />);

    expect(status()).toBe("User 12 has no posts.");
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("treats a previous empty list as no posts when the new search fails", () => {
    render(
      <PostResults {...props({ filter: user12, posts: [], error: failure })} />,
    );

    expect(screen.getByRole("alert").textContent).toBe(
      `Could not load the posts by user 12. ${KEEPS_TRYING}`,
    );
    expect(status()).toBe("");
  });

  it("treats a previous empty list as no posts while the new search loads", () => {
    render(
      <PostResults
        {...props({
          filter: user12,
          posts: [],
          isLoading: true,
          isValidating: true,
        })}
      />,
    );

    expect(status()).toBe("Loading posts by user 12…");
    expect(screen.queryByText("User 12 has no posts.")).toBeNull();
  });

  it("shows no list for invalid input, even when SWR still holds the previous one", () => {
    render(
      <PostResults
        {...props({ filter: { kind: "invalid" }, posts: previousPosts })}
      />,
    );

    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(status()).toBe("");
  });

  it("replaces the loading text with the slow message while a search is slow", () => {
    render(
      <PostResults
        {...props({
          filter: user12,
          isLoading: true,
          isSlow: true,
          isValidating: true,
        })}
      />,
    );

    expect(status()).toBe(
      "Posts by user 12 are taking longer than expected to load. They will show up as soon as they arrive.",
    );
  });

  it("drops the slow message when an error takes its place", () => {
    render(
      <PostResults
        {...props({
          error: failure,
          isLoading: true,
          isSlow: true,
          isValidating: true,
        })}
      />,
    );

    expect(status()).toBe("");
    expect(screen.getByRole("alert")).toBeDefined();
  });

  it("calls onRetry when Try again is pressed", () => {
    const onRetry = vi.fn();
    render(<PostResults {...props({ error: failure, onRetry })} />);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("disables the button and says Retrying… while a request is in flight", () => {
    render(
      <PostResults
        {...props({ error: failure, isLoading: true, isValidating: true })}
      />,
    );

    const button = screen.getByRole("button", { name: "Retrying…" });
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("keeps the same status element when its text changes, so screen readers announce it", () => {
    const { rerender } = render(
      <PostResults {...props({ isLoading: true, isValidating: true })} />,
    );
    const before = screen.getByRole("status");

    rerender(<PostResults {...props({ filter: user12, posts: [] })} />);

    expect(screen.getByRole("status")).toBe(before);
    expect(before.textContent).toBe("User 12 has no posts.");
  });
});
