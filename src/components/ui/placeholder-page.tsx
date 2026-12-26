import { sectionDrawings } from "@/components/illustrations/desk-objects";
import type { NavigationItem } from "@/config/navigation";
import { EmptyState } from "./empty-state";
import { PageHeader } from "./page-header";

// Temporary content for sections that have not been built yet.
export function PlaceholderPage({ section }: { section: NavigationItem }) {
  const Drawing = sectionDrawings[section.href];

  return (
    <>
      <PageHeader title={section.label} description={section.description} />
      <EmptyState
        illustration={Drawing && <Drawing size={220} className="w-44 sm:w-55" />}
        title="This section has not been built yet."
      />
    </>
  );
}
