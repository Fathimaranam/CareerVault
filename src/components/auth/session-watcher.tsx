"use client";

import { useEffect } from "react";
import { authRoutes, loggedOutUrl } from "@/config/auth-routes";
import { isSessionEnded, onLogOut } from "@/lib/auth-client";

// "replace" loads the login page from the server. That also throws away
// everything the browser remembered about the private pages.
const leave = (url: string) => window.location.replace(url);

/**
 * Keeps an open workspace in step with its session. The server protects the
 * pages. This handles what the server cannot see: pages already in the browser.
 */
export function SessionWatcher() {
  useEffect(() => {
    let isActive = true;

    // This request also extends the session and its cookie, about once a day.
    // It runs again when the Back button returns to a page kept in memory.
    isSessionEnded().then((ended) => {
      if (ended && isActive) leave(authRoutes.login);
    });

    // Some browsers restore a whole page with the Back button without asking the
    // server. Loading it again makes the server check the session.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", handlePageShow);
    const stopListening = onLogOut(() => leave(loggedOutUrl));

    return () => {
      isActive = false;
      window.removeEventListener("pageshow", handlePageShow);
      stopListening();
    };
  }, []);

  return null;
}
