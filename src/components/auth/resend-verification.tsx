"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, type FormErrors } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { EmailField } from "@/components/ui/text-field";
import { resendVerificationEmail } from "@/lib/auth-client";
import { describeFailure } from "@/lib/auth-messages";
import { checkEmail, readText } from "@/lib/auth-validation";

/** Sends a new verification link. Asks for the address only if it is unknown. */
export function ResendVerification({ email }: { email?: string }) {
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(form: FormData) {
    const address = email ?? readText(form, "email");
    const problem = checkEmail(address);
    setIsSent(false);
    if (problem) return setErrors({ fields: { email: problem } });

    setErrors({});
    setIsPending(true);
    const { failure } = await resendVerificationEmail(address);
    setIsPending(false);
    if (failure) setErrors(describeFailure(failure));
    else setIsSent(true);
  }

  return (
    <Form errors={errors} isPending={isPending} onSubmit={handleSubmit}>
      {/* The server gives the same answer for unknown addresses, so the message
          must not promise that an email was sent. */}
      {isSent && (
        <Notice tone="success">
          If this address is waiting to be verified, a new link is on its way.
        </Notice>
      )}
      {!email && (
        <EmailField
          label="Email address"
          name="email"
          required
          error={errors.fields?.email}
        />
      )}
      <Button
        type="submit"
        variant={email ? "secondary" : "primary"}
        isLoading={isPending}
        loadingText="Sending…"
      >
        Send a new link
      </Button>
    </Form>
  );
}
