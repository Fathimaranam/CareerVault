"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Form, type FormErrors } from "@/components/ui/form";
import { PasswordField } from "@/components/ui/password-field";
import { TextLink } from "@/components/ui/text-link";
import { authRoutes } from "@/config/auth-routes";
import { resetPassword } from "@/lib/auth-client";
import { describeFailure } from "@/lib/auth-messages";
import {
  checkNewPassword,
  PASSWORD_HINT,
  readPassword,
} from "@/lib/auth-validation";
import { AuthPanel } from "./auth-panel";

/** `token` comes from the emailed link. Null means that the link cannot be used. */
export function ResetPasswordForm({ token }: { token: string | null }) {
  const router = useRouter();
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [isRefused, setIsRefused] = useState(false);

  if (!token || isRefused) {
    return (
      <AuthPanel
        takeFocus={isRefused}
        title="This link no longer works"
        intro="A reset link works once, for 1 hour. Ask for a new one to continue."
        footer={<TextLink href={authRoutes.login}>Back to log in</TextLink>}
      >
        <Link href={authRoutes.forgotPassword} className={buttonClasses()}>
          Get a new link
        </Link>
      </AuthPanel>
    );
  }

  async function handleSubmit(form: FormData) {
    const newPassword = readPassword(form);
    const problem = checkNewPassword(newPassword);
    if (problem) return setErrors({ fields: { password: problem } });

    setErrors({});
    setIsPending(true);
    const { failure } = await resetPassword({ token: token!, newPassword });

    // "replace" also removes the used token from the address bar.
    if (!failure) {
      return router.replace(`${authRoutes.login}?status=password-changed`);
    }

    setIsPending(false);
    // The link can expire or be used elsewhere while this page is open.
    if (failure.code === "INVALID_TOKEN") setIsRefused(true);
    else setErrors(describeFailure(failure));
  }

  return (
    <AuthPanel
      title="Choose a new password"
      intro="Afterwards you will be logged out on all devices and can log in with the new password."
    >
      <Form errors={errors} isPending={isPending} onSubmit={handleSubmit}>
        <PasswordField
          label="New password"
          name="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          required
          error={errors.fields?.password}
        />
        <Button type="submit" isLoading={isPending} loadingText="Saving…">
          Save new password
        </Button>
      </Form>
    </AuthPanel>
  );
}
