# Third-Party Notices

The application source code in this repository is licensed under the MIT License (see `LICENSE`).

The curated Spanish wordlist in `src/wordlist-es.js` combines and filters words from the following open projects:

1. **BIP-39 Spanish Wordlist** (`bitcoin/bips`, `bip-0039/spanish.txt`)
   - License: BSD-2-Clause / MIT
   - Source: https://github.com/bitcoin/bips

2. **FrequencyWords Spanish Frequency List** (`hermitdave/FrequencyWords`, `content/2018/es/es_full.txt`)
   - License: MIT (data derived from OpenSubtitles corpora under CC-BY-SA 4.0)
   - Source: https://github.com/hermitdave/FrequencyWords

3. **LibreOffice Spanish Dictionary (`es_ES`)** (`wooorm/dictionaries`, `dictionaries/es/index.dic`, originally by Santiago Bosio)
   - License: Tri-licensed under GPL-3.0, LGPL-3.0, and MPL-1.1
   - Used to validate genuine lowercase Spanish dictionary lemmas and exclude proper nouns and clitic forms.
   - Source: https://github.com/wooorm/dictionaries
