export const MAX_HISTORY_ITEMS = 15;

export function createSessionHistory(maxItems = MAX_HISTORY_ITEMS) {
  let entries = [];

  function record({ value, tokens, mode, entropyBits, copied = false, timestamp = Date.now() }) {
    if (!value) {
      return getAll();
    }

    const existingIndex = entries.findIndex((entry) => entry.value === value);
    if (existingIndex !== -1) {
      const existing = entries[existingIndex];
      const updated = {
        ...existing,
        copied: existing.copied || copied,
        timestamp,
      };
      entries.splice(existingIndex, 1);
      entries.unshift(updated);
      return getAll();
    }

    entries.unshift({
      value,
      tokens,
      mode,
      entropyBits,
      copied,
      timestamp,
    });

    if (entries.length > maxItems) {
      entries = entries.slice(0, maxItems);
    }

    return getAll();
  }

  function markCopied(value, timestamp = Date.now()) {
    const existing = entries.find((entry) => entry.value === value);
    if (!existing) {
      return getAll();
    }
    existing.copied = true;
    existing.timestamp = timestamp;
    return getAll();
  }

  function clear() {
    entries = [];
    return getAll();
  }

  function getAll() {
    return entries.map((entry) => ({ ...entry }));
  }

  return {
    record,
    markCopied,
    clear,
    getAll,
  };
}
