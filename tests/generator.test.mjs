import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_OPTIONS,
  DEFAULT_TRADITIONAL_OPTIONS,
  SAFE_SYMBOLS,
  calculateEntropyBits,
  calculateTraditionalEntropyBits,
  generatePassphrase,
  generateTraditionalPassword,
  normalizeOptions,
  normalizeTraditionalOptions,
  pickDistinctIndices,
  randomInt,
} from "../src/generator.js";
import { SPANISH_WORDLIST } from "../src/wordlist-es.js";
import { isUnsafeSpanishWord } from "../src/wordlist-safety.js";

test("Spanish wordlist has 16,384 unique pure-ASCII lowercase words", () => {
  assert.equal(SPANISH_WORDLIST.length, 16384);
  const uniqueWords = new Set(SPANISH_WORDLIST);
  assert.equal(uniqueWords.size, 16384);

  for (const word of SPANISH_WORDLIST) {
    assert.match(word, /^[a-z]{4,10}$/, `Unexpected word format: ${word}`);
  }
});

test("Spanish wordlist contains zero unsafe, abusive, violent, or offensive words", () => {
  const flagged = SPANISH_WORDLIST.filter((word) => isUnsafeSpanishWord(word));
  assert.deepEqual(flagged, [], `Unsafe words found: ${flagged.slice(0, 20).join(", ")}`);

  const forbiddenExamples = [
    "abusador",
    "abusar",
    "abusivo",
    "acosador",
    "asesino",
    "droga",
    "muerte",
    "violador",
    "putrefacto",
    "matadero",
  ];
  const wordSet = new Set(SPANISH_WORDLIST);
  for (const term of forbiddenExamples) {
    assert.equal(wordSet.has(term), false, `Forbidden word present: ${term}`);
  }
});

test("default options use hyphen separator and 4-to-6 digit numeric word", () => {
  assert.equal(DEFAULT_OPTIONS.separatorMode, "fixed");
  assert.equal(DEFAULT_OPTIONS.separator, "-");
  assert.equal(DEFAULT_OPTIONS.wordCount, 4);
  assert.equal(DEFAULT_OPTIONS.includeNumberWord, true);
  assert.equal(DEFAULT_OPTIONS.numberLengthMode, "random");

  const result = generatePassphrase();
  const parts = result.value.split("-");
  assert.equal(parts.length, 5);

  const numericParts = parts.filter((part) => /^\d{4,6}$/.test(part));
  assert.equal(numericParts.length, 1);

  const wordParts = parts.filter((part) => /^[a-zA-Z]{4,10}$/.test(part));
  assert.equal(wordParts.length, 4);
  assert.ok(
    wordParts.some((word) => word === word.toUpperCase()),
    "Random uppercase mode should capitalize at least one word"
  );
});

test("exact uppercase count mode capitalizes exactly N distinct words", () => {
  for (let count = 1; count <= 5; count += 1) {
    const result = generatePassphrase({
      wordCount: 5,
      uppercaseMode: "count",
      uppercaseCount: count,
      includeNumberWord: false,
      separator: "-",
    });
    const words = result.value.split("-");
    const upperWords = words.filter((word) => word === word.toUpperCase());
    assert.equal(upperWords.length, count);
  }
});

test("initials and none uppercase modes format words deterministically", () => {
  const lower = generatePassphrase({
    wordCount: 4,
    uppercaseMode: "none",
    includeNumberWord: false,
    separator: "-",
  });
  for (const word of lower.value.split("-")) {
    assert.equal(word, word.toLowerCase());
  }

  const initials = generatePassphrase({
    wordCount: 4,
    uppercaseMode: "initials",
    includeNumberWord: false,
    separator: "-",
  });
  for (const word of initials.value.split("-")) {
    assert.match(word, /^[A-Z][a-z]+$/);
  }
});

test("numeric block respects fixed digit lengths and start/end positions", () => {
  for (const digits of ["4", "5", "6"]) {
    const startResult = generatePassphrase({
      wordCount: 3,
      includeNumberWord: true,
      numberLengthMode: digits,
      numberPosition: "start",
      separator: "-",
    });
    const startParts = startResult.value.split("-");
    assert.equal(startParts.length, 4);
    assert.match(startParts[0], new RegExp(`^\\d{${digits}}$`));

    const endResult = generatePassphrase({
      wordCount: 3,
      includeNumberWord: true,
      numberLengthMode: digits,
      numberPosition: "end",
      separator: "-",
    });
    const endParts = endResult.value.split("-");
    assert.equal(endParts.length, 4);
    assert.match(endParts[3], new RegExp(`^\\d{${digits}}$`));
  }
});

