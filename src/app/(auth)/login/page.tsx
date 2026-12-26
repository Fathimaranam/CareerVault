import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { SignedOutOnly } from "@/components/auth/session-gates";
import { Key } from "@/components/illustrations/desk-objects";
import { AuthShell } from "@/components/layout/auth-shell";
import { Notice } from "@/components/ui/notice";

export const metadata: Metadata = { title: "Log in" };

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell illustration={<Key size={230} />}>
      <SignedOutOnly>
        <LoginForm
          notice={
            <Suspense fallback={null}>
              <StatusNotice searchParams={searchParams} />
            </Suspense>
          }
        />
      </SignedOutOnly>
    </AuthShell>
  );
}

// The address only chooses one of these messages. Its text is never shown, so a
// prepared link cannot put words on this page.
async function StatusNotice({ searchParams }: LoginPageProps) {
  switch ((await searchParams).status) {
    case "password-changed":
      return (
        <Notice tone="success">
          Your password has been changed. Log in with the new one.
        </Notice>
      );
    case "logged-out":
      return <Notice tone="success">You are logged out.</Notice>;
    default:
      return null;
  }
}
