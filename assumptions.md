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
