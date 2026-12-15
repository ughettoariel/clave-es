import { SPANISH_WORDLIST } from "./wordlist-es.js";

export const SAFE_SYMBOLS = Object.freeze([
  "-",
  "_",
  ".",
  "!",
  "@",
  "#",
  "$",
  "%",
  "&",
  "*",
  "+",
  "=",
]);

export const MIN_WORD_COUNT = 3;
export const MAX_WORD_COUNT = 8;
export const MIN_NUMBER_DIGITS = 4;
export const MAX_NUMBER_DIGITS = 6;

export const DEFAULT_OPTIONS = Object.freeze({
  wordCount: 4,
  uppercaseMode: "random",
  uppercaseCount: 1,
  separatorMode: "fixed",
  separator: "-",
  includeNumberWord: true,
  numberLengthMode: "random",
  numberPosition: "random",
});

const VALID_UPPERCASE_MODES = new Set(["none", "initials", "count", "random"]);
const VALID_SEPARATOR_MODES = new Set(["fixed", "random-symbol"]);
const VALID_NUMBER_LENGTH_MODES = new Set(["4", "5", "6", "random"]);
const VALID_NUMBER_POSITIONS = new Set(["random", "start", "end"]);

export function randomInt(maxExclusive, cryptoSource = globalThis.crypto) {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > 0x100000000) {
    throw new RangeError("maxExclusive must be an integer between 1 and 2^32");
  }
  if (!cryptoSource || typeof cryptoSource.getRandomValues !== "function") {
    throw new Error("Cryptographically secure random source is unavailable");
  }

  const maxUint32 = 0x100000000;
  const limit = maxUint32 - (maxUint32 % maxExclusive);
  const buffer = new Uint32Array(1);

  let value = 0;
  do {
    cryptoSource.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % maxExclusive;
}

export function pickDistinctIndices(totalCount, pickCount, cryptoSource = globalThis.crypto) {
  const safePickCount = Math.max(0, Math.min(totalCount, pickCount));
  const indices = Array.from({ length: totalCount }, (_, index) => index);

  for (let i = indices.length - 1; i > 0; i -= 1) {
    const swapIndex = randomInt(i + 1, cryptoSource);
    const temporary = indices[i];
    indices[i] = indices[swapIndex];
    indices[swapIndex] = temporary;
  }

  return new Set(indices.slice(0, safePickCount));
}

function clampInteger(value, minValue, maxValue, fallbackValue) {
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed)) {
    return fallbackValue;
  }
  return Math.max(minValue, Math.min(maxValue, parsed));
}

function sanitizeSeparator(rawSeparator) {
  if (typeof rawSeparator !== "string") {
    return DEFAULT_OPTIONS.separator;
  }
  // Allow empty string (no separator) or a single printable character (excluding control chars)
  const stripped = rawSeparator.replace(/[\u0000-\u001F\u007F]/g, "");
  return stripped.slice(0, 1);
}

export function normalizeOptions(rawOptions = {}) {
  const wordCount = clampInteger(
    rawOptions.wordCount,
    MIN_WORD_COUNT,
    MAX_WORD_COUNT,
    DEFAULT_OPTIONS.wordCount
  );

  const uppercaseMode = VALID_UPPERCASE_MODES.has(rawOptions.uppercaseMode)
    ? rawOptions.uppercaseMode
    : DEFAULT_OPTIONS.uppercaseMode;

  const uppercaseCount = clampInteger(
    rawOptions.uppercaseCount,
    1,
    wordCount,
    Math.min(DEFAULT_OPTIONS.uppercaseCount, wordCount)
  );

  const separatorMode = VALID_SEPARATOR_MODES.has(rawOptions.separatorMode)
    ? rawOptions.separatorMode
    : DEFAULT_OPTIONS.separatorMode;

  const separator =
    rawOptions.separator === undefined
      ? DEFAULT_OPTIONS.separator
      : sanitizeSeparator(rawOptions.separator);

  const includeNumberWord =
    typeof rawOptions.includeNumberWord === "boolean"
      ? rawOptions.includeNumberWord
      : DEFAULT_OPTIONS.includeNumberWord;

  const numberLengthMode = VALID_NUMBER_LENGTH_MODES.has(String(rawOptions.numberLengthMode))
    ? String(rawOptions.numberLengthMode)
    : DEFAULT_OPTIONS.numberLengthMode;

  const numberPosition = VALID_NUMBER_POSITIONS.has(rawOptions.numberPosition)
    ? rawOptions.numberPosition
    : DEFAULT_OPTIONS.numberPosition;

  return {
    wordCount,
    uppercaseMode,
    uppercaseCount,
    separatorMode,
    separator,
    includeNumberWord,
    numberLengthMode,
    numberPosition,
  };
}

function binomialCoefficient(total, choose) {
  if (choose <= 0 || choose >= total) {
    return 1;
  }
  const k = Math.min(choose, total - choose);
  let result = 1;
  for (let i = 1; i <= k; i += 1) {
    result = (result * (total - k + i)) / i;
  }
  return result;
}

