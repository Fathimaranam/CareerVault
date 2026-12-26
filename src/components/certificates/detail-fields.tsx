import { FormSection } from "@/components/ui/form";
import { PartialDateField } from "@/components/ui/partial-date-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import {
  academicYearOptions,
  categoryOptions,
  semesterOptions,
} from "@/config/certificate-options";
import type { CertificateCategory } from "@/generated/prisma/enums";

/** The details as the form shows them. The date is 2024, 2024-06 or 2024-06-15. */
export type DetailValues = {
  title: string;
  category: CertificateCategory;
  issuer: string | null;
  issueDate: string;
  academicYear: number | null;
  semester: number | null;
};

type DetailFieldsProps = {
  errors: Record<string, string | undefined>;
  /** The saved details, when they are being edited. */
  values?: DetailValues;
};

/** The fields that uploading and editing share. */
export function DetailFields({ errors, values }: DetailFieldsProps) {
  return (
    <>
      <FormSection title="Details" description="What the certificate is for.">
        <TextField
          label="Title"
          name="title"
          autoComplete="off"
          required
          defaultValue={values?.title}
          error={errors.title}
        />
        <SelectField
          label="Category"
          name="category"
          emptyLabel="Choose a category"
          options={categoryOptions}
          required
          defaultValue={values?.category}
          error={errors.category}
        />
        <TextField
          label="Issuer (optional)"
          name="issuer"
          hint="The organization that gave it to you."
          autoComplete="off"
          defaultValue={values?.issuer ?? undefined}
          error={errors.issuer}
        />
        <PartialDateField
          label="Issue date (optional)"
          name="issueDate"
          hint="The year alone is enough if you do not know the rest."
          defaultValue={values?.issueDate}
          error={errors.issueDate}
        />
      </FormSection>

      <FormSection
        title="Academic period"
        description="Helps you find it later. Leave out what does not apply."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            label="Academic year (optional)"
            name="academicYear"
            emptyLabel="No academic year"
            options={academicYearOptions(
              new Date().getFullYear(),
              values?.academicYear,
            )}
            defaultValue={values?.academicYear ?? undefined}
            error={errors.academicYear}
          />
          <SelectField
            label="Semester (optional)"
            name="semester"
            emptyLabel="No semester"
            options={semesterOptions}
            defaultValue={values?.semester ?? undefined}
            error={errors.semester}
          />
        </div>
      </FormSection>
    </>
  );
}
