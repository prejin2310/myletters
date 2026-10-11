import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import MarketplaceBrowser from "@/components/invitations/MarketplaceBrowser";
import Container from "@/components/ui/Container";
import { activeTemplates, eventCategories, invitationStyles } from "@/invitation-templates/catalog";
import { listTemplateMetadata } from "@/lib/server/templateMetadata";

export const metadata = {
  title: "Invitations | Momentia",
  description: "Browse digital invitation templates for every gathering."
};

export default async function InvitationsPage() {
  let marketplaceTemplates = [];
  try {
    const published = await listTemplateMetadata({ publicOnly: true });
    marketplaceTemplates = published.map((item) => ({ ...item, id: item.templateId, slug: item.templateId, thumbnail: item.thumbnail?.url || item.thumbnail || null, style: item.tags?.[0] || item.styleTags?.[0] || "", price: item.price === 0 ? "Free" : `From Rs. ${item.price}`, previewAlt: `${item.name || item.templateId} invitation preview`, features: item.styleTags || item.tags || [] }));
  } catch {}
  if (!marketplaceTemplates.length) marketplaceTemplates = activeTemplates;
  const styles = [...new Set(marketplaceTemplates.flatMap((item) => item.tags || [item.style]).filter(Boolean))];
  return (
    <>
      <Navbar />
      <main className="marketplace-page">
        <Container className="marketplace-shell">
          <header className="marketplace-intro">
            <div><p className="eyebrow">01 / THE COLLECTION</p><h1>Find a design <em>that feels like you.</em></h1></div>
          </header>
          <section aria-label="Invitation template catalog" className="mt-7 sm:mt-8">
            <MarketplaceBrowser templates={marketplaceTemplates} categories={eventCategories} styles={styles.length ? styles : invitationStyles} />
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
