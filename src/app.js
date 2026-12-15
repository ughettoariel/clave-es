import { generatePassphrase, generateTraditionalPassword } from "./generator.js";
import { createSessionHistory } from "./history.js";

const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const installButton = document.getElementById("install-button");
const extensionButton = document.getElementById("extension-button");
const extensionDialog = document.getElementById("extension-dialog");
const themeToggleButton = document.getElementById("theme-toggle");
const historyButton = document.getElementById("history-button");
const historyCountBadge = document.getElementById("history-count");
const historyDialog = document.getElementById("history-dialog");
const historyEmpty = document.getElementById("history-empty");
const historyList = document.getElementById("history-list");
const historyStatus = document.getElementById("history-status");
const clearHistoryButton = document.getElementById("clear-history-button");

const tabMemorable = document.getElementById("tab-memorable");
const tabTraditional = document.getElementById("tab-traditional");
const memorableForm = document.getElementById("memorable-form");
const traditionalForm = document.getElementById("traditional-form");

const outputElement = document.getElementById("passphrase-output");
const ledBars = document.getElementById("led-bars");
const strengthLabel = document.getElementById("strength-label");
const entropyValue = document.getElementById("entropy-value");
const lengthValue = document.getElementById("length-value");
const regenerateButton = document.getElementById("regenerate-button");

const wordCountInput = document.getElementById("word-count");
const wordCountValue = document.getElementById("word-count-value");
const upperBar = document.getElementById("upper-bar");
const sepBar = document.getElementById("sep-bar");
const customSeparatorInput = document.getElementById("custom-separator");
const includeNumberInput = document.getElementById("include-number-word");
const numberPills = document.getElementById("number-pills");
const digitsBar = document.getElementById("digits-bar");
const posBar = document.getElementById("pos-bar");

const tradLengthInput = document.getElementById("trad-length");
const tradLengthValue = document.getElementById("trad-length-value");
const tradUpperInput = document.getElementById("trad-upper");
const tradLowerInput = document.getElementById("trad-lower");
const tradNumbersInput = document.getElementById("trad-numbers");
const tradSymbolsInput = document.getElementById("trad-symbols");
const tradAmbiguousInput = document.getElementById("trad-ambiguous");

const copyTimers = new WeakMap();
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");
const timeFormatter = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const sessionHistory = createSessionHistory();

let lastAnnouncement = "";
let historyStatusTimerId = 0;
let swapTimerId = 0;
let currentResult = null;
let deferredInstallPrompt = null;

const state = {
  mode: "memorable",
  wordCount: 4,
  upperSetting: "random",
  separatorPreset: "-",
  includeNumberWord: true,
  numberLengthMode: "random",
  numberPosition: "random",
  tradLength: 20,
  tradUpper: true,
  tradLower: true,
  tradNumbers: true,
  tradSymbols: true,
  tradAmbiguous: false,
};

function readStoredTheme() {
  try {
    const value = localStorage.getItem("color-scheme");
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyColorScheme(value) {
  if (!colorSchemeMeta) {
    return;
  }
  colorSchemeMeta.content = value === "light" || value === "dark" ? value : "light dark";
}

function toggleColorScheme() {
  const stored = readStoredTheme();
  const systemScheme = systemDarkQuery.matches ? "dark" : "light";
  const renderedScheme = stored ?? systemScheme;
  const targetScheme = renderedScheme === "dark" ? "light" : "dark";

  if (targetScheme === systemScheme) {
    try {
      localStorage.removeItem("color-scheme");
    } catch {
      // Apply in memory even when storage is blocked
    }
    applyColorScheme(null);
  } else {
    try {
      localStorage.setItem("color-scheme", targetScheme);
    } catch {
      // Apply in memory even when storage is blocked
    }
    applyColorScheme(targetScheme);
  }
}

window.addEventListener("storage", (event) => {
  if (event.key === "color-scheme") {
    applyColorScheme(readStoredTheme());
  }
});

themeToggleButton.addEventListener("click", toggleColorScheme);

function syncSliderVariables(slider) {
  slider.style.setProperty("--attr-min", slider.min || "0");
  slider.style.setProperty("--attr-max", slider.max || "100");
  slider.style.setProperty("--control-value", slider.value);
}

function setPressedButton(container, dataAttr, activeValue) {
  for (const button of container.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset[dataAttr] === activeValue));
  }
}

function syncUpperCountButtons() {
  const button3 = upperBar.querySelector('button[data-upper="count:3"]');
  if (button3) {
    button3.hidden = state.wordCount <= 3;
    if (button3.hidden && state.upperSetting === "count:3") {
      state.upperSetting = "all";
      setPressedButton(upperBar, "upper", state.upperSetting);
    }
  }
}

