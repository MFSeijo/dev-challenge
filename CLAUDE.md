# Project guide

@AGENTS.md

A small Next.js app that lists posts from JSONPlaceholder and filters them by user.
It is a hiring challenge: the goal is a simple, correct solution that is easy to read
and defend, not a showcase of patterns.

## Source of truth

- `docs/spec.md` holds the requirements and their acceptance criteria. Do not build
  anything that is not in it. If something seems missing, propose a change to the spec
  first.
- `assumptions.md` records every decision made where the brief is not explicit. Any
  new decision goes there in the same pull request.

## Commands

| Command | Use |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types (`next typegen`), then TypeScript, no emit |
| `npm test` | Vitest, once (no watch mode) |

All of lint, typecheck, test and build must pass before a pull request is opened. CI
runs lint, typecheck and test on every pull request; Vercel builds it.

## Rules

- TypeScript strict. No `any`, no `@ts-ignore`, no non-null `!` to silence the compiler.
- No new dependency without a one-line reason in the pull request. SWR is the only
  data library.
- One requirement per pull request, branched from `main`. Small diffs.
- Prefer deleting code to adding options. No abstractions for cases that do not exist.
- UI copy is in English. Errors say what went wrong and what the user can do.
- Never commit secrets. Anything prefixed `NEXT_PUBLIC_` is sent to the browser.

## Structure

This is the target layout. Folders appear when the first file that needs them does.

```
app/          Routes and layouts, plus their client files (the SWR provider, a page's
              client view). Pages compose components and do not fetch.
components/   Presentational components. They receive props and render.
hooks/        Data and behavior. The only place that calls useSWR.
lib/          Framework-free code: the fetcher and shared types.
docs/         The spec.
```

Tests sit next to the file they test, as `name.test.ts` or `name.test.tsx`.

Each layer has one job:

- `lib/fetcher.ts` is the only code that calls `fetch`, and it throws on a non-OK
  response so SWR can retry.
- Hooks turn a request into state (`data`, `error`, `isLoading`, `isSlow`). They do not
  render.
- Components render what they are given. They do not know where data comes from.
- The fetcher reaches hooks through `SWRConfig`, so tests can replace it without
  touching components.

## Extending the app

To add another resource, for example users or comments:

1. Add its type to `lib/types.ts`.
2. Add a hook in `hooks/` that builds the key and calls `useSWR`. Reuse the global
   fetcher and retry settings.
3. Add presentational components in `components/`.
4. Add the route in `app/`, composing the hook and the components.
5. Add the requirement to `docs/spec.md` before writing the code.

Nothing in the existing files should need to change for a new resource. If it does,
that is a sign something is in the wrong layer.
