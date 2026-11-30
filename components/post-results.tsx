import { PostList } from "@/components/post-list";
import { RetryNotice } from "@/components/retry-notice";
import type { Post, UserIdFilter } from "@/lib/types";

type PostResultsProps = {
  filter: UserIdFilter;
  posts: Post[] | undefined;
  error: Error | undefined;
  isLoading: boolean;
  // True once SWR reports the current search as slow, until it finishes.
  isSlow: boolean;
  isValidating: boolean;
  onRetry: () => void;
};

export function PostResults({
  filter,
  posts,
  error,
  isLoading,
  isSlow,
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
  const status = statusMessage(filter, shownPosts, error, isLoading, isSlow);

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
            message={errorMessage(filter, shownPosts !== undefined)}
            // `isValidating` and not `isLoading`: with posts on screen,
            // `isLoading` stays false during retries.
            retrying={isValidating}
            onRetry={onRetry}
          />
        )}
        {shownPosts && shownPosts.length > 0 && (
          <div className={isStale ? "opacity-75" : undefined}>
            <PostList posts={shownPosts} />
          </div>
        )}
      </div>
    </div>
  );
}

// SWR keeps retrying on its own, and while offline it waits for the
// connection, so the message says so instead of asking the user to act.
function errorMessage(filter: UserIdFilter, showingOlderPosts: boolean): string {
  const subject =
    filter.kind === "user" ? `the posts by user ${filter.userId}` : "the posts";
  const older = showingOlderPosts ? " Showing the last posts that loaded." : "";
  return `Could not load ${subject}.${older} The page keeps trying on its own, or you can try again now.`;
}

// Errors are announced by RetryNotice's alert, and invalid input by the
// field's own message, so neither needs a status message.
function statusMessage(
  filter: UserIdFilter,
  shownPosts: Post[] | undefined,
  error: Error | undefined,
  isLoading: boolean,
  isSlow: boolean,
): string {
  if (filter.kind === "invalid" || error) {
    return "";
  }

  const userId = filter.kind === "user" ? filter.userId : undefined;

  // The slow notice replaces the loading text in the same live region, so
  // it is announced, and it goes away with the loading state.
  if (isSlow) {
    const subject = userId ? `Posts by user ${userId} are` : "The posts are";
    return `${subject} taking longer than expected to load. They will show up as soon as they arrive.`;
  }

  if (!shownPosts || isLoading) {
    return userId ? `Loading posts by user ${userId}…` : "Loading posts…";
  }

  if (shownPosts.length === 0) {
    return userId ? `User ${userId} has no posts.` : "There are no posts.";
  }

  return "";
}
