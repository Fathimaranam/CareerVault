import type { NavigationItem } from "@/config/navigation";
import { PageHeader } from "./page-header";

// Temporary content for sections that have not been built yet.
export function PlaceholderPage({ section }: { section: NavigationItem }) {
  return (
    <>
      <PageHeader title={section.label} description={section.description} />
      <p className="mt-8 rounded-lg border border-dashed border-line bg-surface p-6 text-ink-muted">
        This section has not been built yet.
      </p>
    </>
  );
}
