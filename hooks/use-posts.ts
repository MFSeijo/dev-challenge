import useSWR from "swr";
import type { Post, UserIdFilter } from "@/lib/types";

const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";

// `null` is how SWR is told not to make a request.
function postsKey(filter: UserIdFilter): string | null {
  switch (filter.kind) {
    case "all":
      return POSTS_URL;
    case "user": {
      const params = new URLSearchParams({ userId: filter.userId });
      return `${POSTS_URL}?${params.toString()}`;
    }
    case "invalid":
      return null;
  }
}

export function usePosts(filter: UserIdFilter) {
  // No fetcher here: the global one from SWRProvider is used.
  // With keepPreviousData, while a new search loads `data` is the last list
  // that loaded, and `isLoading` is true because the new key has no data yet.
  const { data, error, isLoading, isValidating, mutate } = useSWR<
    Post[],
    Error
  >(postsKey(filter), { keepPreviousData: true });

  return {
    data,
    error,
    isLoading,
    isValidating,
    // Wrapped so a click event is never passed to `mutate` as new data.
    retry: () => {
      void mutate();
    },
  };
}
