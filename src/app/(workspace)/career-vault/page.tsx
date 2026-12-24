import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.careerVault.label };

export default function CareerVaultPage() {
  return <PlaceholderPage section={navigation.careerVault} />;
}