test("random-symbol separator mode uses only SAFE_SYMBOLS between blocks", () => {
  const allowed = new Set(SAFE_SYMBOLS);
  const result = generatePassphrase({
    wordCount: 4,
    includeNumberWord: true,
    separatorMode: "random-symbol",
  });
  const separatorTokens = result.tokens.filter((token) => token.type === "separator");
  assert.equal(separatorTokens.length, 4);
  for (const token of separatorTokens) {
    assert.ok(allowed.has(token.text), `Unexpected symbol: ${token.text}`);
  }
});

test("randomInt rejects values at or above rejection threshold to eliminate modulo bias", () => {
  const maxExclusive = 3;
  const sequence = [0xffffffff, 5];
  let callIndex = 0;
  const fakeCrypto = {
    getRandomValues(target) {
      target[0] = sequence[callIndex];
      callIndex += 1;
      return target;
    },
  };

  const result = randomInt(maxExclusive, fakeCrypto);
  assert.equal(callIndex, 2);
  assert.equal(result, 5 % 3);
});

test("pickDistinctIndices returns exact number of unique valid indices", () => {
  const indices = pickDistinctIndices(6, 3);
  assert.equal(indices.size, 3);
  for (const index of indices) {
    assert.ok(index >= 0 && index < 6);
  }
});

test("normalizeOptions clamps out-of-range inputs and strips control characters", () => {
  const normalized = normalizeOptions({
    wordCount: 99,
    uppercaseMode: "invalid",
    uppercaseCount: 50,
    separator: "\n#",
    numberLengthMode: "99",
    numberPosition: "middle",
  });

  assert.equal(normalized.wordCount, 8);
  assert.equal(normalized.uppercaseMode, "random");
  assert.equal(normalized.uppercaseCount, 8);
  assert.equal(normalized.separator, "#");
  assert.equal(normalized.numberLengthMode, "random");
  assert.equal(normalized.numberPosition, "random");
});

test("entropy calculation reflects wordlist size, numeric block, and random symbols", () => {
  const base4Words = calculateEntropyBits(
    {
      wordCount: 4,
      uppercaseMode: "none",
      includeNumberWord: false,
      separatorMode: "fixed",
      separator: "-",
    },
    16384
  );
  assert.equal(base4Words, 56);

  const with5DigitsEnd = calculateEntropyBits(
    {
      wordCount: 4,
      uppercaseMode: "none",
      includeNumberWord: true,
      numberLengthMode: "5",
      numberPosition: "end",
      separatorMode: "fixed",
      separator: "-",
    },
    16384
  );
  assert.equal(with5DigitsEnd, 72.6);
});

test("traditional password generator covers defaults, charsets, and ambiguity filter", () => {
  assert.equal(DEFAULT_TRADITIONAL_OPTIONS.length, 20);
  const result = generateTraditionalPassword();
  assert.equal(result.value.length, 20);
  assert.match(result.value, /[A-Z]/);
  assert.match(result.value, /[a-z]/);
  assert.match(result.value, /[0-9]/);
  assert.match(result.value, /[!@#$%&*+\-=?_]/);
  assert.ok(result.entropyBits > 120);

  const unambiguous = generateTraditionalPassword({
    length: 48,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: false,
    excludeAmbiguous: true,
  });
  assert.equal(unambiguous.value.length, 48);
  assert.doesNotMatch(unambiguous.value, /[0Oo1lI]/);

  const fallback = normalizeTraditionalOptions({
    length: 2,
    includeUppercase: false,
    includeLowercase: false,
    includeNumbers: false,
    includeSymbols: false,
  });
  assert.equal(fallback.length, 8);
  assert.equal(fallback.includeLowercase, true);
  assert.equal(
    calculateTraditionalEntropyBits({
      length: 16,
      includeUppercase: false,
      includeLowercase: false,
      includeNumbers: true,
      includeSymbols: false,
    }),
    53.2
  );
});
