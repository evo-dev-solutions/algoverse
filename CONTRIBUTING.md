# Contributing to AlgoVerse

Thank you for helping. Small, focused changes are easiest to review.

## Before you open a pull request

```bash
npm install
npm run check
```

`npm run check` runs the typecheck, the linter, the unit tests, the production build and the browser tests. CI runs the same steps.

## Guidelines

- Algorithms stay pure: they take data and return a trace. The interface must never run an algorithm again to go back a step.
- A new algorithm needs a unit test against a simple reference (the native sort, Bellman-Ford, a brute-force search).
- Every new user-facing string goes in **both** dictionaries in `src/strings.ts`. A unit test fails when the English and French keys differ.
- Do not add runtime dependencies. The app is a static page.
- Write text with `textContent`, never `innerHTML`.

## Commit messages

Use the imperative mood (`Add heap sort explanation`). Explain the why in the body when it is not obvious.
