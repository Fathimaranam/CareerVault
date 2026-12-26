import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { Key } from "@/components/illustrations/desk-objects";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Forgot your password?" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell illustration={<Key size={230} />}>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
