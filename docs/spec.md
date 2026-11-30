# Spec

Requirements taken from the challenge brief, each with acceptance criteria that can be
checked by hand or by a test. Work is done one requirement at a time, or a few closely
linked ones together, and every pull request names the requirements it closes.

IDs starting with `R` come from the brief. IDs starting with `Q` are quality bars this
project sets for itself.

## Requirements from the brief

### R1 — Setup

- [x] The app is built with Next.js and TypeScript.
- [x] The code lives in a public GitHub repository.
- [x] `assumptions.md` exists at the project root and lists every presumed factor.

### R2 — Deployment

- [x] Every push to `main` deploys the app to Vercel automatically.
- [x] (Optional in the brief) Every pull request against `main` gets its own deployment.

### R3 — Listing

- [x] A `/posts` page exists.
- [x] It lists all posts returned by `GET https://jsonplaceholder.typicode.com/posts`.
- [x] Posts are shown as a list of card elements.

### R4 — Resilient requests

- [x] Requests are made with SWR.
- [x] A request is re-executed automatically when the connection comes back after
      being lost.
- [x] A request is re-executed automatically after an error.
- [x] A request with no answer within 20 seconds counts as an error, so it is retried
      too.

### R5 — Search by user

- [x] An HTML input lets the user enter a `userId`.
- [x] Filtering uses `GET https://jsonplaceholder.typicode.com/posts?userId={value}`.
      Posts are not filtered in memory.

### R6 — Debounce

- [x] Typing does not trigger one request per keypress. A request is made only after
      the user stops typing for a short time.

### R7 — Slow connection notice (optional in the brief)

- [x] Uses the mechanism SWR provides for slow requests.
- [x] A message tells the user the request is taking longer than expected.
- [x] The message is removed once the listing or search request finishes.

## Quality bars set by this project

### Q1 — Every state has a screen

- [x] Loading, error, empty result and stale-while-refreshing are all handled.
- [x] The error state has a Try again button that sends the request again.
- [x] The error message says the page keeps trying on its own and that Try again
      retries now.
- [x] Input that is not a positive whole number shows a message and makes no request.

### Q2 — Types

- [x] TypeScript runs in strict mode and the code has no `any`.

### Q3 — Tests and CI

- [x] The fetcher, the debounce hook and the main UI states have tests.
- [x] Lint, typecheck and tests run on every pull request.

### Q4 — Accessibility basics

- [x] The input has a label, and notices are announced to screen readers.

### Q5 — Offline notice

- [x] When the browser loses its connection, a notice says the app is offline and that
      the posts will refresh when the connection comes back.
- [x] The notice disappears when the connection comes back.

## Out of scope

Not asked for, and left out on purpose: pagination, authentication, a backend or API
proxy, global state libraries, persisting data between visits, internationalization,
working offline (no service worker or offline cache; Q5 only tells the user they are
offline).

## Traceability

One row per requirement, with the pull requests (or the setup commit) that delivered it
and the file or test that shows it. The README lists the same pull requests. Tests are
named as `describe > it` in the `*.test.ts(x)` files.

| Requirement | Status | Pull request | Evidence |
| --- | --- | --- | --- |
| R1 | Done | `7e94b9f` | Next.js 16 and TypeScript in `package.json` and `tsconfig.json`; `assumptions.md` at the root; public repo `MFSeijo/dev-challenge` |
| R2 | Done | `7e94b9f`, #7 | Vercel was connected to `main` at setup, and #7 records the evidence. Every merge to `main` (#1–#6) has a successful Vercel production deployment in its GitHub commit status, and every pull request has a Vercel preview check. Live at https://dev-challenge-ms2026.vercel.app |
| R3 | Done | #2 | `app/posts/page.tsx`, `app/posts/posts-view.tsx`, `components/post-list.tsx`, `components/post-card.tsx`; tests `usePosts request key > requests every post when the box is empty` and `PostResults > lists the posts once they load, with nothing in the status line` |
| R4 | Done | #2, #6 | `useSWR` in `hooks/use-posts.ts`; `revalidateOnReconnect`, `shouldRetryOnError` and `errorRetryInterval` in `app/swr-provider.tsx`, with no retry cap; 20-second timeout in `lib/fetcher.ts`, test `fetcher > fails, so SWR retries it, when no full answer arrives within 20 seconds`. Reconnect and retry are SWR's own behavior, so they were checked by hand on the #2 and #6 previews (offline and back, blocked URL, hung request) rather than in tests |
| R5 | Done | #3 | `components/user-id-field.tsx`; `?userId=` built with `URLSearchParams` in `hooks/use-posts.ts`, with no filtering in memory; test `usePosts request key > requests /posts?userId=3 when searching user 3` |
| R6 | Done | #3 | `hooks/use-debounced-value.ts`, used with 500 ms in `app/posts/posts-view.tsx`; tests `useDebouncedValue > …` (3) and `PostsView search > makes one request for user 10 when 1 and 0 are typed 200 ms apart` (added in #6) |
| R7 | Done | #4, #6 | `onLoadingSlow` and `isSlow` in `hooks/use-posts.ts`; tests `usePosts isSlow > …` (9), `PostResults > replaces the loading text with the slow message while a search is slow`. Since #6 a request with no answer fails after 20 seconds, so the message cannot stay up |
| Q1 | Done | #2, #3, #6 | `components/post-results.tsx`, `lib/user-id-filter.ts`; tests `PostResults > …` (14), `parseUserIdFilter > …`, `usePosts request key > makes no request for invalid input` |
| Q2 | Done | #7 | `strict: true` in `tsconfig.json`; `@typescript-eslint/no-explicit-any` and `@typescript-eslint/ban-ts-comment` are errors (from `eslint-config-next/typescript`), `@typescript-eslint/no-non-null-assertion` too (`eslint.config.mjs`), and CI runs lint on every pull request |
| Q3 | Done | #5, #6 | 53 tests in 7 files next to the code (#6 added the fetcher timeout test and `app/posts/posts-view.test.tsx`); `.github/workflows/ci.yml`, whose first run on #5 passed |
| Q4 | Done | #3, #4 | Label in `components/user-id-field.tsx`; `role="status"` regions that stay on the page in `components/post-results.tsx` and `components/offline-notice.tsx`; errors use `role="alert"`; test `PostResults > keeps the same status element when its text changes, so screen readers announce it`. Checked in code and tests, not yet with a screen reader |
| Q5 | Done | #4 | `hooks/use-online-status.ts`, `components/offline-notice.tsx`; tests `useOnlineStatus > …` (3), including hydration while offline |
