type PageHeaderProps = {
  title: string;
  description: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header>
      <h1 className="font-serif text-title">{title}</h1>
      <p className="mt-3 max-w-reading text-ink-muted md:text-lg">
        {description}
      </p>
    </header>
  );
}
