import { generatePassphrase } from "./generator.js";

const outputElement = document.getElementById("passphrase-output");
const strengthFill = document.getElementById("strength-fill");
const strengthLabel = document.getElementById("strength-label");
const entropyValue = document.getElementById("entropy-value");
const lengthValue = document.getElementById("length-value");
const regenerateButton = document.getElementById("regenerate-button");
const optionsForm = document.getElementById("options-form");

const wordCountInput = document.getElementById("word-count");
const wordCountValue = document.getElementById("word-count-value");
const uppercaseCountRow = document.getElementById("uppercase-count-row");
const uppercaseCountInput = document.getElementById("uppercase-count");
const uppercaseCountValue = document.getElementById("uppercase-count-value");
const customSeparatorRow = document.getElementById("custom-separator-row");
const customSeparatorInput = document.getElementById("custom-separator");
const includeNumberInput = document.getElementById("include-number-word");
const numberOptionsRow = document.getElementById("number-options-row");

const copyTimers = new WeakMap();
let lastAnnouncement = "";

function syncSliderVariables(slider) {
  slider.style.setProperty("--attr-min", slider.min || "0");
  slider.style.setProperty("--attr-max", slider.max || "100");
  slider.style.setProperty("--control-value", slider.value);
}

function getCheckedRadioValue(name, fallback) {
  const checked = optionsForm.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : fallback;
}

function readFormOptions() {
  const wordCount = Number.parseInt(wordCountInput.value, 10);
  const uppercaseMode = getCheckedRadioValue("uppercaseMode", "random");
  const uppercaseCount = Number.parseInt(uppercaseCountInput.value, 10);
  const separatorPreset = getCheckedRadioValue("separatorPreset", "-");

  let separatorMode = "fixed";
  let separator = "-";

  if (separatorPreset === "random-symbol") {
    separatorMode = "random-symbol";
  } else if (separatorPreset === "custom") {
    separator = customSeparatorInput.value;
  } else {
    separator = separatorPreset;
  }

  return {
    wordCount,
    uppercaseMode,
    uppercaseCount,
    separatorMode,
    separator,
    includeNumberWord: includeNumberInput.checked,
    numberLengthMode: getCheckedRadioValue("numberLengthMode", "random"),
    numberPosition: getCheckedRadioValue("numberPosition", "random"),
  };
}

function syncControlVisibility() {
  const wordCount = Number.parseInt(wordCountInput.value, 10);
  wordCountValue.textContent = `${wordCount} palabras`;
  wordCountInput.setAttribute("aria-valuetext", `${wordCount} palabras`);
  syncSliderVariables(wordCountInput);

  uppercaseCountInput.max = String(wordCount);
  if (Number.parseInt(uppercaseCountInput.value, 10) > wordCount) {
    uppercaseCountInput.value = String(wordCount);
  }
  const uppercaseCount = Number.parseInt(uppercaseCountInput.value, 10);
  const wordUnit = uppercaseCount === 1 ? "palabra" : "palabras";
  uppercaseCountValue.textContent = `${uppercaseCount} ${wordUnit}`;
  uppercaseCountInput.setAttribute("aria-valuetext", `${uppercaseCount} ${wordUnit} en mayúsculas`);
  syncSliderVariables(uppercaseCountInput);

  const uppercaseMode = getCheckedRadioValue("uppercaseMode", "random");
  uppercaseCountRow.hidden = uppercaseMode !== "count";

  const separatorPreset = getCheckedRadioValue("separatorPreset", "-");
  customSeparatorRow.hidden = separatorPreset !== "custom";

  numberOptionsRow.hidden = !includeNumberInput.checked;
}

function renderPassphraseTokens(tokens) {
  outputElement.textContent = "";
  const fragment = document.createDocumentFragment();

  for (const token of tokens) {
    const span = document.createElement("span");
    span.className = `token-${token.type}`;
    span.textContent = token.text;
    fragment.append(span);
  }

  outputElement.append(fragment);
}

function renderResult(result) {
  renderPassphraseTokens(result.tokens);

  const formattedBits = result.entropyBits.toLocaleString("es-ES", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  strengthLabel.textContent = result.strength.label;
  entropyValue.textContent = `${formattedBits} bits`;
  lengthValue.textContent = `${result.characterCount} caracteres`;

  const meterPercent = Math.max(18, Math.min(100, Math.round((result.entropyBits / 100) * 100)));
  strengthFill.style.inlineSize = `${meterPercent}%`;
  strengthFill.dataset.level = result.strength.level;
}

function regenerate() {
  syncControlVisibility();
  const result = generatePassphrase(readFormOptions());
  renderResult(result);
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
    reportCopyResult(button, true);
  } catch {
    const fallbackOk = legacyCopy(text);
    reportCopyResult(button, fallbackOk);
  }
}

// Invoker Commands path (capture phase because `command` events do not bubble)
document.addEventListener(
  "command",
  (event) => {
    if (event.command === "--copy") {
      copyFromTarget(event.source, event.target);
    }
  },
  true
);

// Fallback for browsers without Invoker Commands, guarded so clicks never copy twice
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

regenerateButton.addEventListener("click", regenerate);
optionsForm.addEventListener("input", (event) => {
  if (event.target.matches('input[type="range"], input[type="text"]')) {
    regenerate();
  }
});
optionsForm.addEventListener("change", (event) => {
  if (event.target.matches('input[type="radio"], input[type="checkbox"]')) {
    regenerate();
  }
});

optionsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  regenerate();
});

regenerate();
