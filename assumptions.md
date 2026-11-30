# Assumptions

Decisions made where the brief is not explicit. This file grows with each step of the
challenge.

## Setup

- **Next.js App Router with TypeScript in strict mode.** The brief asks for Next.js and
  TypeScript; the App Router is the current default for new projects.
- **Tailwind CSS for styling.** The brief points to Tailwind for the card examples and
  leaves the choice open. It is wired through its PostCSS plugin, as the Next.js CSS
  guide shows.
- **Next.js defaults, no `next.config.ts`.** Nothing in the brief needs Cache
  Components or other opt-in features: the data is fetched in the browser with SWR.
- **System font stack, no web fonts.** The users are on slow connections, so the app
  does not make them download a font file.
- **npm as the package manager.** No preference is stated.
- **`/` redirects to `/posts`.** The brief only defines `/posts`, so the root sends
  visitors there instead of showing an empty page.

## Requests

- **One SWR configuration for the whole app.** `app/swr-provider.tsx` wraps the root
  layout, so every hook shares the fetcher and the retry settings.
- **Failed requests are retried until one succeeds (`errorRetryCount` is not set).**
  The brief asks for a request to be re-executed after an error and sets no limit, and
  retrying forever is SWR's default. With a cap of 3, the retries were over in 14 to 36
  seconds. After that only an `online` event, focusing the tab or Try again sent the
  request again, so an outage the browser does not notice (the API is down, or a Wi-Fi
  network has no way out) left the page waiting for the user. SWR does not read
  `navigator.onLine` when the page loads, so a page opened without a connection spent
  its 3 retries in that half minute too; it still refreshed when the connection came
  back, because the browser fires `online` then. SWR's wait keeps growing until it
  reaches 4 to 13 minutes between retries, from the 8th on, so a long outage costs a
  handful of requests an hour.
- **The first retry comes 2 to 4 seconds after an error (`errorRetryInterval: 2000`).**
  SWR waits the interval times 1–2 before the first retry, times 2–5 before the second
  and times 4–11 before the third, and the range keeps doubling up to the 8th retry.
  With SWR's default of 5 seconds (10 on 2G or data-saver connections), someone looking
  at the error could wait up to 10 or 20 seconds for the first retry. With 2 seconds,
  the first three retries come about 2–4, 4–10 and 8–22 seconds apart. The wait starts
  after a request has failed, so a short interval never overlaps requests, and SWR does
  not retry while the browser is offline or the tab is hidden. It waits for the
  connection or the focus to come back instead.
- **A request with no full answer within 20 seconds fails (`AbortSignal.timeout` in
  `lib/fetcher.ts`).** Without a limit, a request that hangs without failing never
  becomes an error: SWR never retries it, Try again never shows and the slow notice
  stays up for good. The limit also covers downloading the body. 20 seconds is about
  twice what the full list needs on the slowest connection Chrome reports (slow 2G:
  round trips of about 2 seconds and 50 kbps). A first request takes about four round
  trips (DNS, TCP, TLS and the request itself), about 8 seconds, and the full list is
  7 KB compressed, about 1.2 seconds more (measured on 2026-11-30). A shorter limit
  would cut off slow requests that were about to arrive, and the retry would download
  the list again from the start. A longer one would leave a hung request, and the
  disabled "Retrying…" button, on screen for longer.
- **The error state has a Try again button.** Retries never stop, but the wait between
  them grows to minutes, so the button sends the request right away instead of waiting
  for the next one. While a request is in flight it is disabled and reads "Retrying…".
- **The error message says the page keeps trying.** SWR retries on its own, and while
  offline it waits for the connection, which is what the offline notice says too.
  Asking the user to check their connection and try again would suggest that nothing
  happens until they act. When a search fails, the message names the user searched
  for ("Could not load the posts by user 5."), so it is clear which request failed even
  when an earlier list is still on screen.
- **Known edge, accepted: Try again can start a second chain of retries.** If the
  button is pressed while SWR is waiting to retry and that request fails too, it
  schedules retries of its own, while the retry scheduled before still runs and can
  keep its own chain going. Once the connection is back, each chain ends with its next
  request, which succeeds. Requests never overlap: the button is disabled while one is
  in flight, and a retry that comes while a request is running joins it instead of
  sending another. After a few failures each chain waits minutes between retries, so
  the extra requests are few. Writing custom retry logic to prevent it would cost more
  than it saves.
- **Posts already on screen stay visible if a later refresh fails.** Replacing a working
  list with an error would hide data the user can still read. The list is dimmed and a
  notice says the posts could not be loaded and that the last ones that loaded are
  shown, with a Try again button.
- **Responses are trusted to match the `Post` type.** JSONPlaceholder's response shape
  is fixed. Checking it at runtime would need a schema library that the brief does not
  ask for.

## Listing

- **Each card shows its author as "User N".** R5 filters posts by `userId`, and seeing
  the `userId` on every card is how the filter can be checked.

## Search

- **An empty input shows every post.** The brief only describes filtering by
  `userId`; clearing the input goes back to the full list from `/posts`.
- **The search waits 500 ms after the last keystroke.** On a phone keypad the gap
  between two taps is about 300–400 ms, so 500 ms lets "10" make one request instead of
  two ("1", then "10"). On a slow connection every extra request is costly, and half a
  second still feels immediate. What is debounced is the value that builds the SWR key,
  not the fetch: SWR only ever sees the settled value.
- **The validation message uses the debounced value too.** The message and the request
  key come from the same value, so they always describe the same search. The message
  appears when the user stops typing, not on every keystroke.
- **Only positive whole numbers are searched.** Spaces around the number are ignored and
  leading zeros are dropped ("007" searches user 7). Anything else shows a message and
  makes no request: the hook passes `null` as the SWR key, which is how SWR skips a
  request.
