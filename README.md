# Dev Challenge

A small Next.js app that lists posts from
[JSONPlaceholder](https://jsonplaceholder.typicode.com/) and lets you filter them by
the user who wrote them. It is built for people on slow or unstable connections.

**Live:** https://dev-challenge-ms2026.vercel.app

- [docs/spec.md](docs/spec.md) lists every requirement, its acceptance criteria and the
  evidence that it is met.
- [assumptions.md](assumptions.md) records the decisions made where the brief is not
  explicit.

## Requirements

- Node.js 26, the recommended version and the one CI uses.
- npm

## Run locally

```
npm install
npm run dev
```

Then open http://localhost:3000, which redirects to `/posts`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate the route types, then check types without emitting files |
| `npm test` | Run the tests once with Vitest |

## Try the connection states

These steps use Chrome DevTools and work both on the live site and locally. Open
DevTools and go to the **Network** tab. Throttling is set in the menu that reads
"No throttling".

### Offline

1. Open `/posts` and wait for the posts to load.
2. Set throttling to **Offline**. A banner says you are offline and that the posts will
   refresh on their own when the connection comes back.
3. Type a user ID, for example `5`. The list is dimmed, and an error says the posts by
   user 5 could not be loaded, that the page keeps trying on its own, and offers Try
   again.
4. Set throttling back to **No throttling**. The banner goes away and the posts for user
   5 load on their own, with no click.

### Slow connection

1. In the throttling menu, choose **Add…** and create a profile with a latency of
   5000 ms. Select it.
2. Type a user ID, for example `4`. "Loading posts by user 4…" shows first.
3. After 3 seconds it changes to "Posts by user 4 are taking longer than expected to
   load". It takes 5 seconds if Chrome reports a 2G or data-saver connection.
4. The message goes away when the posts arrive. It also goes away at once if you change
   the search.

### A request that never answers

1. Open `/posts` with no throttling. In the throttling menu, choose **Add…** and create
   a profile with a latency of 25000 ms. Select it.
2. Type a user ID, for example `4`. After 3 seconds the slow message shows.
3. After 20 seconds the request is given up: an error says the posts by user 4 could
   not be loaded and that the page keeps trying on its own, and offers Try again.
4. Set throttling back to **No throttling**. The posts for user 4 load on their own
   within about half a minute, or press Try again once it is enabled.

### Error

1. Right-click the request to `jsonplaceholder.typicode.com` and choose **Block request
   URL**, then reload the page.
2. An error says the posts could not be loaded, that the page keeps trying on its own,
   and offers Try again. The Network tab shows the automatic retries, about 2–4, 4–10,
   8–22 and 16–46 seconds apart. They do not stop, and the waits keep growing, up to 4
   to 13 minutes. The button reads "Retrying…" while each one runs.
3. Unblock the URL in the **Network request blocking** panel and press Try again. The
   posts load.

### Search input

- Type `abc`, `0` or `-3`: a message asks for a positive whole number and no request is
  made.
- Type `11`: the page says user 11 has no posts.

## Deployment

GitHub Actions runs lint, typecheck and the tests on every pull request and on every
push to `main`.

The repository is connected to Vercel. Every push to `main` deploys to production and
every pull request against `main` gets its own preview deployment.

## How I worked with AI

I built this with Claude, mostly through Claude Code, an AI coding agent, and kept every
step traceable:

- **Spec first.** Before any feature code, [docs/spec.md](docs/spec.md) listed the brief's
  requirements with acceptance criteria, plus quality bars I set myself (Q1–Q5).
  [CLAUDE.md](CLAUDE.md) is the guide the agent follows: layers, rules and commands.
- **A plan before each change.** For each code pull request (#2–#6), the agent proposed
  a short plan, and I approved or adjusted it before any code was written.
- **One pull request per requirement, or several when they are closely linked.** A
  pull request that covers several says why in its description. The traceability table
  in the spec lists the same pull requests for each requirement.

  | Pull request | Requirements |
  | --- | --- |
  | [`7e94b9f`](https://github.com/MFSeijo/dev-challenge/commit/7e94b9f) (setup, before the first pull request) | R1 Setup, R2 Deployment (Vercel connected to `main`) |
  | [#1](https://github.com/MFSeijo/dev-challenge/pull/1) | None: spec, project guide and AI skills |
  | [#2](https://github.com/MFSeijo/dev-challenge/pull/2) | R3 Listing, R4 Resilient requests, Q1 Every state has a screen (loading, error and Try again) |
  | [#3](https://github.com/MFSeijo/dev-challenge/pull/3) | R5 Search by user, R6 Debounce, Q1 (empty, stale and invalid input), Q4 Accessibility basics (label and status line) |
  | [#4](https://github.com/MFSeijo/dev-challenge/pull/4) | R7 Slow connection notice, Q5 Offline notice, Q4 (notices) |
  | [#5](https://github.com/MFSeijo/dev-challenge/pull/5) | Q3 Tests and CI |
  | [#6](https://github.com/MFSeijo/dev-challenge/pull/6) | R4 (20-second timeout, retries without a cap), R7 (the notice cannot stay up), Q1 (error message), Q3 (two tests and one test file) |
  | [#7](https://github.com/MFSeijo/dev-challenge/pull/7) | R2 (evidence), Q2 Types, final docs |

- **The same checks on every pull request.** Lint, typecheck and build ran before each
  one, and so did a review of the diff against the spec and the rules in `CLAUDE.md`.
  In #1 I followed the steps of the `review-pr` skill by hand, because that pull request
  is the one that adds the skill. From #2 on, the review ran as the skill. From #5 on,
  the tests ran too, and CI runs lint, typecheck and the tests on GitHub.
- **I tested the feature pull requests by hand** (#2, #3, #4 and #6) on their Vercel
  previews, following the steps in their descriptions, before merging them.
