import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/session-gates";
import { PlaceholderPage } from "@/components/ui/placeholder-page";
import { navigation } from "@/config/navigation";

export const metadata: Metadata = { title: navigation.profile.label };

export default function ProfilePage() {
  return (
    <SignedInOnly>
      <PlaceholderPage section={navigation.profile} />
    </SignedInOnly>
  );
}
