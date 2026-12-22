# Project

Checks: npm test && npm run build:extension
Fast checks: npm test
UI checks: none
UI paths: index.html, styles.css, src/
Sensitive paths: sw.js, manifest.webmanifest, extension/, .github/workflows/
Tickets: github
Run: python3 -m http.server 0
Route: remote
Default delivery: full-stop

## Known behaviors

- Zero runtime dependencies: tests run via `node --test tests/*.test.mjs`.
- Client-side Spanish memorable passphrase generator; user-facing UI stays in Spanish, code and docs stay in English.
