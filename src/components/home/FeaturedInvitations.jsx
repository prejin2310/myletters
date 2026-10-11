import Link from "next/link";
import Container from "@/components/ui/Container";
import { activeTemplates } from "@/invitation-templates/catalog";
import { listTemplateMetadata } from "@/lib/server/templateMetadata";
import TemplateCard from "@/components/shared/TemplateCard";

export default async function FeaturedInvitations() {
  let templates = activeTemplates;
  try {
    const published = await listTemplateMetadata({ publicOnly: true });
    // An unconfigured Firestore collection has no public records yet. Keep the
    // bundled, active designs visible instead of rendering an empty storefront.
    if (published.length) {
      templates = published.map((item) => {
        const catalog = activeTemplates.find((template) => template.id === item.templateId);
        if (!catalog) return null;
        return { ...catalog, ...item, id: item.templateId, slug: item.templateId, thumbnail: item.thumbnail?.url || catalog?.thumbnail, price: `From Rs. ${item.price}`, previewAlt: `${item.name || catalog?.name || item.templateId} invitation preview` };
      }).filter(Boolean);
    }
  } catch { templates = activeTemplates; }
  // Catalog records may have no featured selection yet. Keep the product
  // grid useful by falling back to every available template in that case.
  const featured = templates.filter((template) => template.featured === true);
  const shown = (featured.length ? featured : templates).slice(0, 10);
  return <section id="featured-invitations" className="collection-section"><Container><div className="section-heading"><div><p className="eyebrow">The collection</p><h2>Find a design that<br /><em>feels like you.</em></h2></div><Link href="/invitations" className="text-link">View all invitations <span aria-hidden="true">↗</span></Link></div><div className="collection-grid">{shown.map((template) => <TemplateCard key={template.id} template={template} />)}</div></Container></section>;
}
