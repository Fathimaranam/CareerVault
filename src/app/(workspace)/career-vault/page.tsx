import type { Metadata } from "next";
import Link from "next/link";
import { SignedInOnly } from "@/components/auth/session-gates";
import { CertificateList } from "@/components/certificates/certificate-list";
import { FilterForm } from "@/components/certificates/filter-form";
import {
  ResultsHeading,
  ShowAllLink,
} from "@/components/certificates/results-heading";
import { ArchiveBox } from "@/components/illustrations/desk-objects";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { certificateRoutes } from "@/config/certificate-routes";
import { navigation } from "@/config/navigation";
import { vault } from "@/lib/certificates";
import { hasFilters, readFilters } from "@/lib/certificates/filters";
import { countCertificates } from "@/lib/certificates/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: navigation.careerVault.label };

type PageProps = Pick<React.ComponentProps<typeof Certificates>, "searchParams">;

export default function CareerVaultPage({ searchParams }: PageProps) {
  return (
    <SignedInOnly>
      <Certificates searchParams={searchParams} />
    </SignedInOnly>
  );
}

async function Certificates({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id: userId } = await requireUser();
  const params = await searchParams;
  const filters = readFilters(params);
  const isFiltered = hasFilters(filters);

  const [certificates, years, collections, hasAny] = await Promise.all([
    vault.listCertificates(userId, filters),
    vault.listAcademicYears(userId),
    vault.listCollections(userId),
    isFiltered ? vault.hasCertificates(userId) : null,
  ]);
  const isEmpty = !(hasAny ?? certificates.length > 0);
  const { label, description } = navigation.careerVault;

  return (
    <>
      <PageHeader title={label} description={description} />
      {params.status === "deleted" && (
        <div className="mt-7 max-w-reading">
          <Notice tone="success">
            The certificate and its file are deleted.
          </Notice>
        </div>
      )}
      {isEmpty ? (
        <EmptyVault hasCollections={collections.length > 0} />
      ) : (
        <>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={certificateRoutes.add} className={buttonClasses()}>
              Add a certificate
            </Link>
            <Link
              href={certificateRoutes.collections}
              className={buttonClasses("secondary")}
            >
              Collections
            </Link>
          </div>

          <div className="mt-10 border-t border-line pt-8">
            <FilterForm
              filters={filters}
              years={years}
              collections={collections}
            />
          </div>

          <section aria-labelledby="results" className="mt-10">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6">
              <ResultsHeading>
                {isFiltered ? "Search results" : "Certificates"}
              </ResultsHeading>
              <p role="status" className="text-ink-muted">
                {countCertificates(certificates.length)}
              </p>
            </div>
            {certificates.length > 0 ? (
              <CertificateList certificates={certificates} />
            ) : (
              <div className="border-y border-line py-8">
                <p className="font-medium">No certificate matches.</p>
                <p className="mt-1 text-ink-muted">
                  Try fewer words or filters, or{" "}
                  <ShowAllLink>show all certificates</ShowAllLink>.
                </p>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}

function EmptyVault({ hasCollections }: { hasCollections: boolean }) {
  return (
    <EmptyState
      illustration={<ArchiveBox size={220} className="w-44 sm:w-55" />}
      title="Put your certificates in one safe place."
    >
      <p>
        Add a course, workshop or competition certificate. The original file
        stays private, and you can find it again by its details.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={certificateRoutes.add} className={buttonClasses()}>
          Add your first certificate
        </Link>
        {hasCollections && (
          <Link
            href={certificateRoutes.collections}
            className={buttonClasses("secondary")}
          >
            Collections
          </Link>
        )}
      </div>
    </EmptyState>
  );
}