function setMode(mode) {
  state.mode = mode === "traditional" ? "traditional" : "memorable";
  const isMemorable = state.mode === "memorable";
  tabMemorable.setAttribute("aria-selected", String(isMemorable));
  tabTraditional.setAttribute("aria-selected", String(!isMemorable));
  memorableForm.hidden = !isMemorable;
  traditionalForm.hidden = isMemorable;
  syncSliderVariables(wordCountInput);
  syncSliderVariables(tradLengthInput);
  regenerate(true);
}

function buildMemorableOptions() {
  let uppercaseMode = state.upperSetting;
  let uppercaseCount = 1;

  if (state.upperSetting === "all") {
    uppercaseMode = "count";
    uppercaseCount = state.wordCount;
  } else if (state.upperSetting.startsWith("count:")) {
    uppercaseMode = "count";
    uppercaseCount = Number.parseInt(state.upperSetting.slice(6), 10);
  }

  let separatorMode = "fixed";
  let separator = "-";
  if (state.separatorPreset === "random-symbol") {
    separatorMode = "random-symbol";
  } else if (state.separatorPreset === "custom") {
    separator = customSeparatorInput.value;
  } else {
    separator = state.separatorPreset;
  }

  return {
    wordCount: state.wordCount,
    uppercaseMode,
    uppercaseCount,
    separatorMode,
    separator,
    includeNumberWord: state.includeNumberWord,
    numberLengthMode: state.numberLengthMode,
    numberPosition: state.numberPosition,
  };
}

function buildTraditionalOptions() {
  return {
    length: state.tradLength,
    includeUppercase: state.tradUpper,
    includeLowercase: state.tradLower,
    includeNumbers: state.tradNumbers,
    includeSymbols: state.tradSymbols,
    excludeAmbiguous: state.tradAmbiguous,
  };
}

function appendTokenSpans(container, tokens) {
  container.textContent = "";
  const fragment = document.createDocumentFragment();

  for (const token of tokens) {
    const span = document.createElement("span");
    span.className = `token-${token.type}`;
    span.textContent = token.text;
    fragment.append(span);
  }

  container.append(fragment);
}

function renderPassphraseTokens(tokens) {
  appendTokenSpans(outputElement, tokens);
}

function renderHistoryUI() {
  const entries = sessionHistory.getAll();
  historyCountBadge.textContent = String(entries.length);
  historyCountBadge.hidden = entries.length === 0;
  historyEmpty.hidden = entries.length > 0;
  clearHistoryButton.disabled = entries.length === 0;

  historyList.textContent = "";
  const fragment = document.createDocumentFragment();

  for (const entry of entries) {
    const listItem = document.createElement("li");
    listItem.className = "history-item";

    const mainCol = document.createElement("div");
    mainCol.className = "history-item-main";

    const valueEl = document.createElement("span");
    valueEl.className = "history-value";
    appendTokenSpans(valueEl, entry.tokens);

    const metaEl = document.createElement("div");
    metaEl.className = "history-meta";

    const modeLabel = document.createElement("span");
    modeLabel.textContent = entry.mode === "traditional" ? "Tradicional" : "Memorable";

    const timeLabel = document.createElement("span");
    timeLabel.textContent = timeFormatter.format(new Date(entry.timestamp));

    const bitsText = document.createElement("span");
    bitsText.textContent = `${entry.entropyBits.toLocaleString("es-ES", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} bits`;

    metaEl.append(modeLabel, timeLabel, bitsText);

    if (entry.copied) {
      const copiedTag = document.createElement("span");
      copiedTag.className = "history-copied-tag";
      copiedTag.textContent = "Copiada";
      metaEl.append(copiedTag);
    }

    mainCol.append(valueEl, metaEl);

    const copyRowBtn = document.createElement("button");
    copyRowBtn.type = "button";
    copyRowBtn.className = "history-copy-btn";
    copyRowBtn.textContent = "Copiar";
    copyRowBtn.setAttribute("aria-label", `Copiar contraseña generada a las ${timeLabel.textContent}`);
    copyRowBtn.addEventListener("click", () => {
      copyHistoryEntry(entry.value);
    });

    listItem.append(mainCol, copyRowBtn);
    fragment.append(listItem);
  }

  historyList.append(fragment);
}

function showHistoryStatus(message) {
  clearTimeout(historyStatusTimerId);
  historyStatus.textContent = "";
  requestAnimationFrame(() => {
    historyStatus.textContent = message;
  });
  historyStatusTimerId = setTimeout(() => {
    historyStatus.textContent = "";
  }, 2000);
}

