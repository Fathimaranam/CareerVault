import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/session-gates";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.resumeStudio.label };

export default function ResumeStudioPage() {
  return (
    <SignedInOnly>
      <PlaceholderPage section={navigation.resumeStudio} />
    </SignedInOnly>
  );
}
