import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/session-gates";
import { CertificateNotFound } from "@/components/certificates/certificate-not-found";
import { EditForm } from "@/components/certificates/edit-form";
import { PageHeader } from "@/components/ui/page-header";
import { TextLink } from "@/components/ui/text-link";
import { certificateRoutes } from "@/config/certificate-routes";
import { navigation } from "@/config/navigation";
import { vault } from "@/lib/certificates";
import { writePartialDate } from "@/lib/partial-date";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit certificate" };

type PageProps = { params: Promise<{ id: string }> };

export default function EditCertificatePage({ params }: PageProps) {
  return (
    <SignedInOnly>
      <p className="mb-4">
        <TextLink href={certificateRoutes.list}>
          {navigation.careerVault.label}
        </TextLink>
      </p>
      <Edit params={params} />
    </SignedInOnly>
  );
}

async function Edit({ params }: PageProps) {
  const { id: userId } = await requireUser();
  const { id } = await params;
  const certificate = await vault.getCertificate(userId, id);
  if (!certificate) return <CertificateNotFound />;

  const { title, category, issuer, academicYear, semester } = certificate;
  const issueDate = writePartialDate(
    certificate.issueDate,
    certificate.issueDatePrecision,
  );
  return (
    <>
      <PageHeader
        title="Edit details"
        description="The original file and its collections stay as they are."
      />
      <div className="mt-10">
        <EditForm
          id={id}
          values={{ title, category, issuer, issueDate, academicYear, semester }}
        />
      </div>
    </>
  );
}
