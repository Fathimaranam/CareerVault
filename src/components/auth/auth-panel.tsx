"use client";

import { useEffect, useRef } from "react";

type AuthPanelProps = {
  title: string;
  intro?: React.ReactNode;
  /** Use this when the panel replaces a form, so that keyboard and screen reader
      users are taken to the new content. */
  takeFocus?: boolean;
  children?: React.ReactNode;
  /** Links to the other login pages. */
  footer?: React.ReactNode;
};

/** The title, content and links of one login page. */
export function AuthPanel({
  title,
  intro,
  takeFocus = false,
  children,
  footer,
}: AuthPanelProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (takeFocus) titleRef.current?.focus();
  }, [takeFocus]);

  return (
    <>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="font-serif text-title focus:outline-none"
      >
        {title}
      </h1>
      {intro && (
        <div className="mt-3 wrap-anywhere text-ink-muted">{intro}</div>
      )}
      {children && <div className="mt-8 grid gap-6">{children}</div>}
      {footer && (
        <div className="mt-8 border-t border-line pt-6 text-ink-muted">
          {footer}
        </div>
      )}
    </>
  );
}
