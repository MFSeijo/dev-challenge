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
- **A failed request is retried 3 times (`errorRetryCount: 3`).** SWR's default is to
  retry forever. Three retries with SWR's growing wait give a short outage time to clear
  without sending requests to a broken API forever. After that, the Try again button,
  focusing the tab or getting the connection back starts a new round.
- **The first retry comes 2 to 4 seconds after an error (`errorRetryInterval: 2000`).**
  SWR waits the interval times 1–2 before the first retry, times 2–5 before the second
  and times 4–11 before the third. With SWR's default of 5 seconds (10 on 2G or
  data-saver connections), someone looking at the error could wait up to 10 or 20
  seconds for the first retry. With 2 seconds, all three retries happen within 14 to 36
  seconds. The wait starts after a request has failed, so a short interval never
  overlaps requests, and SWR does not use up retries while the browser is offline or the
  tab is hidden. It waits for the connection or the focus to come back instead.
- **The error state has a Try again button.** Once the automatic retries run out, the
  button sends the request again so the user is never stuck on an error. While a request
  is in flight it is disabled and reads "Retrying…".
- **Known edge, accepted: Try again can start a second round of retries.** If the
  button is pressed while SWR is waiting to retry, the retry already scheduled still
  runs, so one round can go past 3 retries. Requests never overlap, because SWR
  deduplicates them, and the extra requests are a few at most. Writing custom retry
  logic to prevent it would cost more than it saves.
- **Posts already on screen stay visible if a later refresh fails.** Replacing a working
  list with an error would hide data the user can still read.
- **Responses are trusted to match the `Post` type.** JSONPlaceholder's response shape
  is fixed. Checking it at runtime would need a schema library that the brief does not
  ask for.

## Listing

- **Each card shows its author as "User N".** R5 filters posts by `userId`, and seeing
  the `userId` on every card is how the filter can be checked.

## Search

- **An empty input shows every post.** The brief only describes filtering by
  `userId`; clearing the input goes back to the full list from `/posts`.

## Connection

- **An offline notice (Q5) is added even though the brief does not ask for it.** The
  users are often on unstable connections, and the notice tells them why nothing loads
  and that the posts will refresh on their own when the connection returns.

## Deployment

- **`main` is the production branch.** Pull requests against `main` get a Vercel
  preview deployment, which covers the optional part of step 2.