export function calculateEntropyBits(rawOptions, wordlistSize = SPANISH_WORDLIST.length) {
  const options = normalizeOptions(rawOptions);
  if (!Number.isInteger(wordlistSize) || wordlistSize < 2) {
    return 0;
  }

  let bits = options.wordCount * Math.log2(wordlistSize);

  if (options.uppercaseMode === "random") {
    // Uniform across all non-empty subsets of words (2^n - 1)
    bits += Math.log2(2 ** options.wordCount - 1);
  } else if (options.uppercaseMode === "count") {
    bits += Math.log2(binomialCoefficient(options.wordCount, options.uppercaseCount));
  }

  if (options.includeNumberWord) {
    if (options.numberLengthMode === "random") {
      // Conservative min-entropy across uniform choice of {4, 5, 6} digit lengths
      bits += Math.log2(3 * 10 ** MIN_NUMBER_DIGITS);
    } else {
      const digitCount = Number.parseInt(options.numberLengthMode, 10);
      bits += digitCount * Math.log2(10);
    }

    if (options.numberPosition === "random") {
      bits += Math.log2(options.wordCount + 1);
    }
  }

  const totalBlocks = options.includeNumberWord ? options.wordCount + 1 : options.wordCount;
  const separatorSlots = Math.max(0, totalBlocks - 1);

  if (options.separatorMode === "random-symbol") {
    bits += separatorSlots * Math.log2(SAFE_SYMBOLS.length);
  }

  return Math.round(bits * 10) / 10;
}

export function getStrengthTier(entropyBits) {
  if (entropyBits >= 80) {
    return { level: "very-strong", label: "Muy fuerte" };
  }
  if (entropyBits >= 60) {
    return { level: "strong", label: "Fuerte" };
  }
  if (entropyBits >= 45) {
    return { level: "moderate", label: "Moderada" };
  }
  return { level: "weak", label: "Básica" };
}

function pickRandomNonEmptyWordSubset(wordCount, cryptoSource) {
  // Uniform integer in [1, 2^wordCount - 1] maps each bit to a word index
  const mask = randomInt(2 ** wordCount - 1, cryptoSource) + 1;
  const selected = new Set();
  for (let index = 0; index < wordCount; index += 1) {
    if ((mask & (1 << index)) !== 0) {
      selected.add(index);
    }
  }
  return selected;
}

function generateNumericWord(lengthMode, cryptoSource) {
  const digitCount =
    lengthMode === "random"
      ? MIN_NUMBER_DIGITS + randomInt(MAX_NUMBER_DIGITS - MIN_NUMBER_DIGITS + 1, cryptoSource)
      : Number.parseInt(lengthMode, 10);

  let digits = "";
  for (let i = 0; i < digitCount; i += 1) {
    digits += String(randomInt(10, cryptoSource));
  }
  return digits;
}

export function generatePassphrase(
  rawOptions = {},
  { wordlist = SPANISH_WORDLIST, cryptoSource = globalThis.crypto } = {}
) {
  if (!Array.isArray(wordlist) || wordlist.length < 2) {
    throw new Error("Wordlist must contain at least 2 words");
  }

  const options = normalizeOptions(rawOptions);
  const chosenWords = [];

  for (let i = 0; i < options.wordCount; i += 1) {
    chosenWords.push(wordlist[randomInt(wordlist.length, cryptoSource)]);
  }

  let uppercaseIndices = new Set();
  if (options.uppercaseMode === "random") {
    uppercaseIndices = pickRandomNonEmptyWordSubset(options.wordCount, cryptoSource);
  } else if (options.uppercaseMode === "count") {
    uppercaseIndices = pickDistinctIndices(options.wordCount, options.uppercaseCount, cryptoSource);
  }

  const blocks = chosenWords.map((word, index) => {
    let text = word;
    if (options.uppercaseMode === "initials") {
      text = word.charAt(0).toUpperCase() + word.slice(1);
    } else if (uppercaseIndices.has(index)) {
      text = word.toUpperCase();
    }
    return { type: "word", text };
  });

  if (options.includeNumberWord) {
    const numberBlock = {
      type: "number",
      text: generateNumericWord(options.numberLengthMode, cryptoSource),
    };

    if (options.numberPosition === "start") {
      blocks.unshift(numberBlock);
    } else if (options.numberPosition === "end") {
      blocks.push(numberBlock);
    } else {
      const insertIndex = randomInt(blocks.length + 1, cryptoSource);
      blocks.splice(insertIndex, 0, numberBlock);
    }
  }

  const tokens = [];
  for (let i = 0; i < blocks.length; i += 1) {
    if (i > 0) {
      const separatorText =
        options.separatorMode === "random-symbol"
          ? SAFE_SYMBOLS[randomInt(SAFE_SYMBOLS.length, cryptoSource)]
          : options.separator;
      if (separatorText.length > 0) {
        tokens.push({ type: "separator", text: separatorText });
      }
    }
    tokens.push(blocks[i]);
  }

  const value = tokens.map((token) => token.text).join("");
  const entropyBits = calculateEntropyBits(options, wordlist.length);

  return {
    value,
    tokens,
    entropyBits,
    strength: getStrengthTier(entropyBits),
    characterCount: value.length,
    options,
  };
}
