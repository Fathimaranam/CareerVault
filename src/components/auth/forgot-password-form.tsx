"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, type FormErrors } from "@/components/ui/form";
import { EmailField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { authRoutes } from "@/config/auth-routes";
import { requestPasswordReset } from "@/lib/auth-client";
import { describeFailure } from "@/lib/auth-messages";
import { checkEmail, readText } from "@/lib/auth-validation";
import { AuthPanel } from "./auth-panel";

export function ForgotPasswordForm() {
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [requestedEmail, setRequestedEmail] = useState<string | null>(null);

  async function handleSubmit(form: FormData) {
    const email = readText(form, "email");
    const problem = checkEmail(email);
    if (problem) return setErrors({ fields: { email: problem } });

    setErrors({});
    setIsPending(true);
    const { failure } = await requestPasswordReset(email);
    setIsPending(false);
    if (failure) setErrors(describeFailure(failure));
    else setRequestedEmail(email);
  }

  const backToLogin = (
    <TextLink href={authRoutes.login}>Back to log in</TextLink>
  );

  // The same words whether or not the account exists (FR-46).
  if (requestedEmail) {
    return (
      <AuthPanel
        takeFocus
        title="Check your email"
        intro={
          <>
            If{" "}
            <strong className="font-medium text-ink">{requestedEmail}</strong>{" "}
            has a CareerVault password, we have sent a link to change it. The
            link works once, for 1 hour.
          </>
        }
        footer={backToLogin}
      >
        <p>No email after a few minutes? Check your spam folder first.</p>
        <Button variant="secondary" onClick={() => setRequestedEmail(null)}>
          Try again
        </Button>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="Forgot your password?"
      intro="Enter your email address and we will send you a link to choose a new one."
      footer={backToLogin}
    >
      <Form errors={errors} isPending={isPending} onSubmit={handleSubmit}>
        <EmailField
          label="Email address"
          name="email"
          required
          error={errors.fields?.email}
        />
        <Button type="submit" isLoading={isPending} loadingText="Sending…">
          Send reset link
        </Button>
      </Form>
    </AuthPanel>
  );
}
