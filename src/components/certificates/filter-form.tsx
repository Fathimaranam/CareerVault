"use client";

import Form from "next/form";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { SelectField, type SelectOption } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { categoryOptions, semesterOptions } from "@/config/certificate-options";
import { certificateRoutes } from "@/config/certificate-routes";
import { formatAcademicYear } from "@/lib/certificates/format";
import { hasFilters, type CertificateFilters } from "@/lib/certificates/filters";
import { focusNextResults, ShowAllLink } from "./results-heading";

type FilterFormProps = {
  filters: CertificateFilters;
  /** The academic years that the user's certificates have. */
  years: number[];
  collections: { id: string; name: string }[];
};

/** Submitting puts the choices into the page's address. */
export function FilterForm({ filters, years, collections }: FilterFormProps) {
  // Someone can open an address with a year that no certificate has any more.
  const allYears =
    filters.year && !years.includes(filters.year)
      ? [filters.year, ...years]
      : years;

  return (
    <Form
      action={certificateRoutes.list}
      onSubmit={focusNextResults}
      role="search"
      aria-label="Certificates"
      // Shows the new values when the address changes in another way.
      key={JSON.stringify(filters)}
      className="grid gap-5"
    >
      <TextField
        label="Search"
        name="q"
        type="search"
        hint="Looks in the title and the issuer."
        defaultValue={filters.q}
        maxLength={200}
        enterKeyHint="search"
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 xl:grid-cols-4">
        <Filter
          label="Category"
          name="category"
          emptyLabel="All"
          options={categoryOptions}
          value={filters.category}
        />
        <Filter
          label="Academic year"
          name="year"
          emptyLabel="All"
          options={allYears.map((year) => ({
            value: `${year}`,
            label: formatAcademicYear(year),
          }))}
          value={filters.year}
        />
        <Filter
          label="Semester"
          name="semester"
          emptyLabel="All"
          options={semesterOptions}
          value={filters.semester}
        />
        <Filter
          label="Collection"
          name="collection"
          emptyLabel="All"
          options={collections.map(({ id, name }) => ({
            value: id,
            label: name,
          }))}
          value={filters.collection}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SubmitButton />
        {hasFilters(filters) && (
          <ShowAllLink>Clear search and filters</ShowAllLink>
        )}
      </div>
    </Form>
  );
}

function Filter({
  value,
  ...field
}: {
  label: string;
  name: string;
  emptyLabel: string;
  options: SelectOption[];
  value?: string | number;
}) {
  return <SelectField {...field} defaultValue={value ?? ""} />;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="secondary"
      isLoading={pending}
      loadingText="Searching…"
    >
      Search
    </Button>
  );
}
