// Quick checks in the browser, so that people see mistakes without waiting. They
// are a convenience, not protection: the server checks everything again.

// Must equal the limits in create-auth.ts. A test compares them.
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export const PASSWORD_HINT = `Use ${PASSWORD_MIN_LENGTH} to ${PASSWORD_MAX_LENGTH} characters.`;

/** Reads a text field without the spaces around it. Not for passwords. */
export function readText(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

/** Reads a password exactly as typed, because spaces may be part of it. */
export function readPassword(form: FormData) {
  return String(form.get("password") ?? "");
}

// Each check returns what to fix, or undefined if the value is fine.

export function checkName(name: string) {
  return name ? undefined : "Enter your name.";
}

export function checkEmail(email: string) {
  if (!email) return "Enter your email address.";
  // Only the general shape. Opening the emailed link is the real proof.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a full email address, such as name@example.com.";
  }
}

export function checkNewPassword(password: string) {
  if (!password) return "Enter a password.";
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Your password is too short. ${PASSWORD_HINT}`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Your password is too long. ${PASSWORD_HINT}`;
  }
}

/** True if at least one check found a problem. */
export function hasErrors(fields: Record<string, string | undefined>) {
  return Object.values(fields).some(Boolean);
}
