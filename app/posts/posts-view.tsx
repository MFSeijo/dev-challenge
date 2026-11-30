"use client";

import { useState } from "react";
import { PostResults } from "@/components/post-results";
import { UserIdField } from "@/components/user-id-field";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usePosts } from "@/hooks/use-posts";
import { parseUserIdFilter } from "@/lib/user-id-filter";

// Covers the gap between two taps on a phone keypad, so typing "10" makes one
// request instead of two. See assumptions.md.
const SEARCH_DELAY_MS = 500;

// Client half of /posts: the page stays a Server Component so it can export
// metadata, and this file composes the hooks with the components.
export function PostsView() {
  const [input, setInput] = useState("");
  // The request key and the validation message both come from the debounced
  // value, so they always describe the same search.
  const filter = parseUserIdFilter(useDebouncedValue(input, SEARCH_DELAY_MS));
  const { data, error, isLoading, isValidating, retry } = usePosts(filter);

  return (
    <>
      <UserIdField
        value={input}
        invalid={filter.kind === "invalid"}
        onChange={setInput}
      />
      <div className="mt-6">
        <PostResults
          filter={filter}
          posts={data}
          error={error}
          isLoading={isLoading}
          isValidating={isValidating}
          onRetry={retry}
        />
      </div>
    </>
  );
}
