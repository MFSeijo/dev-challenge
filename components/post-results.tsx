import { PostList } from "@/components/post-list";
import { RetryNotice } from "@/components/retry-notice";
import type { Post, UserIdFilter } from "@/lib/types";

type PostResultsProps = {
  filter: UserIdFilter;
  posts: Post[] | undefined;
  error: Error | undefined;
  isLoading: boolean;
  isValidating: boolean;
  onRetry: () => void;
};

export function PostResults({
  filter,
  posts,
  error,
  isLoading,
  isValidating,
  onRetry,
}: PostResultsProps) {
  // The posts may not answer the current search: they can be from an earlier
  // search while this one loads, or the last ones before a failure.
  const isStale = isLoading || error !== undefined;
  // Invalid input makes no request, so it shows no list. A stale empty list
  // has nothing to show either. Both count as having no posts.
  const shownPosts =
    filter.kind === "invalid" || (posts?.length === 0 && isStale)
      ? undefined
      : posts;
  const status = statusMessage(filter, shownPosts, error, isLoading);

  return (
    <div>
      {/* Always rendered, even when empty: screen readers only announce
          changes inside a live region that was already on the page. */}
      <p role="status" className={status ? "mb-4 break-words" : undefined}>
        {status}
      </p>
      <div className="flex flex-col gap-4">
        {error && (
          <RetryNotice
            message={
              shownPosts
                ? "Could not load the latest posts. Showing the last ones that loaded."
                : "Could not load the posts. Check your connection and try again."
            }
            // `isValidating` and not `isLoading`: with posts on screen,
            // `isLoading` stays false during retries.
            retrying={isValidating}
            onRetry={onRetry}
          />
        )}
        {shownPosts && shownPosts.length > 0 && (
          <div className={isStale ? "opacity-50" : undefined}>
            <PostList posts={shownPosts} />
          </div>
        )}
      </div>
    </div>
  );
}

// Errors are announced by RetryNotice's alert, and invalid input by the
// field's own message, so neither needs a status message.
function statusMessage(
  filter: UserIdFilter,
  shownPosts: Post[] | undefined,
  error: Error | undefined,
  isLoading: boolean,
): string {
  if (filter.kind === "invalid" || error) {
    return "";
  }

  const userId = filter.kind === "user" ? filter.userId : undefined;

  if (!shownPosts || isLoading) {
    return userId ? `Loading posts by user ${userId}…` : "Loading posts…";
  }

  if (shownPosts.length === 0) {
    return userId ? `User ${userId} has no posts.` : "There are no posts.";
  }

  return "";
}
