import { SessionWatcher } from "@/components/auth/session-watcher";
import { AppShell } from "@/components/layout/app-shell";

// Shared by every page inside the (workspace) folder. The brackets keep the
// folder name out of the URL. The login pages live outside this folder, so they
// do not show the main navigation. Each page checks the session itself.
export default function WorkspaceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AppShell>
      <SessionWatcher />
      {children}
    </AppShell>
  );
}
