import { createAuthClient } from "better-auth/client";
import { authRoutes } from "@/config/auth-routes";

// How the login pages in the browser talk to the server. Better Auth's client
// sends the requests to /api/auth/... on our own site. No secrets here: this
// code is downloaded by every visitor.

const client = createAuthClient();

export type AuthFailure = {
  /** Better Auth's or our own error code. Null if the answer had none. */
  code: string | null;
  /** HTTP status, or 0 if the server could not be reached. */
  status: number;
  /** Seconds to wait, if there were too many attempts. */
  retryAfter: number | null;
};

type Result<Data> =
  | { failure: null; data: Data | null }
  | { failure: AuthFailure; data: null };

// Longer than the server needs for its three attempts to send an email.
const TIMEOUT_MS = 30_000;

type RequestOptions = {
  timeout: number;
  onError: (context: { response: Response }) => void;
};

// Turns every outcome, including a lost connection, into one kind of result. The
// forms then never have to catch an exception.
async function run<Data>(
  request: (options: RequestOptions) => Promise<{
    data: Data | null;
    error: { code?: string; status: number } | null;
  }>,
): Promise<Result<Data>> {
  let retryAfter: number | null = null;
  try {
    const { data, error } = await request({
      timeout: TIMEOUT_MS,
      onError: ({ response }) => {
        retryAfter = Number(response.headers.get("x-retry-after")) || null;
      },
    });
    if (!error) return { failure: null, data };
    const { code = null, status } = error;
    return { failure: { code, status, retryAfter }, data: null };
  } catch {
    return { failure: { code: null, status: 0, retryAfter: null }, data: null };
  }
}

/** Where the link in a verification email leads after the server checked it. */
const VERIFIED_URL = `${authRoutes.verifyEmail}?status=verified`;

export async function register(details: {
  name: string;
  email: string;
  password: string;
}) {
  const { failure, data } = await run((options) =>
    client.signUp.email({ ...details, callbackURL: VERIFIED_URL }, options),
  );
  // Our server adds this to Better Auth's answer (see create-auth.ts).
  const answer = data as { verificationEmailSent?: boolean } | null;
  return { failure, emailSent: answer?.verificationEmailSent !== false };
}

export function logIn(details: { email: string; password: string }) {
  return run((options) => client.signIn.email(details, options));
}

export function resendVerificationEmail(email: string) {
  return run((options) =>
    client.sendVerificationEmail(
      { email, callbackURL: VERIFIED_URL },
      options,
    ),
  );
}

export function requestPasswordReset(email: string) {
  return run((options) =>
    client.requestPasswordReset(
      { email, redirectTo: authRoutes.resetPassword },
      options,
    ),
  );
}

export function resetPassword(details: { token: string; newPassword: string }) {
  return run((options) => client.resetPassword(details, options));
}

// Tells the other open tabs of this browser that the user has logged out.
const LOGOUT_CHANNEL = "careervault-logout";

/** Ends the current session on the server and removes its cookie. */
export async function logOut() {
  const result = await run((options) =>
    client.signOut({ fetchOptions: options }),
  );
  if (!result.failure) {
    const channel = new BroadcastChannel(LOGOUT_CHANNEL);
    channel.postMessage(null);
    channel.close();
  }
  return result;
}

/** Runs `callback` when another tab logs out. Returns a function that stops it. */
export function onLogOut(callback: () => void) {
  const channel = new BroadcastChannel(LOGOUT_CHANNEL);
  channel.onmessage = callback;
  return () => channel.close();
}

/** True only if the server clearly says so, and not after a failed request. */
export async function isSessionEnded() {
  const { failure, data } = await run((options) =>
    client.getSession({ fetchOptions: options }),
  );
  return !failure && data === null;
}
