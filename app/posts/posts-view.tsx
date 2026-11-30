"use client";

import { PostList } from "@/components/post-list";
import { usePosts } from "@/hooks/use-posts";

// Client half of /posts: the page stays a Server Component so it can export
// metadata, and this file composes the hook with the components.
export function PostsView() {
  const { data, error, isLoading, retry } = usePosts();

  // Data first: posts already on screen stay visible if a later refresh fails.
  if (data) {
    return <PostList posts={data} />;
  }

  if (error) {
    // `isLoading` is true again while a retry (automatic or from the button)
    // is in flight, so the button cannot fire overlapping requests.
    // Only the message is the alert: the button label changes on every retry
    // and would make screen readers read the whole alert again.
    return (
      <div className="rounded-lg border border-red-300 p-5 dark:border-red-800">
        <p role="alert">Could not load the posts. Check your connection and try again.</p>
        <button
          type="button"
          onClick={retry}
          disabled={isLoading}
          className="mt-3 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {isLoading ? "Retrying…" : "Try again"}
        </button>
      </div>
    );
  }

  return <p role="status">Loading posts…</p>;
}
