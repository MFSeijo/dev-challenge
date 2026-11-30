import { useState } from "react";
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
  const key = postsKey(filter);
  // The key whose request SWR reported as slow. SWR only reports a key while it
  // is still the current one.
  const [slowKey, setSlowKey] = useState<string | null>(null);

  // No fetcher here: the global one from SWRProvider is used.
  // With keepPreviousData, while a new search loads `data` is the last list
  // that loaded, and `isLoading` is true because the new key has no data yet.
  const { data, error, isLoading, isValidating, mutate } = useSWR<
    Post[],
    Error
  >(key, {
    keepPreviousData: true,
    // Called after SWR's loadingTimeout, left at its default (assumptions.md).
    onLoadingSlow: (reportedKey) => setSlowKey(reportedKey),
    // A failed key has no data, so a retry makes `isLoading` true again.
    // Clearing here lets the retry wait for its own timeout.
    onError: () => setSlowKey(null),
  });

  return {
    data,
    error,
    isLoading,
    // Derived: it ends when the request succeeds or fails (`isLoading` turns
    // false) and as soon as the search changes (the keys stop matching).
    isSlow: isLoading && slowKey === key,
    isValidating,
    // Wrapped so a click event is never passed to `mutate` as new data.
    retry: () => {
      void mutate();
    },
  };
}
