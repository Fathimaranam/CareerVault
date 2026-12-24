import { AppShell } from "@/components/layout/app-shell";

// Shared by every page inside the (workspace) folder. The brackets keep the
// folder name out of the URL. Future login pages can live outside this folder
// so that they do not show the main navigation.
export default function WorkspaceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