async function copyHistoryEntry(text) {
  let succeeded = false;
  try {
    await navigator.clipboard.writeText(text);
    succeeded = true;
  } catch {
    succeeded = legacyCopy(text);
  }

  if (succeeded) {
    sessionHistory.markCopied(text);
    renderHistoryUI();
    showHistoryStatus("Copiada al portapapeles");
  } else {
    showHistoryStatus("No se pudo copiar");
  }
}

function renderResult(result) {
  currentResult = result;
  renderPassphraseTokens(result.tokens);
  sessionHistory.record({
    value: result.value,
    tokens: result.tokens,
    mode: state.mode,
    entropyBits: result.entropyBits,
  });
  renderHistoryUI();

  const formattedBits = result.entropyBits.toLocaleString("es-ES", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  strengthLabel.textContent = result.strength.label;
  strengthLabel.dataset.level = result.strength.level;
  entropyValue.textContent = `${formattedBits} bits`;
  lengthValue.textContent = `${result.characterCount} car.`;

  ledBars.dataset.level = result.strength.level;
  const litBars = Math.max(1, Math.min(5, Math.round(result.entropyBits / 18)));
  ledBars.querySelectorAll("i").forEach((bar, index) => {
    bar.classList.toggle("off", index >= litBars);
  });
}

function syncUI() {
  wordCountValue.textContent = String(state.wordCount);
  wordCountInput.setAttribute("aria-valuetext", `${state.wordCount} palabras`);
  syncSliderVariables(wordCountInput);
  syncUpperCountButtons();

  customSeparatorInput.hidden = state.separatorPreset !== "custom";
  numberPills.hidden = !state.includeNumberWord;

  tradLengthValue.textContent = String(state.tradLength);
  tradLengthInput.setAttribute("aria-valuetext", `${state.tradLength} caracteres`);
  syncSliderVariables(tradLengthInput);
}

function regenerate(animate = false) {
  syncUI();
  const result =
    state.mode === "traditional"
      ? generateTraditionalPassword(buildTraditionalOptions())
      : generatePassphrase(buildMemorableOptions());

  clearTimeout(swapTimerId);
  if (animate && !prefersReducedMotion.matches) {
    outputElement.classList.add("swapping");
    swapTimerId = setTimeout(() => {
      renderResult(result);
      outputElement.classList.remove("swapping");
    }, 90);
  } else {
    outputElement.classList.remove("swapping");
    renderResult(result);
  }
}

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), { value: text });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function reportCopyResult(button, succeeded) {
  const tip = button.nextElementSibling;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");

  let message = succeeded ? "Copiada" : "No se pudo copiar";
  if (message === lastAnnouncement) {
    message += "\u00A0";
  }
  lastAnnouncement = message;

  tip.textContent = "";
  void button.offsetWidth;
  button.setAttribute(succeeded ? "data-copied" : "data-failed", "");
  requestAnimationFrame(() => {
    tip.textContent = message;
  });

  copyTimers.set(
    button,
    setTimeout(() => {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      tip.textContent = "";
    }, 2000)
  );
}

async function copyFromTarget(button, target) {
  const text = target.matches("input, textarea") ? target.value : target.textContent;
  if (!text) {
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    if (currentResult && currentResult.value === text) {
      sessionHistory.markCopied(text);
      renderHistoryUI();
    }
    reportCopyResult(button, true);
  } catch {
    const fallbackOk = legacyCopy(text);
    if (fallbackOk && currentResult && currentResult.value === text) {
      sessionHistory.markCopied(text);
      renderHistoryUI();
    }
    reportCopyResult(button, fallbackOk);
  }
}

document.addEventListener(
  "command",
  (event) => {
    if (event.command === "--copy") {
      copyFromTarget(event.source, event.target);
    }
  },
  true
);

if (!("CommandEvent" in window)) {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) {
      return;
    }
    const button = event.target.closest('button[command="--copy"]');
    if (!button) {
      return;
    }
    const target = document.getElementById(button.getAttribute("commandfor"));
    if (target) {
      copyFromTarget(button, target);
    }
  });
}

tabMemorable.addEventListener("click", () => setMode("memorable"));
tabTraditional.addEventListener("click", () => setMode("traditional"));

wordCountInput.addEventListener("input", () => {
  state.wordCount = Number.parseInt(wordCountInput.value, 10);
  extensionButton.addEventListener("click", () => {
  extensionDialog.showModal();
});

historyButton.addEventListener("click", () => {
  renderHistoryUI();
  historyDialog.showModal();
});

clearHistoryButton.addEventListener("click", () => {
  sessionHistory.clear();
  renderHistoryUI();
  showHistoryStatus("Historial borrado");
});

// Fallback for browsers without <dialog closedby="any"> (e.g. Safari)
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => {
      pressedOutside = isOutsideDialog(event, dialog);
    });
    dialog.addEventListener("pointerup", (event) => {
      if (pressedOutside && isOutsideDialog(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
      // Running over file:// or restricted context: ignore cleanly
    });
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    return;
  }
  deferredInstallPrompt.prompt();
  try {
    await deferredInstallPrompt.userChoice;
  } finally {
    deferredInstallPrompt = null;
    installButton.hidden = true;
  }
});

