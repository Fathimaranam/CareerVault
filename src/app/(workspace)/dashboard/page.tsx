import type { Metadata } from "next";
import Link from "next/link";
import { SignedInOnly } from "@/components/auth/session-gates";
import {
  DeskStillLife,
  sectionDrawings,
} from "@/components/illustrations/desk-objects";
import { PageHeader } from "@/components/ui/page-header";
import { navigation, navigationItems } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.dashboard.label };

const sections = navigationItems.filter(
  (item) => item.href !== navigation.dashboard.href,
);

export default function DashboardPage() {
  return (
    <SignedInOnly>
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-10">
        <PageHeader
          title="Your career, kept in one place."
          description="This is a placeholder. Your profile prompt and summaries will appear here once those features are built."
        />
        <DeskStillLife size={360} className="w-64 sm:w-80 lg:w-90" />
      </div>

      <section aria-labelledby="sections-heading" className="mt-8 lg:mt-10">
        <h2 id="sections-heading" className="sr-only">
          Sections
        </h2>
        <ul className="divide-y divide-line border-y border-line">
          {sections.map((section) => {
            const Drawing = sectionDrawings[section.href];

            return (
              <li key={section.href}>
                {/* The negative margin lets the hover colour reach past the
                    text while the text stays aligned with the page. */}
                <Link
                  href={section.href}
                  className="group -mx-3 grid grid-cols-[3.5rem_1fr] items-center gap-x-5 px-3 py-4 transition-colors hover:bg-sunken lg:grid-cols-[3.5rem_15rem_1fr]"
                >
                  {Drawing && (
                    <Drawing
                      size={56}
                      className="row-span-2 transition-transform motion-safe:group-hover:-rotate-3 lg:row-span-1"
                    />
                  )}
                  <span className="self-end font-serif text-record font-medium group-hover:text-brand lg:self-center">
                    {section.label}
                  </span>
                  <span className="self-start text-ink-muted lg:self-center">
                    {section.description}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </SignedInOnly>
  );
}
