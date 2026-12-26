"use client";

import { useState } from "react";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { loggedOutUrl } from "@/config/auth-routes";
import { logOut } from "@/lib/auth-client";

/** Styled like the navigation items it stands below. */
export function LogoutButton() {
  const [isPending, setIsPending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function handleClick() {
    if (isPending) return;
    setIsPending(true);
    setHasFailed(false);
    const { failure } = await logOut();

    // A full page load instead of a Next.js navigation: it clears everything
    // this tab still has in memory.
    if (!failure) return window.location.replace(loggedOutUrl);

    // Never pretend: the session may still be active.
    setIsPending(false);
    setHasFailed(true);
  }

  return (
    <>
      <button
        type="button"
        aria-disabled={isPending || undefined}
        onClick={handleClick}
        className="flex min-h-11 w-full items-center text-left text-ink-muted hover:text-ink md:text-[0.9375rem]"
      >
        {isPending ? (
          <LoadingIndicator>Logging out…</LoadingIndicator>
        ) : (
          "Log out"
        )}
      </button>
      {hasFailed && (
        <p role="alert" className="text-sm font-medium text-danger">
          We could not log you out. Check your connection and try again.
        </p>
      )}
    </>
  );
}
