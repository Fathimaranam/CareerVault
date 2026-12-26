"use client";

import { useEffect, useId, useRef } from "react";
import { Notice } from "./notice";

export type FormErrors = {
  /** A problem with the whole form, shown above the fields. */
  form?: React.ReactNode;
  /** Problems with single fields, found by the field's name. */
  fields?: Record<string, string | undefined>;
};

type FormProps = {
  errors: FormErrors;
  /** While this is true, submitting again does nothing. */
  isPending: boolean;
  onSubmit: (data: FormData) => void;
  children: React.ReactNode;
};

/** The layout and behaviour every form shares. Fields and buttons go inside. */
export function Form({ errors, isPending, onSubmit, children }: FormProps) {
  const ref = useRef<HTMLFormElement>(null);

  // After a failed submit, go to the first field that needs attention.
  useEffect(() => {
    ref.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [errors]);

  return (
    <form
      ref={ref}
      // If someone submits before the page's JavaScript is ready, the browser
      // sends the form itself. With "get", a password would end up in the URL.
      method="post"
      // We show our own messages instead of the browser's pop-ups.
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!isPending) onSubmit(new FormData(event.currentTarget));
      }}
      className="grid gap-6"
    >
      {errors.form && <Notice tone="error">{errors.form}</Notice>}
      {children}
    </form>
  );
}

type FormSectionProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

/**
 * One titled part of a long form. On wide screens the title stands in the
 * margin, like the headings of a CV, and the fields stand beside it.
 */
export function FormSection({ title, description, children }: FormSectionProps) {
  const titleId = useId();

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="grid gap-6 border-t border-line pt-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10"
    >
      <div>
        <h2 id={titleId} className="font-serif text-record font-medium">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-ink-muted">{description}</p>
        )}
      </div>
      <div className="grid max-w-reading gap-6">{children}</div>
    </div>
  );
}