regenerate(false);
});

upperBar.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state.upperSetting = button.dataset.upper;
  setPressedButton(upperBar, "upper", state.upperSetting);
  regenerate(true);
});

sepBar.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state.separatorPreset = button.dataset.sep;
  setPressedButton(sepBar, "sep", state.separatorPreset);
  regenerate(true);
  if (state.separatorPreset === "custom") {
    customSeparatorInput.focus();
    customSeparatorInput.select();
  }
});

customSeparatorInput.addEventListener("input", () => regenerate(false));

includeNumberInput.addEventListener("change", () => {
  state.includeNumberWord = includeNumberInput.checked;
  regenerate(true);
});

digitsBar.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state.numberLengthMode = button.dataset.digits;
  setPressedButton(digitsBar, "digits", state.numberLengthMode);
  regenerate(true);
});

posBar.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state.numberPosition = button.dataset.pos;
  setPressedButton(posBar, "pos", state.numberPosition);
  regenerate(true);
});

tradLengthInput.addEventListener("input", () => {
  state.tradLength = Number.parseInt(tradLengthInput.value, 10);
  extensionButton.addEventListener("click", () => {
  extensionDialog.showModal();
});

historyButton.addEventListener("click", () => {
  renderHistoryUI();
  historyDialog.showModal();
});

clearHistoryButton.addEventListener("click", () => {
  sessionHistory.clear();
  renderHistoryUI();
  showHistoryStatus("Historial borrado");
});

// Fallback for browsers without <dialog closedby="any"> (e.g. Safari)
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => {
      pressedOutside = isOutsideDialog(event, dialog);
    });
    dialog.addEventListener("pointerup", (event) => {
      if (pressedOutside && isOutsideDialog(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
      // Running over file:// or restricted context: ignore cleanly
    });
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    return;
  }
  deferredInstallPrompt.prompt();
  try {
    await deferredInstallPrompt.userChoice;
  } finally {
    deferredInstallPrompt = null;
    installButton.hidden = true;
  }
});

regenerate(false);
});

function enforceAtLeastOneTraditionalSet(changedInput) {
  const activeCount = [tradUpperInput, tradLowerInput, tradNumbersInput, tradSymbolsInput].filter(
    (input) => input.checked
  ).length;
  if (activeCount === 0) {
    changedInput.checked = true;
  }
  state.tradUpper = tradUpperInput.checked;
  state.tradLower = tradLowerInput.checked;
  state.tradNumbers = tradNumbersInput.checked;
  state.tradSymbols = tradSymbolsInput.checked;
  regenerate(true);
}

tradUpperInput.addEventListener("change", () => enforceAtLeastOneTraditionalSet(tradUpperInput));
tradLowerInput.addEventListener("change", () => enforceAtLeastOneTraditionalSet(tradLowerInput));
tradNumbersInput.addEventListener("change", () => enforceAtLeastOneTraditionalSet(tradNumbersInput));
tradSymbolsInput.addEventListener("change", () => enforceAtLeastOneTraditionalSet(tradSymbolsInput));
tradAmbiguousInput.addEventListener("change", () => {
  state.tradAmbiguous = tradAmbiguousInput.checked;
  regenerate(true);
});

regenerateButton.addEventListener("click", () => {
  regenerateButton.classList.toggle("spun");
  regenerate(true);
});

memorableForm.addEventListener("submit", (event) => {
  event.preventDefault();
  regenerate(true);
});

traditionalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  regenerate(true);
});

extensionButton.addEventListener("click", () => {
  extensionDialog.showModal();
});

historyButton.addEventListener("click", () => {
  renderHistoryUI();
  historyDialog.showModal();
});

clearHistoryButton.addEventListener("click", () => {
  sessionHistory.clear();
  renderHistoryUI();
  showHistoryStatus("Historial borrado");
});

// Fallback for browsers without <dialog closedby="any"> (e.g. Safari)
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => {
      pressedOutside = isOutsideDialog(event, dialog);
    });
    dialog.addEventListener("pointerup", (event) => {
      if (pressedOutside && isOutsideDialog(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
      // Running over file:// or restricted context: ignore cleanly
    });
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    return;
  }
  deferredInstallPrompt.prompt();
  try {
    await deferredInstallPrompt.userChoice;
  } finally {
    deferredInstallPrompt = null;
    installButton.hidden = true;
  }
});

regenerate(false);
