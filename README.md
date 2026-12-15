# ClaveES

Client-side memorable passphrase generator in Spanish, inspired by 1Password's memorable password format and hosted on GitHub Pages.

Live app: https://ughettoariel.github.io/clave-es/

## What it does

- **16,384-word Spanish dictionary.** Pure ASCII lowercase Spanish lemmas of 4 to 10 letters with no diacritics or `ñ`, yielding 14.00 bits of entropy per word.
- **Unbiased cryptographic randomness.** Uses `crypto.getRandomValues` with rejection sampling to eliminate modulo bias across words, capitalization, separators, and digits.
- **Flexible capitalization.** Supports random 1Password-style uppercase words, an exact count of full-uppercase words, capitalized initials, or all lowercase.
- **Configurable word divider.** Defaults to `-` and supports `_`, `.`, space, random safe symbols (`-_ . ! @ # $ % & * + =`), or a custom single character.
- **Numeric block as an extra word.** Inserts a 4 to 6 digit zero-padded block as its own separated token at a random position, at the start, or at the end.
- **Zero external requests.** Static HTML, CSS, and ES modules with a strict Content Security Policy (`connect-src 'none'`). Generated passphrases stay in browser memory.

## Development and tests

Requires Node.js 20 or newer to run the test suite:

```sh
npm test
```

Serve locally with any static HTTP server:

```sh
python3 -m http.server 8080
```

## License

Code is licensed under the MIT License. See `THIRD_PARTY_LICENSES.md` for wordlist attributions.
