import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { SignedOutOnly } from "@/components/auth/session-gates";
import { DeskStillLife } from "@/components/illustrations/desk-objects";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Create your account" };

export default function RegisterPage() {
  return (
    <AuthShell illustration={<DeskStillLife size={340} />}>
      <SignedOutOnly>
        <RegisterForm />
      </SignedOutOnly>
    </AuthShell>
  );
}
