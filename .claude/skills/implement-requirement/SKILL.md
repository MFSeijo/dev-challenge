---
name: implement-requirement
description: Implement one requirement from docs/spec.md as a small pull request. Use when asked to build, add or implement a spec item such as R3 or Q1.
---

# Implement a requirement

Work on one requirement ID from `docs/spec.md`, or a few closely linked ones.

1. Read the requirement and its acceptance criteria. Read `CLAUDE.md` and
   `assumptions.md`. If a criterion is ambiguous, stop and ask.
2. Read the relevant guide in `node_modules/next/dist/docs/` before using a Next.js
   API. Check the SWR docs before using an option you have not used in this repo.
3. State the plan in a few lines: files to add or change, and which layer each belongs
   to (see Structure in `CLAUDE.md`).
4. Create a branch from `main` named after the requirement, for example
   `r3-listing`.
5. Write the code. Keep to the layer rules. Add or update tests for the behavior the
   criteria describe.
6. Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Fix what
   fails.
7. Record any new decision in `assumptions.md`.
8. Tick the criteria that are now met in `docs/spec.md` and update the traceability
   table with the evidence (file or test name).
9. Summarize what changed, how to check each criterion by hand, and anything left open.

Do not add features, options or dependencies the requirement does not ask for.
