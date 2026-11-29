# Spec

Requirements taken from the challenge brief, each with acceptance criteria that can be
checked by hand or by a test. Work is done one requirement at a time, and every pull
request names the requirement it closes.

IDs starting with `R` come from the brief. IDs starting with `Q` are quality bars this
project sets for itself.

## Requirements from the brief

### R1 — Setup

- [x] The app is built with Next.js and TypeScript.
- [x] The code lives in a public GitHub repository.
- [x] `assumptions.md` exists at the project root and lists every presumed factor.

### R2 — Deployment

- [ ] Every push to `main` deploys the app to Vercel automatically.
- [ ] (Optional in the brief) Every pull request against `main` gets its own deployment.

### R3 — Listing

- [x] A `/posts` page exists.
- [x] It lists all posts returned by `GET https://jsonplaceholder.typicode.com/posts`.
- [x] Posts are shown as a list of card elements.

### R4 — Resilient requests

- [x] Requests are made with SWR.
- [x] A request is re-executed automatically when the connection comes back after
      being lost.
- [x] A request is re-executed automatically after an error.

### R5 — Search by user

- [ ] An HTML input lets the user enter a `userId`.
- [ ] Filtering uses `GET https://jsonplaceholder.typicode.com/posts?userId={value}`.
      Posts are not filtered in memory.

### R6 — Debounce

- [ ] Typing does not trigger one request per keypress. A request is made only after
      the user stops typing for a short time.

### R7 — Slow connection notice (optional in the brief)

- [ ] Uses the mechanism SWR provides for slow requests.
- [ ] A message tells the user the request is taking longer than expected.
- [ ] The message is removed once the listing or search request finishes.

## Quality bars set by this project

### Q1 — Every state has a screen

- [ ] Loading, error, empty result and stale-while-refreshing are all handled.
- [x] The error state has a Try again button that sends the request again.
- [ ] Input that is not a positive whole number shows a message and makes no request.

### Q2 — Types

- [ ] TypeScript runs in strict mode and the code has no `any`.

### Q3 — Tests and CI

- [ ] The fetcher, the debounce hook and the main UI states have tests.
- [ ] Lint, typecheck and tests run on every pull request.

### Q4 — Accessibility basics

- [ ] The input has a label, and notices are announced to screen readers.

### Q5 — Offline notice

- [ ] When the browser loses its connection, a notice says the app is offline and that
      the posts will refresh when the connection comes back.
- [ ] The notice disappears when the connection comes back.

## Out of scope

Not asked for, and left out on purpose: pagination, authentication, a backend or API
proxy, global state libraries, persisting data between visits, internationalization,
working offline (no service worker or offline cache; Q5 only tells the user they are
offline).

## Traceability

Filled in as each pull request merges.

| Requirement | Status | Evidence |
| --- | --- | --- |
| R1 | Done | `package.json`, `tsconfig.json`, `assumptions.md`, public repo `MFSeijo/dev-challenge` |
| R2 | In progress | Production deployment of `7e94b9f`; PR preview checked on the spec PR |
| R3 | Done | `app/posts/page.tsx`, `app/posts/posts-view.tsx`, `hooks/use-posts.ts`, `components/post-list.tsx`, `components/post-card.tsx` |
| R4 | Done | `hooks/use-posts.ts` calls `useSWR`; `app/swr-provider.tsx` sets `revalidateOnReconnect`, `shouldRetryOnError`, `errorRetryCount` and `errorRetryInterval` |
| R5 | Pending | |
| R6 | Pending | |
| R7 | Pending | |
| Q1 | In progress | Loading and error states with Try again in `app/posts/posts-view.tsx` |
| Q2 | In progress | `tsconfig.json` has `strict: true` |
| Q3 | Pending | |
| Q4 | Pending | |
| Q5 | Pending | |
