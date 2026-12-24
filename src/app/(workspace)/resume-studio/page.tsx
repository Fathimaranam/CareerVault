import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.resumeStudio.label };

export default function ResumeStudioPage() {
  return <PlaceholderPage section={navigation.resumeStudio} />;
}
