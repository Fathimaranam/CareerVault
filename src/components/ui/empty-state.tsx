type EmptyStateProps = {
  /** The section's drawing, at a large size. */
  illustration?: React.ReactNode;
  title: string;
  /** What the user can do next. */
  children?: React.ReactNode;
};

// Fills a page that has nothing to show yet. Once the page has records, show
// them instead of this, so that the large drawing goes away.
export function EmptyState({ illustration, title, children }: EmptyStateProps) {
  return (
    <section className="mt-10 grid items-center gap-8 border-t border-line pt-10 sm:grid-cols-[auto_1fr] sm:gap-10 md:mt-14 md:pt-14 lg:gap-16">
      {illustration}
      <div className="max-w-reading">
        <h2 className="font-serif text-section">{title}</h2>
        {children && <div className="mt-2 text-ink-muted">{children}</div>}
      </div>
    </section>
  );
}
