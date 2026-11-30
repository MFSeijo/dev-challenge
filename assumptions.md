# Assumptions

Decisions made where the brief is not explicit, grouped by area. Each one says what was
chosen and why.

## Key decisions

- **No backend of its own.** The browser calls JSONPlaceholder directly (see below).
- **SWR for every request, with one shared configuration.** Failed requests are retried
  until one succeeds, the first retry comes 2 to 4 seconds after an error, and a request
  with no answer fails after 20 seconds.
- **The search waits 500 ms after the last keystroke** and only accepts positive whole
  numbers, which are kept as text.
- **A list on screen stays, dimmed, until a newer one replaces it**, and every state
  has its own message: loading, slow, error, empty, invalid input and offline.
- **The slow notice uses SWR's own timing:** 3 seconds, or 5 on 2G and data-saver
  connections.
- **Vitest and React Testing Library for tests, CI on Node 26**, and Vercel deploys
  `main` and every pull request.

## Why there is no backend of its own

The browser calls JSONPlaceholder directly. There is no API route or proxy in between.

1. The brief's introduction gives "TypeScript (TS) for the frontend and the backend"
   as a reason to choose Next.js, but none of its five steps asks for an endpoint of its
   own.
2. Steps 3 and 4 name the JSONPlaceholder URLs, and step 4 asks to filter "using the
   endpoint".
3. There is TypeScript on the server side: `/posts` and the redirect from `/` are
   Server Components.
4. A Route Handler working as a proxy would add a network hop, and a point of failure,
   for users who are already on bad connections.
5. It would be code the brief does not ask for.

A route of its own would pay off to cache responses on the server or to hide an API
key. JSONPlaceholder needs no key, and nothing in the brief asks for a server cache.

## Setup

- **Next.js App Router with TypeScript in strict mode.** The brief asks for Next.js and
  TypeScript; the App Router is the current default for new projects.
- **Tailwind CSS for styling.** The brief points to Tailwind for the card examples and
  leaves the choice open.
- **Next.js defaults, no `next.config.ts`.** Nothing in the brief needs Cache
  Components or other opt-in features: the data is fetched in the browser with SWR.
- **System font stack, no web fonts.** The users are on slow connections, so the app
  does not make them download a font file.
- **npm as the package manager.** No preference is stated.
- **`/` redirects to `/posts`.** The brief only defines `/posts`, so the root sends
  visitors there instead of showing an empty page.

## Requests

- **One SWR configuration for the whole app.** Every hook shares the fetcher and the
  retry settings, so they are set in one place.
- **Failed requests are retried until one succeeds (`errorRetryCount` is not set).**
  The brief asks for a request to be re-executed after an error and sets no limit, and
  retrying forever is SWR's default. It covers failures the browser does not notice,
  such as the API being down or a Wi-Fi network with no way out: no `online` event
  comes for them, so with a cap the page would wait for the user. SWR's wait keeps
  growing until it reaches 4 to 13 minutes between retries, so a long outage costs a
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
- **A request with no full answer within 20 seconds fails.** Without a limit, a request
  that hangs never becomes an error, so SWR never retries it and the slow notice stays
  up for good. 20 seconds is about twice what the full list (7 KB compressed) needs on
  the slowest connection Chrome reports, so a slow request that would still arrive is
  not cut off and downloaded again from the start. A longer limit would keep a hung
  request, and the disabled "Retrying…" button, on screen for longer.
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
  button's request fails while SWR is waiting to retry, it schedules retries of its
  own, and each chain ends with its first request after the connection is back.
  Requests never overlap, because the button is disabled while one is in flight and a
  retry that comes during a request joins it. After a few failures each chain waits
  minutes between retries, so custom retry logic to prevent it would cost more than it
  saves.
