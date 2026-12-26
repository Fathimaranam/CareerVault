"use client";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

// Shown inside the workspace when a page fails, for example because the database
// cannot be reached to check the session. The page's content stays hidden.
export default function WorkspaceError({ retry }: { retry: () => void }) {
  return (
    <div className="grid max-w-form gap-6">
      <h1 className="font-serif text-title">This page did not open</h1>
      <Notice tone="error">
        Something went wrong on our side. Please try again.
      </Notice>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
