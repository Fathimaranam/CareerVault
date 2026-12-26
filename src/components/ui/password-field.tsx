"use client";

import { useState } from "react";
import { TextField, type TextFieldProps } from "./text-field";

type PasswordFieldProps = Omit<TextFieldProps, "type" | "endControl"> & {
  /** Tells password managers whether to fill in a password or suggest one. */
  autoComplete: "current-password" | "new-password";
};

export function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={isVisible ? "text" : "password"}
      // A visible password must not be sent to a spelling service.
      spellCheck={false}
      autoCapitalize="none"
      autoCorrect="off"
      endControl={
        <button
          type="button"
          aria-label={isVisible ? "Hide password" : "Show password"}
          onClick={() => setIsVisible((visible) => !visible)}
          className="min-w-16 rounded-md px-3 text-sm font-medium text-brand hover:text-brand-strong focus-visible:-outline-offset-4"
        >
          {isVisible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
