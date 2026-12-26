import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/session-gates";
import { UploadForm } from "@/components/certificates/upload-form";
import { PageHeader } from "@/components/ui/page-header";
import { TextLink } from "@/components/ui/text-link";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: "Add a certificate" };

export default function NewCertificatePage() {
  return (
    <SignedInOnly>
      <p className="mb-4">
        <TextLink href={navigation.careerVault.href}>
          {navigation.careerVault.label}
        </TextLink>
      </p>
      <PageHeader
        title="Add a certificate"
        description="Keep the original file with the details you need to find it again."
      />
      <div className="mt-10">
        <UploadForm />
      </div>
    </SignedInOnly>
  );
}
