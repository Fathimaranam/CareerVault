type AuthShellProps = {
  /** Shown beside the form on wide screens only. */
  illustration: React.ReactNode;
  children: React.ReactNode;
};

// The frame of the login pages. The name stands in the same place as in the
// workspace, so that logging in feels like stepping further into the same room.
export function AuthShell({ illustration, children }: AuthShellProps) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[2fr_3fr]">
      <header className="border-b border-line px-5 md:px-7 lg:flex lg:flex-col lg:border-r lg:border-b-0 lg:pt-12">
        <p className="flex min-h-16 items-center font-serif text-2xl font-medium tracking-tight lg:min-h-0">
          CareerVault
        </p>
        <div className="hidden flex-1 place-items-center pb-28 lg:grid">
          {illustration}
        </div>
      </header>
      <main className="px-5 pt-10 pb-20 md:pt-16 lg:pt-[14vh]">
        <div className="mx-auto max-w-form">{children}</div>
      </main>
    </div>
  );
}
