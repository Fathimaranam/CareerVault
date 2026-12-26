import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/session-gates";
import { CollectionList } from "@/components/certificates/collection-list";
import { NewCollection } from "@/components/certificates/new-collection";
import { PageHeader } from "@/components/ui/page-header";
import { TextLink } from "@/components/ui/text-link";
import { certificateRoutes } from "@/config/certificate-routes";
import { navigation } from "@/config/navigation";
import { vault } from "@/lib/certificates";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <SignedInOnly>
      <Collections />
    </SignedInOnly>
  );
}

async function Collections() {
  const { id: userId } = await requireUser();
  const collections = await vault.listCollections(userId);

  return (
    <>
      <p className="mb-4">
        <TextLink href={certificateRoutes.list}>
          {navigation.careerVault.label}
        </TextLink>
      </p>
      <PageHeader
        title="Collections"
        description="Group certificates for a purpose, such as internship applications. One certificate can be in several collections."
      />
      <div className="mt-10 grid gap-10 border-t border-line pt-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
        <NewCollection />
        <section aria-labelledby="your-collections">
          <h2 id="your-collections" className="mb-4 font-serif text-section">
            Your collections
          </h2>
          <CollectionList collections={collections} />
        </section>
      </div>
    </>
  );
}