- **A list already on screen stays there, dimmed, until a newer one replaces it.** This
  covers a new search that is still loading (SWR's `keepPreviousData`) and a request
  that failed. Swapping a list the user can still read for a loading or error screen
  would hide it, and it would disappear and come back on every search. A notice says why
  the list is dimmed: "Loading posts by user N…", or that the posts could not be loaded
  and the last ones that loaded are shown, with Try again. Dimming alone is not
  announced to screen readers. A previous list that was empty has nothing to show, so it
  counts as no posts, and the loading or error message shows on its own.
- **A dimmed list is shown at 75% opacity.** At 50% the post body fell to about 2.6:1
  against the background, under the 4.5:1 that WCAG asks for text. At 75% titles and
  bodies stay above 4.5:1 in light and dark mode.
- **Known edge, accepted: the "User N" label of a dimmed card is about 3:1 in light
  mode.** One shade darker only reaches 4.1:1 at 75%, and the body's shade, which
  passes, would make the label look as important as the post. The list is only dimmed
  while a message above it says it is out of date, and in dark mode the label stays
  above 4.5:1.
- **Responses are trusted to match the `Post` type.** JSONPlaceholder's response shape
  is fixed. Checking it at runtime would need a schema library that the brief does not
  ask for.

## Listing

- **All 100 posts are shown on one page, without pagination.** The API sends them all
  in one response of 7 KB compressed, so splitting them into pages would not save any
  download, and the spec leaves pagination out of scope.
- **Each card shows its author as "User N".** R5 filters posts by `userId`, and seeing
  the `userId` on every card is how the filter can be checked.
- **The first letter of each title and body is capitalized.** JSONPlaceholder's text is
  all lowercase. Capitalizing it with CSS makes titles and bodies read like sentences,
  while the text in the page stays exactly as the API sent it.

## Search

- **The input is `type="text"` with `inputMode="numeric"`, not `type="number"`.**
  `inputMode="numeric"` still opens the number keypad on phones. With `type="number"`,
  the browser reports anything it cannot read as a number (such as "-" or "1e") as an
  empty value, so invalid input would show every post instead of the message. A user ID
  is a label, not a quantity, and the HTML standard says `type="number"` is not meant
  for values that only happen to be digits.
- **An empty input shows every post.** The brief only describes filtering by
  `userId`; clearing the input goes back to the full list from `/posts`.
- **The search is not kept in the page URL.** The brief asks for a filter on the page,
  not for links to a filtered list. Keeping it in the URL would mean syncing the input
  with the router, code the brief does not ask for. Reloading the page or sharing its
  link shows every post.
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
  makes no request.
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
  so the input has no `maxLength` (see the entry above on length caps).
- **Invalid input hides the list.** While a search loads, the previous list stands in
  for results that are on their way (see Requests). For invalid input nothing is on its
  way, and a list under the error message would read as its results.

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
- **The slow notice belongs to one search.** It replaces the loading text and only
  shows while the search SWR reported as slow is the current one and still loading. It
  goes away when that request succeeds or fails, and as soon as the search changes. A
  request that hangs fails after 20 seconds (see Requests), so the notice goes away
  then too. After an error, a retry waits for its own timeout before showing it again.
  Errors take its place, because the error notice already tells the user what happened.
- **Known edge, accepted: going back to a search that is still loading does not always
  show the slow notice.** If SWR had already reported that search as slow, the notice
  comes back (test "is true again when going back to a search that is still slow"). It
  stays hidden when the search was left before SWR reported it as slow, or when another
  search was reported slow in between: SWR reuses the request already in flight and
  does not start a new timer. The notice can be missing then, but it can never get
  stuck.
- **The offline notice trusts the browser's `online` and `offline` events.**
  `navigator.onLine` being false is reliable. Being true does not prove there is
  internet (a Wi-Fi network with no way out, for example). In that case the requests
  fail and the error notice with Try again shows instead. SWR refreshes on the same
  `online` event that hides the notice.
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
- **Hook tests use real SWR, swapped through `SWRConfig`.** Each test gets a fake fetcher
  whose requests it answers by hand, a fresh cache and no automatic retries, and moves
  time with fake timers. Every step is then decided by the test, so nothing depends on
  real time and CI cannot be flaky. SWR's own retry logic is SWR's to test; the app only
  sets its options.
- **CI runs on Node 26, and the README recommends it.** It is the current active LTS
  and the version the app was developed on. jsdom 31.0.1 needs Node 22.22.2 or newer in
  the 22 line, 24.15 or newer in the 24 line, or 26 and newer. Vitest 5.1.2 needs 22.12,
  24 or 26, and Next.js 16.4.6 only needs 20.9.
- **CI does not run the build.** Vercel builds every pull request for its preview and
  reports the result on the pull request, so building in CI as well would repeat it.

## Deployment

- **`main` is the production branch.** Pull requests against `main` get a Vercel
  preview deployment, which covers the optional part of step 2.
