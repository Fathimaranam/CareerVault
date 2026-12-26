import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { navigation } from "@/config/navigation";
import { getCurrentUser, requireUser } from "@/lib/session";

// These run on the server. Their children are sent to the browser only after the
// check. Suspense shows the rest of the page while the check is running.

/**
 * Put this around the content of every private page. It belongs in the page, not
 * in the layout: a layout does not run again when someone moves between pages.
 */
export function SignedInOnly({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingIndicator>Opening…</LoadingIndicator>}>
      <RequireUser>{children}</RequireUser>
    </Suspense>
  );
}

/** For login and registration: logged-in users go to the dashboard instead. */
export function SignedOutOnly({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingIndicator>Opening…</LoadingIndicator>}>
      <RequireNoUser>{children}</RequireNoUser>
    </Suspense>
  );
}

async function RequireUser({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}

async function RequireNoUser({ children }: { children: React.ReactNode }) {
  if (await getCurrentUser()) redirect(navigation.dashboard.href);
  return children;
}
