import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthPanel } from "@/components/auth/auth-panel";
import { ResendVerification } from "@/components/auth/resend-verification";
import { Envelope } from "@/components/illustrations/desk-objects";
import { AuthShell } from "@/components/layout/auth-shell";
import { buttonClasses } from "@/components/ui/button";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { TextLink } from "@/components/ui/text-link";
import { authRoutes } from "@/config/auth-routes";
import {
  readVerificationStatus,
  type VerificationStatus,
} from "@/lib/auth-messages";

export const metadata: Metadata = { title: "Verify your email" };

type VerifyEmailPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// The emailed link first goes to /api/auth/verify-email, which checks it. The
// server then sends the browser here with the result.
export default function VerifyEmailPage(props: VerifyEmailPageProps) {
  return (
    <AuthShell illustration={<Envelope size={230} />}>
      <Suspense
        fallback={<LoadingIndicator>Checking your link…</LoadingIndicator>}
      >
        <VerificationResult {...props} />
      </Suspense>
    </AuthShell>
  );
}

const needsLink: Record<
  Exclude<VerificationStatus, "verified">,
  { title: string; intro: string }
> = {
  expired: {
    title: "This link has expired",
    intro:
      "Verification links work for 24 hours. Enter your email address and we will send you a new one.",
  },
  invalid: {
    title: "This link does not work",
    intro:
      "It may be incomplete. Try opening it from the email again, or enter your email address to get a new one.",
  },
  waiting: {
    title: "Verify your email",
    intro:
      "Open the link in the email we sent you. If you cannot find it, enter your email address to get a new one.",
  },
};

async function VerificationResult({ searchParams }: VerifyEmailPageProps) {
  const status = readVerificationStatus(await searchParams);

  if (status === "verified") {
    return (
      <AuthPanel
        title="Your email is verified"
        intro="Your account is ready. Log in to open it."
      >
        <Link href={authRoutes.login} className={buttonClasses()}>
          Log in
        </Link>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      {...needsLink[status]}
      footer={
        <p>
          Already verified? <TextLink href={authRoutes.login}>Log in</TextLink>
        </p>
      }
    >
      <ResendVerification />
    </AuthPanel>
  );
}
