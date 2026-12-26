import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Key } from "@/components/illustrations/desk-objects";
import { AuthShell } from "@/components/layout/auth-shell";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { readResetToken } from "@/lib/auth-messages";

export const metadata: Metadata = { title: "Choose a new password" };

type ResetPasswordPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// The emailed link first goes to /api/auth/reset-password/..., which checks it.
// The server then sends the browser here with either a token or an error.
export default function ResetPasswordPage(props: ResetPasswordPageProps) {
  return (
    <AuthShell illustration={<Key size={230} />}>
      <Suspense
        fallback={<LoadingIndicator>Checking your link…</LoadingIndicator>}
      >
        <ResetPassword {...props} />
      </Suspense>
    </AuthShell>
  );
}

async function ResetPassword({ searchParams }: ResetPasswordPageProps) {
  return <ResetPasswordForm token={readResetToken(await searchParams)} />;
}
