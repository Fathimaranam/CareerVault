"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, type FormErrors } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { PasswordField } from "@/components/ui/password-field";
import { EmailField, TextField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { authRoutes } from "@/config/auth-routes";
import { register } from "@/lib/auth-client";
import { describeFailure } from "@/lib/auth-messages";
import {
  checkEmail,
  checkName,
  checkNewPassword,
  hasErrors,
  PASSWORD_HINT,
  readPassword,
  readText,
} from "@/lib/auth-validation";
import { AuthPanel } from "./auth-panel";
import { ResendVerification } from "./resend-verification";

export function RegisterForm() {
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [created, setCreated] = useState<{
    email: string;
    emailSent: boolean;
  } | null>(null);

  async function handleSubmit(form: FormData) {
    const name = readText(form, "name");
    const email = readText(form, "email");
    const password = readPassword(form);
    const fields = {
      name: checkName(name),
      email: checkEmail(email),
      password: checkNewPassword(password),
    };
    if (hasErrors(fields)) return setErrors({ fields });

    setErrors({});
    setIsPending(true);
    const { failure, emailSent } = await register({ name, email, password });
    setIsPending(false);

    if (!failure) setCreated({ email, emailSent });
    else if (failure.code === "USER_ALREADY_EXISTS") {
      setErrors({ form: <AccountExists /> });
    } else setErrors(describeFailure(failure));
  }

  if (created) {
    return <AccountCreated {...created} onRestart={() => setCreated(null)} />;
  }

  return (
    <AuthPanel
      title="Create your account"
      intro="One place for your certificates, resumes and applications."
      footer={
        <p>
          Already have an account?{" "}
          <TextLink href={authRoutes.login}>Log in</TextLink>
        </p>
      }
    >
      <Form errors={errors} isPending={isPending} onSubmit={handleSubmit}>
        <TextField
          label="Name"
          name="name"
          autoComplete="name"
          required
          error={errors.fields?.name}
        />
        <EmailField
          label="Email address"
          name="email"
          hint="We will send a link here to verify it."
          required
          error={errors.fields?.email}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          required
          error={errors.fields?.password}
        />
        <Button
          type="submit"
          isLoading={isPending}
          loadingText="Creating your account…"
        >
          Create account
        </Button>
      </Form>
    </AuthPanel>
  );
}

// FR-41: say clearly that the account exists and offer both ways forward.
function AccountExists() {
  return (
    <>
      An account with this email address already exists.{" "}
      <TextLink href={authRoutes.login}>Log in</TextLink> or{" "}
      <TextLink href={authRoutes.forgotPassword}>reset your password</TextLink>.
    </>
  );
}

function AccountCreated({
  email,
  emailSent,
  onRestart,
}: {
  email: string;
  emailSent: boolean;
  onRestart: () => void;
}) {
  const address = <strong className="font-medium text-ink">{email}</strong>;

  return (
    <AuthPanel
      takeFocus
      title={emailSent ? "Check your email" : "Your account is created"}
      intro={
        emailSent ? (
          <>
            We sent a link to {address}. Open it within 24 hours to verify your
            address, then log in.
          </>
        ) : (
          <>One step is left: verifying {address}.</>
        )
      }
      footer={
        <div className="grid gap-2">
          <p>
            Already verified?{" "}
            <TextLink href={authRoutes.login}>Log in</TextLink>
          </p>
          <p>
            Wrong address?{" "}
            <TextLink href={authRoutes.register} onClick={onRestart}>
              Register again
            </TextLink>
          </p>
        </div>
      }
    >
      {emailSent ? (
        <p>No email after a few minutes? Check your spam folder first.</p>
      ) : (
        <Notice tone="error">
          We could not send the verification email. Your account is safe. Ask for
          a new link to continue.
        </Notice>
      )}
      <ResendVerification email={email} />
    </AuthPanel>
  );
}
