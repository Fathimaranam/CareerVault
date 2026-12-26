// Sends requests from the browser to our own API routes.

/** Fits the Form component. */
export type RequestErrors = { form?: string; fields?: Record<string, string> };

export type Answer<Body> =
  | { ok: true; body: Body }
  /** `body` is null if the answer did not come from our own code. */
  | {
      ok: false;
      status: number;
      body: Record<string, unknown> | null;
      errors: RequestErrors;
    };

export async function sendRequest<Body>(
  url: string,
  init: RequestInit,
): Promise<Answer<Body>> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    return {
      ok: false,
      status: 0,
      body: null,
      errors: {
        form: "We could not reach CareerVault. Check your connection and try again.",
      },
    };
  }

  // The hosting service can answer by itself, without our JSON.
  const body = await response.json().catch(() => null);
  if (response.ok && body) return { ok: true, body };
  return {
    ok: false,
    status: response.status,
    body,
    errors:
      body?.error === "invalid"
        ? { fields: body.problems }
        : {
            form:
              body?.message ??
              "Something went wrong on our side. Please try again.",
          },
  };
}
