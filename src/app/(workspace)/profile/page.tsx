import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.profile.label };

export default function ProfilePage() {
  return <PlaceholderPage section={navigation.profile} />;
}
