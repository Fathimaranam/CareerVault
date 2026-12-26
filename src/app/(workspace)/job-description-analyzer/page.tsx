import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/session-gates";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.jobDescriptionAnalyzer.label };

export default function JobDescriptionAnalyzerPage() {
  return (
    <SignedInOnly>
      <PlaceholderPage section={navigation.jobDescriptionAnalyzer} />
    </SignedInOnly>
  );
}
