import { MainNavigation } from "./main-navigation";

export function AppShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh md:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to main content
      </a>
      <MainNavigation />
      {/* Pages may use the full workspace width. A page that is mostly text
          narrows itself with max-w-reading. */}
      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 px-5 pt-8 pb-20 focus:outline-none md:px-10 md:pt-14 lg:px-16"
      >
        <div className="max-w-workspace">{children}</div>
      </main>
    </div>
  );
}
