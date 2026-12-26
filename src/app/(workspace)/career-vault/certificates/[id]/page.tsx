import type { Metadata } from "next";
import Link from "next/link";
import { SignedInOnly } from "@/components/auth/session-gates";
import { CertificateNotFound } from "@/components/certificates/certificate-not-found";
import { CertificatePreview } from "@/components/certificates/certificate-preview";
import { CollectionPicker } from "@/components/certificates/collection-picker";
import { DeleteCertificate } from "@/components/certificates/delete-certificate";
import { buttonClasses } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { categoryLabels } from "@/config/certificate-options";
import { certificateRoutes } from "@/config/certificate-routes";
import { navigation } from "@/config/navigation";
import { vault } from "@/lib/certificates";
import {
  formatAcademicYear,
  formatFileSize,
  formatIssueDate,
} from "@/lib/certificates/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Certificate" };

type PageProps = { params: Promise<{ id: string }> };

export default function CertificatePage({ params }: PageProps) {
  return (
    <SignedInOnly>
      <p className="mb-4">
        <TextLink href={certificateRoutes.list}>
          {navigation.careerVault.label}
        </TextLink>
      </p>
      <Certificate params={params} />
    </SignedInOnly>
  );
}

async function Certificate({ params }: PageProps) {
  const { id: userId } = await requireUser();
  const { id } = await params;
  const [certificate, collections] = await Promise.all([
    vault.getCertificate(userId, id),
    vault.listCollections(userId),
  ]);

  if (!certificate) return <CertificateNotFound />;

  const { title, academicYear, semester } = certificate;
  const details = [
    ["Category", categoryLabels[certificate.category]],
    ["Issuer", certificate.issuer],
    [
      "Issue date",
      formatIssueDate(certificate.issueDate, certificate.issueDatePrecision),
    ],
    ["Academic year", academicYear && formatAcademicYear(academicYear)],
    ["Semester", semester && `Semester ${semester}`],
    ["File name", certificate.originalFileName],
    ["File size", formatFileSize(certificate.sizeBytes)],
  ].filter(([, value]) => value);

  return (
    <>
      <h1 className="font-serif text-title wrap-anywhere">{title}</h1>
      <div className="mt-7 flex flex-wrap gap-3">
        {/* Plain links: these addresses answer with a file, not a page. */}
        <a
          href={certificateRoutes.download(id)}
          download
          className={buttonClasses()}
        >
          Download the original
        </a>
        <a
          href={certificateRoutes.preview(id)}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses("secondary")}
        >
          Open in a new tab
        </a>
        <Link
          href={certificateRoutes.edit(id)}
          className={buttonClasses("secondary")}
        >
          Edit details
        </Link>
        <DeleteCertificate id={id} title={title} />
      </div>

      <div className="mt-10 grid gap-10 border-t border-line pt-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-14">
        <div className="grid content-start gap-10">
          <section aria-labelledby="details">
            <h2 id="details" className="font-serif text-section">
              Details
            </h2>
            <dl className="mt-3 divide-y divide-line border-y border-line">
              {details.map(([name, value]) => (
                <div key={name} className="py-3">
                  <dt className="text-sm text-ink-muted">{name}</dt>
                  <dd className="wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="collections">
            <h2 id="collections" className="font-serif text-section">
              Collections
            </h2>
            <div className="mt-3">
              {collections.length > 0 && (
                <CollectionPicker
                  certificateId={id}
                  collections={collections.map(({ id, name }) => ({ id, name }))}
                  selectedIds={certificate.collectionIds}
                />
              )}
              <p className="text-ink-muted">
                {collections.length === 0 && "You have no collections yet. "}
                <TextLink href={certificateRoutes.collections}>
                  {collections.length > 0
                    ? "Manage collections"
                    : "Create a collection"}
                </TextLink>
              </p>
            </div>
          </section>
        </div>

        <section aria-labelledby="preview" className="min-w-0">
          <h2 id="preview" className="mb-4 font-serif text-section">
            Preview
          </h2>
          <CertificatePreview
            id={id}
            title={title}
            mimeType={certificate.mimeType}
          />
        </section>
      </div>
    </>
  );
}
