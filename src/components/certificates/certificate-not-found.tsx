import { PageHeader } from "@/components/ui/page-header";

/** The same words for a certificate that belongs to another user. */
export function CertificateNotFound() {
  return (
    <PageHeader
      title="This certificate does not exist"
      description="The address may be wrong. You can find all your certificates in your Career Vault."
    />
  );
}
