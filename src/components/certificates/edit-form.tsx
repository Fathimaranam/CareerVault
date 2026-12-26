"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Form, type FormErrors } from "@/components/ui/form";
import { certificateRoutes } from "@/config/certificate-routes";
import { editCertificate } from "@/lib/certificates/certificate-client";
import { DetailFields, type DetailValues } from "./detail-fields";

type EditFormProps = { id: string; values: DetailValues };

export function EditForm(props: EditFormProps) {
  const [visit, setVisit] = useState(0);
  // Next.js keeps a page in memory after someone leaves it. Starting again at
  // every visit makes sure that cancelled changes do not come back.
  useEffect(() => () => setVisit((number) => number + 1), []);
  return <EditFormFields key={visit} {...props} />;
}

function EditFormFields({ id, values }: EditFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(form: FormData) {
    setErrors({});
    setIsPending(true);
    const problems = await editCertificate(id, form);
    setIsPending(false);
    if (problems) return setErrors(problems);
    router.replace(certificateRoutes.details(id));
    router.refresh();
  }

  return (
    <Form errors={errors} isPending={isPending} onSubmit={handleSubmit}>
      <DetailFields errors={errors.fields ?? {}} values={values} />
      <div className="flex flex-wrap gap-3 border-t border-line pt-8 md:pl-66">
        <Button type="submit" isLoading={isPending} loadingText="Saving…">
          Save changes
        </Button>
        {!isPending && (
          <Link
            href={certificateRoutes.details(id)}
            className={buttonClasses("secondary")}
          >
            Cancel
          </Link>
        )}
      </div>
    </Form>
  );
}
