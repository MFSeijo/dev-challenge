"use client";

import { useState } from "react";
import { OfflineNotice } from "@/components/offline-notice";
import { PostResults } from "@/components/post-results";
import { UserIdField } from "@/components/user-id-field";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useOnlineStatus } from "@/hooks/use-online-status";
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
  const { data, error, isLoading, isSlow, isValidating, retry } =
    usePosts(filter);
  const online = useOnlineStatus();

  return (
    <>
      <OfflineNotice offline={!online} />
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
          isSlow={isSlow}
          isValidating={isValidating}
          onRetry={retry}
        />
      </div>
    </>
  );
}
