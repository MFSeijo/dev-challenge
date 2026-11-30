# Dev Challenge

A small Next.js app that lists posts from
[JSONPlaceholder](https://jsonplaceholder.typicode.com/) and lets you filter them by
the user who wrote them. It is built for people on slow or unstable connections.

**Live:** _added after the first deployment_

## Requirements

- Node.js 22.22.2 or newer in the 22 line, 24.15 or newer in the 24 line, or 26 and
  newer. Node 26 is recommended, and it is what CI uses. The app itself only needs
  Node 20.9; the higher versions are required by the test tools (Vitest and jsdom).
- npm

## Run locally

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate the route types, then check types without emitting files |
| `npm test` | Run the tests once with Vitest |

## Deployment

GitHub Actions runs lint, typecheck and the tests on every pull request and on every
push to `main`.

The repository is connected to Vercel. Every push to `main` deploys to production and
every pull request against `main` gets its own preview deployment.

See [assumptions.md](assumptions.md) for the decisions made where the brief is not
explicit.
