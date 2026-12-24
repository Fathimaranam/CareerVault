import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.applicationTracker.label };

export default function ApplicationTrackerPage() {
  return <PlaceholderPage section={navigation.applicationTracker} />;
}
