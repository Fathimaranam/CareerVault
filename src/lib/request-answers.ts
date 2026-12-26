import { StorageError } from "@/lib/storage/file-storage";

// What all API routes for private data share: the checks before the work, and
// clear answers for every failure.

type Setup = {
  /** The logged-in user from the session, or null. */
  getUser: () => Promise<{ id: string } | null>;
  /** The application's own address, such as https://example.com. */
  origin: string;
  /** Starts every log line, such as "certificates". */
  logName: string;
};

type Work = (userId: string) => Promise<Response>;

export function createAnswers({ getUser, origin, logName }: Setup) {
  /** Runs work that only reads, for a logged-in user. */
  async function read(work: Work) {
    try {
      const user = await getUser();
      if (!user) return problem(401, "logged-out", "Log in to continue.");
      return await work(user.id);
    } catch (error) {
      if (error instanceof StorageError) {
        console.error(`[${logName}] ${error.message}`);
        return problem(
          503,
          "storage-unavailable",
          "File storage is not available right now. Try again later.",
        );
      }
      // The full error can contain the user's data, so only its code is logged.
      const { name, code } = error as { name?: string; code?: string };
      console.error(`[${logName}] Request failed (${code ?? name}).`);
      return problem(500, "failed", "Something went wrong. Try again.");
    }
  }

  /** Runs work that changes something. */
  const change = (request: Request, work: Work) =>
    read(async (userId) => {
      // Stops another website from changing something in the user's name.
      if (request.headers.get("origin") !== origin) {
        return problem(403, "wrong-origin", "This request is not allowed.");
      }
      return work(userId);
    });

  return { read, change };
}

// Nothing may keep these answers or pass on the address they came from.
export const PRIVATE_HEADERS = {
  "cache-control": "private, no-store",
  "referrer-policy": "no-referrer",
};

export function json(status: number, body: object) {
  return Response.json(body, { status, headers: PRIVATE_HEADERS });
}

/** `error` is for code, `message` is for people. */
export function problem(
  status: number,
  error: string,
  message: string,
  extra = {},
) {
  return json(status, { error, message, ...extra });
}

/** Problems with single fields, found by the field's name. */
export function invalid(problems: Record<string, string>, status = 400) {
  return problem(status, "invalid", "Check the marked fields.", { problems });
}
