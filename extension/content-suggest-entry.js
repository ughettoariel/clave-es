// Content script entry bundled into extension/content-suggest.js by scripts/build-extension.mjs.
// Expects SPANISH_WORDLIST, generatePassphrase, isNewPasswordField, isConfirmPasswordField in scope.

const extensionApi = globalThis.browser ?? globalThis.chrome;
const STORAGE_KEY = "claveEsPreferences";

let hostElement = null;
let shadowRoot = null;
let activeInput = null;
let currentSuggestion = null;
let savedPreferences = null;

function getVisiblePasswordInputs(scopeRoot) {
  const inputs = [...scopeRoot.querySelectorAll('input[type="password"]')];
  return inputs.filter((input) => {
    if (input.disabled || input.readOnly) return false;
    const rect = input.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function getAssociatedLabelText(input) {
  const parts = [];
  if (input.labels) {
    for (const label of input.labels) {
      parts.push(label.textContent || "");
    }
  }
  const labelledBy = input.getAttribute("aria-labelledby");
  if (labelledBy) {
    for (const id of labelledBy.split(/\s+/)) {
      const el = document.getElementById(id);
      if (el) parts.push(el.textContent || "");
    }
  }
  return parts.join(" ").trim();
}

function extractFieldMetadata(input) {
  const form = input.form || input.closest("form") || document.body;
  const visiblePasswords = getVisiblePasswordInputs(form);
  const indexInForm = visiblePasswords.indexOf(input);

  const headingTexts = [...form.querySelectorAll("h1, h2, h3, legend, button[type='submit'], input[type='submit']")]
    .slice(0, 6)
    .map((el) => el.textContent || el.value || "")
    .join(" ");

  return {
    autocomplete: input.getAttribute("autocomplete") || "",
    name: input.name || "",
    id: input.id || "",
    placeholder: input.placeholder || "",
    ariaLabel: input.getAttribute("aria-label") || "",
    labelText: getAssociatedLabelText(input),
    formContextText: headingTexts,
    visiblePasswordCountInForm: visiblePasswords.length,
    indexInForm: Math.max(0, indexInForm),
  };
}

function findMatchingConfirmInput(primaryInput) {
  const form = primaryInput.form || primaryInput.closest("form");
  if (!form) return null;
  const visiblePasswords = getVisiblePasswordInputs(form);
  const primaryIndex = visiblePasswords.indexOf(primaryInput);
  if (primaryIndex === -1) return null;

  const nextInput = visiblePasswords[primaryIndex + 1];
  if (!nextInput) return null;

  const nextMeta = extractFieldMetadata(nextInput);
  if (isConfirmPasswordField(nextMeta) || visiblePasswords.length === 2 || visiblePasswords.length === 3) {
    return nextInput;
  }
  return null;
}

function setNativeInputValue(input, value) {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  if (descriptor?.set) {
    descriptor.set.call(input, value);
  } else {
    input.value = value;
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function buildOptionsFromPreferences(prefs) {
  if (!prefs) return {};
  let uppercaseMode = prefs.upperSetting || "random";
  let uppercaseCount = 1;
  if (uppercaseMode === "all") {
    uppercaseMode = "count";
    uppercaseCount = prefs.wordCount || 4;
  } else if (uppercaseMode.startsWith("count:")) {
    uppercaseMode = "count";
    uppercaseCount = Number.parseInt(uppercaseMode.slice(6), 10) || 1;
  }

  return {
    wordCount: prefs.wordCount || 4,
    uppercaseMode,
    uppercaseCount,
    separatorMode: prefs.separatorPreset === "random-symbol" ? "random-symbol" : "fixed",
    separator: prefs.separatorPreset === "random-symbol" ? "-" : prefs.separatorPreset || "-",
    includeNumberWord: typeof prefs.includeNumberWord === "boolean" ? prefs.includeNumberWord : true,
    numberLengthMode: prefs.numberLengthMode || "random",
    numberPosition: prefs.numberPosition || "random",
  };
}

function ensureOverlay() {
  if (hostElement && shadowRoot) return;

  hostElement = document.createElement("div");
  hostElement.setAttribute("data-clave-es-overlay", "");
  hostElement.style.cssText =
    "position:fixed;z-index:2147483647;top:0;left:0;pointer-events:none;";
  shadowRoot = hostElement.attachShadow({ mode: "closed" });

  const style = document.createElement("style");
  style.textContent = `
    :host { color-scheme: light dark; }
    .card {
      pointer-events: auto;
      width: min(360px, calc(100vw - 24px));
      padding: 12px 14px;
      border-radius: 12px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: #fcfcfd;
      color: #121a2d;
      border: 1px solid #d5deec;
      box-shadow: 0 12px 32px rgba(9, 17, 40, 0.22);
    }
    @media (prefers-color-scheme: dark) {
      .card {
        background: #11192c;
        color: #eff4fc;
        border-color: #243354;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
      }
      .well { background: #090e1c; border-color: #212e4a; }
      .meta { color: #99a9c4; }
      .tok-num { color: #7db0ff; }
      .tok-sep { color: #6f84a8; }
      .btn-sub { background: #162138; color: #cfe0ff; border-color: #2c3f66; }
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 12px;
    }
    .brand { font-weight: 700; display: inline-flex; align-items: center; gap: 5px; }
    .meta { color: #515f78; font-variant-numeric: tabular-nums; }
    .well {
      padding: 9px 10px;
      border-radius: 8px;
      background: #f4f7fc;
      border: 1px solid #dbe3f2;
      font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      font-size: 13.5px;
      font-weight: 600;
      text-align: center;
      overflow-wrap: anywhere;
      margin-bottom: 10px;
    }
    .tok-num { color: #2052cf; }
    .tok-sep { color: #7b8aa6; }
    .actions {
      display: flex;
      gap: 6px;
    }
    button {
      border-radius: 7px;
      font: inherit;
      font-size: 12.5px;
      font-weight: 600;
      padding: 7px 10px;
      cursor: pointer;
    }
    .btn-use {
      flex: 1 1 auto;
      background: #2559db;
      color: #ffffff;
      border: 0;
    }
    .btn-sub {
      background: #ffffff;
      color: #1f4fc7;
      border: 1px solid #c2d2f5;
    }
  `;

  const card = document.createElement("div");
  card.className = "card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-label", "Sugerencia de contraseña ClaveES");

  const head = document.createElement("div");
  head.className = "head";

  const brand = document.createElement("span");
  brand.className = "brand";
  brand.textContent = "ClaveES · Sugerencia";

  const meta = document.createElement("span");
  meta.className = "meta";
  meta.id = "bits";

  head.append(brand, meta);

  const well = document.createElement("div");
  well.className = "well";
  well.id = "value";

  const actions = document.createElement("div");
  actions.className = "actions";

  const useBtn = document.createElement("button");
  useBtn.type = "button";
  useBtn.className = "btn-use";
  useBtn.textContent = "Usar contraseña";
  useBtn.addEventListener("mousedown", (e) => e.preventDefault());
  useBtn.addEventListener("click", () => {
    if (!activeInput || !currentSuggestion) return;
    setNativeInputValue(activeInput, currentSuggestion.value);
    const confirmInput = findMatchingConfirmInput(activeInput);
    if (confirmInput) {
      setNativeInputValue(confirmInput, currentSuggestion.value);
    }
    navigator.clipboard?.writeText?.(currentSuggestion.value).catch(() => {});
    hideOverlay();
  });

  const refreshBtn = document.createElement("button");
  refreshBtn.type = "button";
  refreshBtn.className = "btn-sub";
  refreshBtn.textContent = "Otra";
  refreshBtn.addEventListener("mousedown", (e) => e.preventDefault());
  refreshBtn.addEventListener("click", () => {
    refreshSuggestion();
  });

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "btn-sub";
  closeBtn.textContent = "✕";
  closeBtn.setAttribute("aria-label", "Cerrar sugerencia");
  closeBtn.addEventListener("mousedown", (e) => e.preventDefault());
  closeBtn.addEventListener("click", hideOverlay);

  actions.append(useBtn, refreshBtn, closeBtn);
  card.append(head, well, actions);
  shadowRoot.append(style, card);
  document.documentElement.append(hostElement);
}

function positionOverlay(input) {
  if (!hostElement) return;
  const rect = input.getBoundingClientRect();
  const cardWidth = Math.min(360, window.innerWidth - 24);
  const left = Math.max(12, Math.min(rect.left, window.innerWidth - cardWidth - 12));
  const estimatedHeight = 132;
  const placeAbove = rect.bottom + estimatedHeight + 12 > window.innerHeight && rect.top > estimatedHeight + 12;
  const top = placeAbove ? rect.top - estimatedHeight - 8 : rect.bottom + 6;
  hostElement.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(Math.max(8, top))}px, 0)`;
}

function refreshSuggestion() {
  if (!shadowRoot) return;
  currentSuggestion = generatePassphrase(buildOptionsFromPreferences(savedPreferences));
  const valueEl = shadowRoot.getElementById("value");
  const bitsEl = shadowRoot.getElementById("bits");
  valueEl.textContent = "";
  for (const token of currentSuggestion.tokens) {
    const span = document.createElement("span");
    if (token.type === "number") span.className = "tok-num";
    if (token.type === "separator") span.className = "tok-sep";
    span.textContent = token.text;
    valueEl.append(span);
  }
  bitsEl.textContent = `${currentSuggestion.entropyBits.toFixed(1).replace(".", ",")} bits`;
}

function showOverlayFor(input) {
  activeInput = input;
  ensureOverlay();
  hostElement.hidden = false;
  refreshSuggestion();
  positionOverlay(input);
}

function hideOverlay() {
  activeInput = null;
  if (hostElement) {
    hostElement.hidden = true;
  }
}

async function loadSavedPreferences() {
  if (!extensionApi?.storage?.local) return;
  try {
    const stored = await extensionApi.storage.local.get(STORAGE_KEY);
    if (stored?.[STORAGE_KEY]) {
      savedPreferences = stored[STORAGE_KEY];
    }
  } catch {
    // Use defaults
  }
}

document.addEventListener("focusin", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.type !== "password") {
    return;
  }
  if (target.value.length > 0) {
    return;
  }
  const meta = extractFieldMetadata(target);
  if (isNewPasswordField(meta)) {
    showOverlayFor(target);
  } else {
    hideOverlay();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideOverlay();
  }
});

document.addEventListener("pointerdown", (event) => {
  if (!hostElement || hostElement.hidden) return;
  if (event.target === activeInput || event.target === hostElement) return;
  hideOverlay();
});

window.addEventListener(
  "scroll",
  () => {
    if (activeInput && hostElement && !hostElement.hidden) {
      positionOverlay(activeInput);
    }
  },
  true
);

window.addEventListener("resize", () => {
  if (activeInput && hostElement && !hostElement.hidden) {
    positionOverlay(activeInput);
  }
});

loadSavedPreferences();
