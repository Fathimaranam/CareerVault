import type { AuthFailure } from "@/lib/auth-client";
import { checkEmail, PASSWORD_HINT } from "@/lib/auth-validation";

// Turns the server's answers into words for the login pages.

type Messages = { form?: string; fields?: Record<string, string> };

export function describeFailure(failure: AuthFailure): Messages {
  if (failure.status === 0) {
    return {
      form: "We could not reach CareerVault. Check your connection and try again.",
    };
  }
  if (failure.status === 429) {
    return { form: `Too many attempts. ${waitTime(failure.retryAfter)}` };
  }

  switch (failure.code) {
    // The same words for both cases, so that nobody learns which one it was
    // (FR-43).
    case "INVALID_EMAIL_OR_PASSWORD":
      return {
        form: "The email address or password is incorrect. Try again, or reset your password.",
      };
    case "NAME_REQUIRED":
      return { fields: { name: "Enter your name." } };
    case "INVALID_EMAIL":
      return { fields: { email: checkEmail("invalid")! } };
    case "PASSWORD_TOO_SHORT":
    case "PASSWORD_TOO_LONG":
      return { fields: { password: PASSWORD_HINT } };
    case "VERIFICATION_EMAIL_FAILED":
      return {
        form: "We could not send the email. Please try again in a few minutes.",
      };
    // Better Auth's own text is not shown, because it is written for developers.
    default:
      return { form: "Something went wrong on our side. Please try again." };
  }
}

function waitTime(seconds: number | null) {
  if (!seconds) return "Please try again later.";
  if (seconds <= 60) return "Please try again in a minute.";
  return `Please try again in ${Math.ceil(seconds / 60)} minutes.`;
}

type SearchParams = Record<string, string | string[] | undefined>;

export type VerificationStatus = "verified" | "expired" | "invalid" | "waiting";

/** Reads the result that the server adds to /verify-email after a link is opened. */
export function readVerificationStatus(
  params: SearchParams,
): VerificationStatus {
  // The error comes first: the server adds it to the same address that
  // otherwise means success.
  if (params.error === "TOKEN_EXPIRED") return "expired";
  if (params.error) return "invalid";
  return params.status === "verified" ? "verified" : "waiting";
}

/** The token of a working reset link, or null if the link cannot be used. */
export function readResetToken(params: SearchParams) {
  const { token, error } = params;
  return !error && typeof token === "string" && token ? token : null;
}
