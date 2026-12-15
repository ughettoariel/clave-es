// Heuristics to distinguish "create/change password" inputs from ordinary login inputs.
// Pure functions so both the browser content script and Node.js unit tests share one implementation.

const NEW_PASSWORD_PATTERN =
  /\b(new|nueva|nuevo|create|crear|signup|sign[-_]?up|register|registr\w*|confirm\w*|repeat|repetir|reset|restablec\w*|cambiar|change)\b/i;

const CURRENT_PASSWORD_PATTERN =
  /\b(current|actual|old|anterior|login|log[-_]?in|signin|sign[-_]?in|ingresar|iniciar)\b/i;

const CONFIRM_FIELD_PATTERN =
  /\b(confirm\w*|repeat|repetir|retype|verify|verificar|pass2|password2|pwd2)\b/i;

export function isConfirmPasswordField(fieldMeta) {
  const haystack = [
    fieldMeta.name,
    fieldMeta.id,
    fieldMeta.placeholder,
    fieldMeta.ariaLabel,
    fieldMeta.labelText,
  ]
    .filter(Boolean)
    .join(" ");

  return CONFIRM_FIELD_PATTERN.test(haystack);
}

/**
 * Decides whether a password input is likely for creating a new password rather than logging in.
 *
 * @param {object} fieldMeta
 * @param {string} [fieldMeta.autocomplete]
 * @param {string} [fieldMeta.name]
 * @param {string} [fieldMeta.id]
 * @param {string} [fieldMeta.placeholder]
 * @param {string} [fieldMeta.ariaLabel]
 * @param {string} [fieldMeta.labelText]
 * @param {string} [fieldMeta.formContextText]
 * @param {number} [fieldMeta.visiblePasswordCountInForm]
 * @param {number} [fieldMeta.indexInForm]
 */
export function isNewPasswordField(fieldMeta) {
  if (!fieldMeta) {
    return false;
  }

  const autocomplete = (fieldMeta.autocomplete || "").trim().toLowerCase();
  if (autocomplete.includes("current-password")) {
    return false;
  }
  if (autocomplete.includes("new-password")) {
    return !isConfirmPasswordField(fieldMeta);
  }

  const fieldHaystack = [
    fieldMeta.name,
    fieldMeta.id,
    fieldMeta.placeholder,
    fieldMeta.ariaLabel,
    fieldMeta.labelText,
  ]
    .filter(Boolean)
    .join(" ");

  // Never suggest generating a separate password directly inside the "confirm password" input
  if (isConfirmPasswordField(fieldMeta)) {
    return false;
  }

  const passwordCount = Number(fieldMeta.visiblePasswordCountInForm) || 1;
  const indexInForm = Number(fieldMeta.indexInForm) || 0;

  // Classic signup / reset form with 2+ password fields (e.g. Password + Confirm Password)
  // If there are 3 password fields (Current + New + Confirm), target the second one (index 1).
  if (passwordCount === 2) {
    return indexInForm === 0 && !CURRENT_PASSWORD_PATTERN.test(fieldHaystack);
  }
  if (passwordCount >= 3) {
    return indexInForm === 1 && !CURRENT_PASSWORD_PATTERN.test(fieldHaystack);
  }

  if (CURRENT_PASSWORD_PATTERN.test(fieldHaystack)) {
    return false;
  }

  if (NEW_PASSWORD_PATTERN.test(fieldHaystack)) {
    return true;
  }

  const formContext = fieldMeta.formContextText || "";
  if (NEW_PASSWORD_PATTERN.test(formContext) && !CURRENT_PASSWORD_PATTERN.test(formContext)) {
    return true;
  }

  return false;
}
