import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { authRoutes } from "@/config/auth-routes";
import { auth } from "@/lib/auth";

// Who is logged in. Use this only in server code. Private pages and everything
// that reads private data must get the user from here, never from the URL or
// from anything else the browser sends.

export type CurrentUser = { id: string; name: string; email: string };

/**
 * The logged-in user, or null. The session is looked up in the database, so an
 * ended session stops working at once. `cache` remembers the answer while one
 * request is handled, so asking several times costs one query.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
    // A page cannot send a new cookie while it renders. Extending the session
    // here would leave the browser with the old cookie, which then expires too
    // early. SessionWatcher extends both together.
    query: { disableRefresh: true },
  });
  if (!session) return null;

  // Only what pages need. The session's token stays here.
  const { id, name, email } = session.user;
  return { id, name, email };
});

/** The logged-in user. Everyone else is sent to the login page. */
export async function requireUser(): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirect(authRoutes.login);
}
