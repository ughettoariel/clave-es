# ClaveES Browser Extension (Chrome, Firefox, Edge, Safari)

Manifest V3 extension that brings ClaveES into the browser toolbar and suggests Spanish memorable passphrases when focusing new-password inputs on signup or password-change forms.

## Build from shared source

From the repository root:

```sh
npm run build:extension
```

This syncs `src/wordlist-es.js`, `src/generator.js`, and `src/password-field-detector.js` into `extension/`, bundles `extension/content-suggest.js`, and generates the 16/32/48/128 px PNG icons.

## Install locally

- **Chrome / Edge / Brave:** Open `chrome://extensions` (or `edge://extensions`), enable Developer mode, click **Load unpacked**, and select the `extension/` folder.
- **Firefox:** Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `extension/manifest.json`.
- **Safari (macOS / iOS):** Convert the Manifest V3 folder into an Xcode Safari Web Extension app using Apple's official tool:

```sh
xcrun safari-web-extension-converter extension/ --project-location safari-app --app-name ClaveES --bundle-identifier io.github.ughettoariel.clave-es --swift
```

## Privacy and permissions

- Runs 100% locally with `connect-src 'none'` and zero remote scripts or telemetry.
- Uses `storage` only to remember generator preferences (never stores generated passwords).
- Content script runs only on `https://*/*` (plus `localhost`) and activates only when a focused password field is detected as a new-password field (`autocomplete="new-password"`, signup/confirm-password pair, or registration cues).
