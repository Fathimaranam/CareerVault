import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.jobDescriptionAnalyzer.label };

export default function JobDescriptionAnalyzerPage() {
  return <PlaceholderPage section={navigation.jobDescriptionAnalyzer} />;
}
