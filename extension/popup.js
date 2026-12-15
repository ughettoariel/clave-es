import { generatePassphrase, generateTraditionalPassword } from "./src/generator.js";

const extensionApi = globalThis.browser ?? globalThis.chrome;
const STORAGE_KEY = "claveEsPreferences";

const tabMemorable = document.getElementById("tab-memorable");
const tabTraditional = document.getElementById("tab-traditional");
const memorableForm = document.getElementById("memorable-form");
const traditionalForm = document.getElementById("traditional-form");

const wordCountInput = document.getElementById("word-count");
const wordCountValue = document.getElementById("word-count-value");
const upperBar = document.getElementById("upper-bar");
const sepBar = document.getElementById("sep-bar");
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

const outputElement = document.getElementById("passphrase-output");
const strengthLabel = document.getElementById("strength-label");
const entropyValue = document.getElementById("entropy-value");
const copyButton = document.getElementById("copy-button");
const regenerateButton = document.getElementById("regenerate-button");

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

let currentValue = "";
let copyTimer = 0;

function persistPreferences() {
  if (!extensionApi?.storage?.local) return;
  try {
    extensionApi.storage.local.set({ [STORAGE_KEY]: state });
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

async function restorePreferences() {
  if (!extensionApi?.storage?.local) return;
  try {
    const result = await extensionApi.storage.local.get(STORAGE_KEY);
    if (result?.[STORAGE_KEY]) {
      Object.assign(state, result[STORAGE_KEY]);
    }
  } catch {
    // Use defaults
  }
}

function setPressed(container, attr, activeValue) {
  for (const btn of container.querySelectorAll("button")) {
    btn.setAttribute("aria-pressed", String(btn.dataset[attr] === activeValue));
  }
}

function syncUI() {
  const isMemorable = state.mode !== "traditional";
  tabMemorable.setAttribute("aria-selected", String(isMemorable));
  tabTraditional.setAttribute("aria-selected", String(!isMemorable));
  memorableForm.hidden = !isMemorable;
  traditionalForm.hidden = isMemorable;

  wordCountInput.value = String(state.wordCount);
  wordCountValue.textContent = String(state.wordCount);
  includeNumberInput.checked = state.includeNumberWord;
  numberPills.hidden = !state.includeNumberWord;

  setPressed(upperBar, "upper", state.upperSetting);
  setPressed(sepBar, "sep", state.separatorPreset);
  setPressed(digitsBar, "digits", state.numberLengthMode);
  setPressed(posBar, "pos", state.numberPosition);

  tradLengthInput.value = String(state.tradLength);
  tradLengthValue.textContent = String(state.tradLength);
  tradUpperInput.checked = state.tradUpper;
  tradLowerInput.checked = state.tradLower;
  tradNumbersInput.checked = state.tradNumbers;
  tradSymbolsInput.checked = state.tradSymbols;
  tradAmbiguousInput.checked = state.tradAmbiguous;
}

function generate() {
  syncUI();
  let result;

  if (state.mode === "traditional") {
    result = generateTraditionalPassword({
      length: state.tradLength,
      includeUppercase: state.tradUpper,
      includeLowercase: state.tradLower,
      includeNumbers: state.tradNumbers,
      includeSymbols: state.tradSymbols,
      excludeAmbiguous: state.tradAmbiguous,
    });
  } else {
    let uppercaseMode = state.upperSetting;
    let uppercaseCount = 1;
    if (state.upperSetting === "all") {
      uppercaseMode = "count";
      uppercaseCount = state.wordCount;
    } else if (state.upperSetting.startsWith("count:")) {
      uppercaseMode = "count";
      uppercaseCount = Number.parseInt(state.upperSetting.slice(6), 10);
    }

    result = generatePassphrase({
      wordCount: state.wordCount,
      uppercaseMode,
      uppercaseCount,
      separatorMode: state.separatorPreset === "random-symbol" ? "random-symbol" : "fixed",
      separator: state.separatorPreset === "random-symbol" ? "-" : state.separatorPreset,
      includeNumberWord: state.includeNumberWord,
      numberLengthMode: state.numberLengthMode,
      numberPosition: state.numberPosition,
    });
  }

  currentValue = result.value;
  outputElement.textContent = "";
  const fragment = document.createDocumentFragment();
  for (const token of result.tokens) {
    const span = document.createElement("span");
    span.className = `token-${token.type}`;
    span.textContent = token.text;
    fragment.append(span);
  }
  outputElement.append(fragment);

  strengthLabel.textContent = result.strength.label;
  entropyValue.textContent = `${result.entropyBits.toLocaleString("es-ES", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} bits`;
}

function wireGroup(container, attr, stateKey) {
  container.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    state[stateKey] = button.dataset[attr];
    persistPreferences();
    generate();
  });
}

tabMemorable.addEventListener("click", () => {
  state.mode = "memorable";
  persistPreferences();
  generate();
});

tabTraditional.addEventListener("click", () => {
  state.mode = "traditional";
  persistPreferences();
  generate();
});

wordCountInput.addEventListener("input", () => {
  state.wordCount = Number.parseInt(wordCountInput.value, 10);
  persistPreferences();
  generate();
});

wireGroup(upperBar, "upper", "upperSetting");
wireGroup(sepBar, "sep", "separatorPreset");
wireGroup(digitsBar, "digits", "numberLengthMode");
wireGroup(posBar, "pos", "numberPosition");

includeNumberInput.addEventListener("change", () => {
  state.includeNumberWord = includeNumberInput.checked;
  persistPreferences();
  generate();
});

tradLengthInput.addEventListener("input", () => {
  state.tradLength = Number.parseInt(tradLengthInput.value, 10);
  persistPreferences();
  generate();
});

function syncTradToggles(changedInput) {
  const anyChecked = [tradUpperInput, tradLowerInput, tradNumbersInput, tradSymbolsInput].some(
    (input) => input.checked
  );
  if (!anyChecked) {
    changedInput.checked = true;
  }
  state.tradUpper = tradUpperInput.checked;
  state.tradLower = tradLowerInput.checked;
  state.tradNumbers = tradNumbersInput.checked;
  state.tradSymbols = tradSymbolsInput.checked;
  persistPreferences();
  generate();
}

tradUpperInput.addEventListener("change", () => syncTradToggles(tradUpperInput));
tradLowerInput.addEventListener("change", () => syncTradToggles(tradLowerInput));
tradNumbersInput.addEventListener("change", () => syncTradToggles(tradNumbersInput));
tradSymbolsInput.addEventListener("change", () => syncTradToggles(tradSymbolsInput));
tradAmbiguousInput.addEventListener("change", () => {
  state.tradAmbiguous = tradAmbiguousInput.checked;
  persistPreferences();
  generate();
});

regenerateButton.addEventListener("click", generate);

copyButton.addEventListener("click", async () => {
  if (!currentValue) return;
  try {
    await navigator.clipboard.writeText(currentValue);
    clearTimeout(copyTimer);
    copyButton.textContent = "Copiada";
    copyTimer = setTimeout(() => {
      copyButton.textContent = "Copia la contraseña";
    }, 1600);
  } catch {
    copyButton.textContent = "No se pudo copiar";
  }
});

restorePreferences().then(generate);
