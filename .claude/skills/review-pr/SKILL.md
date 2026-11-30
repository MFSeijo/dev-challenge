---
name: review-pr
description: Review the current branch against docs/spec.md and the rules in CLAUDE.md. Use before opening or merging a pull request.
---

# Review a pull request

Review the diff between the current branch and `main`. Report problems; do not fix
them unless asked.

## Steps

1. Run `git diff main...HEAD` and read every changed file in full.
2. Identify the requirement IDs the branch claims to close and read their acceptance
   criteria in `docs/spec.md`.
3. Check each point below and collect findings.

## What to check

**Spec**
- Is every acceptance criterion of the requirement met? Name the file and line that
  meets each one, or say that it is missing.
- Does the diff contain anything the spec does not ask for?

**Correctness**
- Does the fetcher throw on a non-OK response?
- Are loading, error, empty and stale states handled for any new data?
- Can a notice or flag stay stuck after the request it belongs to has finished or the
  search has changed?
- Is user input validated before it reaches a URL?

**Rules from CLAUDE.md**
- No `any`, `@ts-ignore` or silencing `!`.
- Layers respected: pages compose, hooks hold data logic, components only render,
  only `lib/fetcher.ts` calls `fetch`.
- No new dependency without a stated reason.
- New decisions recorded in `assumptions.md`.

**Checks**
- Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` and report
  the result.

## Output

1. One line: ready to merge, or not.
2. A table of acceptance criteria with met / not met and the evidence.
3. Findings, most serious first, each with file, line and a concrete failure scenario.
4. Anything in the diff that is out of scope.
