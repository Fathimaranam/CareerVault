"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { categoryLabels } from "@/config/certificate-options";
import { certificateRoutes } from "@/config/certificate-routes";
import { downloadZip } from "@/lib/certificates/certificate-client";
import {
  countCertificates,
  formatAcademicYear,
  formatIssueDate,
} from "@/lib/certificates/format";
import type { ListedCertificate } from "@/lib/certificates/vault";
import { checkZipSelection } from "@/lib/certificates/zip-limits";

/**
 * One row for each certificate, with its category in the margin like a CV. The
 * boxes choose what goes into a ZIP. Without a choice, it holds the whole list.
 */
export function CertificateList({
  certificates,
}: {
  certificates: ListedCertificate[];
}) {
  const [ticked, setTicked] = useState<string[]>([]);
  // After a new search, only what is still in the list counts.
  const selected = certificates.filter(({ id }) => ticked.includes(id));
  const hasAll = selected.length === certificates.length;

  return (
    <>
      <ZipBar
        certificates={selected.length > 0 ? selected : certificates}
        isSelection={selected.length > 0}
      >
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={hasAll}
            ref={(box) => {
              if (box) box.indeterminate = selected.length > 0 && !hasAll;
            }}
            onChange={() =>
              setTicked(hasAll ? [] : certificates.map(({ id }) => id))
            }
            className={checkboxClasses}
          />
          Select all
        </label>
      </ZipBar>
      <ul className="divide-y divide-line border-y border-line">
        {certificates.map((certificate) => {
          const { id } = certificate;
          return (
            <CertificateRow
              key={id}
              certificate={certificate}
              isSelected={ticked.includes(id)}
              onSelect={(isSelected) =>
                setTicked((ids) =>
                  isSelected ? [...ids, id] : ids.filter((other) => other !== id),
                )
              }
            />
          );
        })}
      </ul>
    </>
  );
}

const checkboxClasses = "size-5 shrink-0 cursor-pointer accent-brand";

type ZipBarProps = {
  certificates: ListedCertificate[];
  isSelection: boolean;
  children: React.ReactNode;
};

function ZipBar({ certificates, isSelection, children }: ZipBarProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    const problem = checkZipSelection(certificates.map((c) => c.sizeBytes));
    setError(problem ?? null);
    if (problem) return;
    setIsPending(true);
    setError(await downloadZip(certificates.map(({ id }) => id)));
    setIsPending(false);
  }

  return (
    <div className="mb-4 grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {children}
        <Button
          variant="secondary"
          isLoading={isPending}
          loadingText="Preparing the ZIP…"
          onClick={handleDownload}
        >
          {isSelection
            ? `Download ${countCertificates(certificates.length)} as ZIP`
            : "Download all as ZIP"}
        </Button>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

type CertificateRowProps = {
  certificate: ListedCertificate;
  isSelected: boolean;
  onSelect: (isSelected: boolean) => void;
};

function CertificateRow({
  certificate,
  isSelected,
  onSelect,
}: CertificateRowProps) {
  const { id, title, category, issuer, academicYear, semester } = certificate;
  const issued = formatIssueDate(
    certificate.issueDate,
    certificate.issueDatePrecision,
  );
  const source = [issuer, issued && `Issued ${issued}`];
  const period = [
    academicYear && formatAcademicYear(academicYear),
    semester && `Semester ${semester}`,
  ];

  return (
    // The link covers the whole row, so the row is easy to press on a phone. The
    // hover colour ("before:") reaches a little past the text and the lines.
    <li className="group relative isolate grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 before:absolute before:inset-y-0 before:-inset-x-3 before:-z-10 before:transition-colors hover:before:bg-sunken">
      {/* Above the link. Its whole area ticks the box, not only the square. */}
      <label className="relative z-10 -ml-3 flex cursor-pointer pt-5 pr-2 pl-3">
        <input
          type="checkbox"
          aria-label={`Select “${title}”`}
          checked={isSelected}
          onChange={(event) => onSelect(event.target.checked)}
          className={`mt-0.5 ${checkboxClasses}`}
        />
      </label>
      <div className="grid gap-x-10 gap-y-1 py-5 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <p className="text-sm text-ink-muted sm:pt-1">
          {categoryLabels[category]}
        </p>
        <div className="min-w-0 wrap-anywhere">
          <h3 className="font-serif text-record font-medium group-hover:text-brand">
            <Link
              href={certificateRoutes.details(id)}
              className="after:absolute after:inset-0"
            >
              {title}
            </Link>
          </h3>
          <Line parts={source} className="mt-1" />
          <Line parts={period} className="mt-1 text-sm" />
        </div>
      </div>
    </li>
  );
}

/** The known parts in one line. Nothing if no part is known. */
function Line({
  parts,
  className,
}: {
  parts: (string | number | null)[];
  className: string;
}) {
  const known = parts.filter(Boolean);
  if (known.length === 0) return null;
  return <p className={`text-ink-muted ${className}`}>{known.join(" · ")}</p>;
}
