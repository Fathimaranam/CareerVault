"use client";

import { useEffect, useRef } from "react";
import { TextLink } from "@/components/ui/text-link";
import { certificateRoutes } from "@/config/certificate-routes";

// A new search replaces the page's content, and the button or link that was just
// used disappears with it. Without this, keyboard and screen reader users would
// start again at the top of the page. The note is kept outside the components,
// because they are replaced too.
let shouldFocusResults = false;

/** Call this when the user asks for other results. */
export function focusNextResults() {
  shouldFocusResults = true;
}

export function ResultsHeading({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  // Runs after every change, because the heading may also stay in place.
  useEffect(() => {
    if (!shouldFocusResults) return;
    shouldFocusResults = false;
    ref.current?.focus();
  });

  return (
    <h2
      ref={ref}
      id="results"
      tabIndex={-1}
      className="font-serif text-section focus:outline-none"
    >
      {children}
    </h2>
  );
}

/** Leads back to the full list. */
export function ShowAllLink({ children }: { children: React.ReactNode }) {
  return (
    <TextLink href={certificateRoutes.list} onClick={focusNextResults}>
      {children}
    </TextLink>
  );
}
