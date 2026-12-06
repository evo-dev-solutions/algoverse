# Security policy

## Supported versions

The latest commit on `main` and the live site at <https://evo-dev-solutions.netlify.app/algoverse/>.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use GitHub's private vulnerability reporting on this repository (Security tab, "Report a vulnerability"). We aim to reply within seven days.

## What the app does with your data

- Everything runs in the page. The app makes no network requests while it runs.
- The live site sends a Content Security Policy that allows only same-origin scripts and styles.
- The language choice and the welcome dialog flag are stored in `localStorage` on your device only.