- **The user ID is checked as text and never turned into a number.** A regular
  expression accepts digits only, so a long number such as twenty 9s is still a valid
  positive whole number and is sent exactly as typed. Passing it through `Number` would
  turn it into `100000000000000000000`, or into `1e+22` with two more digits. A length
  cap would need an arbitrary limit and would reject input the spec calls valid. The
  API answers an unknown user with an empty list, and the empty state says so.
- **Known edge, accepted: an ID with many thousands of digits cannot be searched.** The
  URL gets too long for the API: it answered HTTP 200 with 8,000 digits and HTTP 431
  with 16,000 (checked on 2026-11-29). That request fails and is retried like any
  other, and the error notice shows. Reaching it means pasting thousands of digits,
  and a length cap would need an arbitrary limit, so the input has no `maxLength`.
- **Invalid input hides the list.** While a search loads, the previous list stands in
  for results that are on their way. For invalid input nothing is on its way, and a list
  under the error message would read as its results.
- **While a new search loads, the previous list stays on screen, dimmed.** SWR's
  `keepPreviousData` keeps the list from disappearing and coming back on every search.
  A "Loading posts by user N…" notice says the list is not the new result yet, because
  dimming alone is not announced to screen readers.
- **A dimmed list is shown at 75% opacity.** At 50% the post body fell to about 2.6:1
  against the background, under the 4.5:1 that WCAG asks for text. At 75% titles and
  bodies stay above 4.5:1 in light and dark mode.
- **Known edge, accepted: the "User N" label of a dimmed card is about 3:1 in light
  mode.** It is small gray text (`neutral-500`). One shade darker (`neutral-600`) only
  reaches 4.1:1 at 75%, and the shade that passes is the body's, which would make the
  label look as important as the post. The list is only dimmed while it is out of date,
  under a message that says so. In dark mode the label stays above 4.5:1.
- **A user with no posts gets an empty state.** For example "User 11 has no posts."

## Connection

- **An offline notice (Q5) is added even though the brief does not ask for it.** The
  users are often on unstable connections, and the notice tells them why nothing loads
  and that the posts will refresh on their own when the connection returns.
- **The slow notice uses SWR's own timing (`loadingTimeout` is not set).** SWR calls
  `onLoadingSlow` after 3 seconds, or after 5 seconds when the browser reports a 2G or
  data-saver connection. The brief asks for a notice when a request takes longer than
  expected, and what is expected depends on the connection: on 2G the full list takes
  several seconds even when nothing is wrong. With a fixed 3 seconds the notice would
  show on almost every load and stop meaning anything. Only Chromium browsers report
  the connection type (the Network Information API), and SWR reads it once when the
  page loads, so Safari and Firefox always wait 3 seconds.
- **The slow notice belongs to one search.** It replaces the loading text in the same
  status line and only counts while the search SWR reported as slow is still the
  current one and still loading. It goes away when that request succeeds or fails,
  and as soon as the search changes. A request that hangs fails after 20 seconds (see
  Requests), so the notice goes away then too. After an error it is cleared, so a retry
  waits for its own timeout before showing it again. Errors take its place, because the
  error notice already tells the user what happened.
- **Known edge, accepted: going back to a search that is still slow may not show the
  notice.** SWR reuses the request that is already in flight and does not start a new
  timer. The notice can be missing in that case, but it can never get stuck.
- **The offline notice trusts the browser's `online` and `offline` events.**
  `navigator.onLine` being false is reliable. Being true does not prove there is
  internet (a Wi-Fi network with no way out, for example). In that case the requests
  fail and the error notice with Try again shows instead. SWR listens to the same
  events to refresh on reconnect, so the notice and the refresh always agree.
- **The page is first rendered as online.** The server cannot know the browser's
  connection. React uses the server's value while hydrating, so the HTML matches, then
  reads the real value right after. Rendering `navigator.onLine` directly would make the
  server and browser HTML differ and cause a hydration error.
- **The offline notice lives on `/posts`, not in the layout.** It talks about the posts,
  and `/posts` is the only page. Moving it to the layout would be an abstraction for
  pages that do not exist.

## Tests

- **Vitest, with React Testing Library and jsdom.** Of the two unit test runners the
  Next.js docs cover, Vitest needs the least setup: it runs TypeScript and ESM as they
  are, and needs one config file. Jest would add `jest-environment-jsdom`, `ts-node`,
  `@types/jest`, `@testing-library/jest-dom` and a setup file. The Next.js guide also
  installs `@vitejs/plugin-react` and `vite-tsconfig-paths`; neither is needed, because
  Vite 8 reads the `@/` paths from `tsconfig.json` (`resolve.tsconfigPaths`) and
  transforms JSX on its own.
- **Tests sit next to the code they test.** Each `name.test.ts(x)` is beside its file,
  and TypeScript and ESLint check tests like any other code.
- **Hook tests use real SWR, swapped through `SWRConfig`.** Each test gets a fake fetcher
  whose requests it answers by hand, a fresh cache and no automatic retries, and moves
  time with fake timers. Every step is then decided by the test, so nothing depends on
  real time and CI cannot be flaky. SWR's own retry logic is SWR's to test; the app only
  sets its options.
- **CI runs on Node 26.** It is the current active LTS and the version used to develop
  the app. Vitest 5 and jsdom 31 need Node 22.22, 24.15 or 26, which is why the README
  asks for more than the Node 20.9 Next.js needs.
- **CI does not run the build.** Vercel builds every pull request for its preview and
  reports the result on the pull request, so building in CI as well would repeat it.

## Deployment

- **`main` is the production branch.** Pull requests against `main` get a Vercel
  preview deployment, which covers the optional part of step 2.
