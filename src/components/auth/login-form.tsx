"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, type FormErrors } from "@/components/ui/form";
import { PasswordField } from "@/components/ui/password-field";
import { EmailField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { authRoutes } from "@/config/auth-routes";
import { navigation } from "@/config/navigation";
import { logIn } from "@/lib/auth-client";
import { describeFailure } from "@/lib/auth-messages";
import {
  checkEmail,
  hasErrors,
  readPassword,
  readText,
} from "@/lib/auth-validation";
import { AuthPanel } from "./auth-panel";
import { ResendVerification } from "./resend-verification";

/** `notice` is a message from the page before, such as "password changed". */
export function LoginForm({ notice }: { notice?: React.ReactNode }) {
  const router = useRouter();
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  async function handleSubmit(form: FormData) {
    const email = readText(form, "email");
    const password = readPassword(form);
    const fields = {
      email: checkEmail(email),
      // No length check: it would say something about the password.
      password: password ? undefined : "Enter your password.",
    };
    if (hasErrors(fields)) return setErrors({ fields });

    setErrors({});
    setIsPending(true);
    const { failure } = await logIn({ email, password });

    // The button keeps loading until the dashboard appears. "replace" means that
    // the browser's Back button does not return to this form.
    if (!failure) return router.replace(navigation.dashboard.href);

    setIsPending(false);
    if (failure.code === "EMAIL_NOT_VERIFIED") setUnverifiedEmail(email);
    else setErrors(describeFailure(failure));
  }

  // The server says this only after a correct password.
  if (unverifiedEmail) {
    return (
      <AuthPanel
        takeFocus
        title="Verify your email first"
        intro={
          <>
            Open the link we emailed to{" "}
            <strong className="font-medium text-ink">{unverifiedEmail}</strong>,
            then log in. If you cannot find it or it has expired, ask for a new
            one.
          </>
        }
        footer={
          <TextLink
            href={authRoutes.login}
            onClick={() => setUnverifiedEmail(null)}
          >
            Back to log in
          </TextLink>
        }
      >
        <ResendVerification email={unverifiedEmail} />
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="Welcome back"
      intro="Log in to open your career records."
      footer={
        <p>
          New to CareerVault?{" "}
          <TextLink href={authRoutes.register}>Create an account</TextLink>
        </p>
      }
    >
      {notice}
      <Form errors={errors} isPending={isPending} onSubmit={handleSubmit}>
        <EmailField
          label="Email address"
          name="email"
          autoComplete="username"
          required
          error={errors.fields?.email}
        />
        <div className="grid gap-3">
          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            required
            error={errors.fields?.password}
          />
          <p>
            <TextLink href={authRoutes.forgotPassword}>
              Forgot your password?
            </TextLink>
          </p>
        </div>
        <Button type="submit" isLoading={isPending} loadingText="Logging in…">
          Log in
        </Button>
      </Form>
    </AuthPanel>
  );
}
