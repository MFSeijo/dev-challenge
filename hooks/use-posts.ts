import useSWR from "swr";
import type { Post } from "@/lib/types";

const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";

export function usePosts() {
  // No fetcher here: the global one from SWRProvider is used.
  const { data, error, isLoading, mutate } = useSWR<Post[], Error>(POSTS_URL);

  return {
    data,
    error,
    isLoading,
    // Wrapped so a click event is never passed to `mutate` as new data.
    retry: () => {
      void mutate();
    },
  };
}
