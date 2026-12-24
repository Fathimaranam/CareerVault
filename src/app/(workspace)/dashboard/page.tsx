import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { navigation, navigationItems } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.dashboard.label };

const sections = navigationItems.filter(
  (item) => item.href !== navigation.dashboard.href,
);

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title={navigation.dashboard.label}
        description="This is a placeholder. Your profile prompt and summaries will appear here once those features are built."
      />

      <h2 className="mt-10 text-lg font-semibold">Sections</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <li key={section.href}>
            <Link
              href={section.href}
              className="block h-full rounded-lg border border-line bg-surface p-5 hover:border-brand"
            >
              <span className="font-semibold text-brand">{section.label}</span>
              <span className="mt-1 block text-sm text-ink-muted">
                {section.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
