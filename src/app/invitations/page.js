import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import MarketplaceBrowser from "@/components/invitations/MarketplaceBrowser";
import Container from "@/components/ui/Container";
import { activeTemplates, eventCategories, invitationStyles } from "@/invitation-templates/catalog";
import { listTemplateMetadata } from "@/lib/server/templateMetadata";

export const metadata = {
  title: "Invitations | My Letter",
  description: "Browse digital invitation templates for every gathering."
};

export default async function InvitationsPage() {
  let marketplaceTemplates = activeTemplates;
  try {
    const published = await listTemplateMetadata({ publicOnly: true });
    // Use the catalog as the public fallback until templates are configured and
    // marked as published in the admin collection.
    if (published.length) {
      marketplaceTemplates = published.map((item) => {
        const catalog = activeTemplates.find((template) => template.id === item.templateId);
        if (!catalog) return null;
        return { ...catalog, ...item, id: item.templateId, slug: item.templateId, thumbnail: item.thumbnail?.url || catalog?.thumbnail, style: item.tags?.[0] || catalog?.style || "", price: `From Rs. ${item.price}`, previewAlt: `${item.name || catalog?.name || item.templateId} invitation preview`, features: item.tags?.length ? item.tags : (catalog?.features || []) };
      }).filter(Boolean);
    }
  } catch { marketplaceTemplates = activeTemplates; }
  const styles = [...new Set(marketplaceTemplates.flatMap((item) => item.tags || [item.style]).filter(Boolean))];
  return (
    <>
      <Navbar />
      <main className="marketplace-page">
        <Container className="marketplace-shell">
          <div className="marketplace-intro">
            <p className="eyebrow">The collection</p>
            <h1>Find your perfect<br />invitation.</h1>
            <p>Explore animated designs made to feel personal from the first hello.</p>
          </div>
          <section aria-label="Invitation template catalog" className="mt-7 sm:mt-8">
            <MarketplaceBrowser templates={marketplaceTemplates} categories={eventCategories} styles={styles.length ? styles : invitationStyles} />
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
