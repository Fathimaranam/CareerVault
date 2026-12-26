import { randomUUID } from "node:crypto";

// Sends email through Resend's HTTP API. Use this only in server code.

export type EmailMessage = { to: string; subject: string; text: string };
export type SendEmail = (message: EmailMessage) => Promise<void>;

const RESEND_URL = "https://api.resend.com/emails";
const MAX_ATTEMPTS = 3;
const ATTEMPT_TIMEOUT_MS = 5_000;
const RETRY_DELAY_MS = 500;

/** Its message is safe to log: it never holds an address, a link or a key. */
export class EmailDeliveryError extends Error {
  override name = "EmailDeliveryError";
}

type EmailSettings = {
  apiKey: string | undefined;
  from: string | undefined;
  isDevelopment: boolean;
};

export function createSendEmail(settings: EmailSettings): SendEmail {
  const { apiKey, from, isDevelopment } = settings;

  return async (message) => {
    if (!apiKey && isDevelopment) {
      // Development only: the link can be opened from the terminal.
      console.log(
        `\n[email] Not sent, because RESEND_API_KEY is not set.\n` +
          `To: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n`,
      );
      return;
    }

    if (!apiKey || !from) {
      throw new EmailDeliveryError("RESEND_API_KEY or EMAIL_FROM is not set.");
    }

    // The same key is sent with every retry. If Resend accepted an attempt but
    // its answer was lost, the retry does not send a second email.
    const idempotencyKey = randomUUID();
    let problem = "";

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      if (attempt > 1) await wait(RETRY_DELAY_MS * (attempt - 1));

      try {
        const response = await fetch(RESEND_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": idempotencyKey,
          },
          body: JSON.stringify({ from, ...message }),
          signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
        });

        if (response.ok) return;
        problem = `Resend answered with status ${response.status}`;

        // Other errors, such as a wrong key, would only fail again.
        const canRetry = [408, 409, 429].includes(response.status);
        if (!canRetry && response.status < 500) break;
      } catch {
        problem = "Resend could not be reached";
      }
    }

    throw new EmailDeliveryError(`${problem}.`);
  };
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
