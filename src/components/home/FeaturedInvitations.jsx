import { activeTemplates } from "@/invitation-templates/catalog";
import { listTemplateMetadata } from "@/lib/server/templateMetadata";
import CollectionShowcase from "@/components/home/CollectionShowcase";

export default async function FeaturedInvitations() {
  let templates = activeTemplates;
  try {
    const published = await listTemplateMetadata({ publicOnly: true });
    if (published.length) templates = published.map((item) => {
      const catalog = activeTemplates.find((template) => template.id === item.templateId);
      return catalog ? { ...catalog, ...item, id: item.templateId, slug: item.templateId, thumbnail: item.thumbnail?.url || catalog.thumbnail, price: item.price === 0 ? "Free" : `From Rs. ${item.price}`, previewAlt: `${item.name || catalog.name} invitation preview` } : null;
    }).filter(Boolean);
  } catch {}
  const featured = templates.filter((template) => template.featured);
  return <section id="featured-invitations" className="atelier-collection"><CollectionShowcase templates={featured.length ? featured : templates} /></section>;
}
