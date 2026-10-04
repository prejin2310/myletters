import Link from "next/link";
import Container from "@/components/ui/Container";
import { activeTemplates } from "@/invitation-templates/catalog";
import TemplateCard from "@/components/shared/TemplateCard";
export default function FeaturedInvitations() { return <section id="featured-invitations" className="collection-section"><Container><div className="section-heading"><div><p className="eyebrow">The collection</p><h2>Designed for moments<br /><em>worth sharing.</em></h2></div><Link href="/invitations" className="text-link">View all invitations <span aria-hidden="true">↗</span></Link></div><div className="collection-grid">{activeTemplates.slice(0, 10).map((template) => <TemplateCard key={template.id} template={template} />)}</div></Container></section>; }
