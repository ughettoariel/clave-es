# ClaveES

Client-side memorable passphrase and traditional password generator in Spanish, hosted on GitHub Pages.

Live app: https://ughettoariel.github.io/clave-es/

## What it does

- **Audited 16,384-word Spanish dictionary.** Pure ASCII lowercase Spanish lemmas of 4 to 10 letters with no diacritics or `ñ` (14.00 bits per word), filtered and tested by `src/wordlist-safety.js` to exclude offensive, abusive, violent, sexual, drug, and grim words.
- **Unbiased cryptographic randomness.** Uses `crypto.getRandomValues` with rejection sampling to eliminate modulo bias across words, capitalization, separators, digits, and traditional characters.
- **Memorable passphrase mode (default).** Configurable word count, random or fixed uppercase word count, `-` default word divider with symbol options, and a 4 to 6 digit numeric block inserted as an extra word.
- **Traditional password mode.** Classic random character generator from 8 to 64 characters (default 20) with toggles for uppercase, lowercase, numbers, symbols, and excluding ambiguous characters (`0, O, 1, l, I`).
- **Light and night mode.** Follows system `prefers-color-scheme` by default with a header toggle that lets users override or revert to system preference without flash of unstyled content.
- **Ephemeral session history.** Keeps up to 15 recent passwords strictly in tab memory so users can recover a copied password without writing anything to disk.
- **Installable offline PWA.** Ships a web app manifest, PNG icons, and a same-origin service worker (`sw.js`) so ClaveES installs on mobile or desktop and works fully offline.
- **Cross-browser Manifest V3 extension.** The `extension/` folder provides a toolbar popup and automatic new-password suggestions on HTTPS signup forms for Chrome, Edge, Firefox, and Safari (via `xcrun safari-web-extension-converter`).
- **Strict client-side privacy.** Static HTML, CSS, and ES modules with a Content Security Policy enforcing `script-src 'self'` and `connect-src 'none'`.

## Development and tests

Requires Node.js 20 or newer to run the test suite:

```sh
npm test
npm run build:extension
```

Serve locally with any static HTTP server:

```sh
python3 -m http.server 8080
```

## License

Code is licensed under the MIT License. See `THIRD_PARTY_LICENSES.md` for wordlist attributions.
