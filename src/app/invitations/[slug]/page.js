import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/home/Footer";
import TemplateActions from "@/components/invitations/TemplateActions";
import TemplateInformation from "@/components/invitations/TemplateInformation";
import TemplatePreview from "@/components/invitations/TemplatePreview";
import Navbar from "@/components/layout/Navbar";
import Container from "@/components/ui/Container";
import { activeTemplates, getTemplateBySlug } from "@/invitation-templates/catalog";

export function generateStaticParams() { return activeTemplates.map((template) => ({ slug: template.slug })); }
export async function generateMetadata({ params }) { const { slug } = await params; const template = getTemplateBySlug(slug); return template ? { title: `${template.name} | Momentia`, description: `Preview the ${template.name} digital invitation template.` } : {}; }

export default async function InvitationDetailPage({ params }) {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) notFound();
  return <><Navbar /><main className="invitation-detail-page pb-28 pt-7 sm:pt-10 lg:min-h-screen lg:pb-16"><Container className="invitation-detail-shell"><Link href="/invitations" className="invitation-detail-back">&larr; Collection</Link><div className="invitation-detail-frame mt-5 grid gap-7 lg:grid-cols-[minmax(16rem,.72fr)_minmax(0,1fr)] lg:gap-10"><div className="invitation-detail-preview"><TemplatePreview template={template} /></div><aside className="invitation-detail-copy lg:pt-1"><TemplateInformation template={template} /><TemplateActions template={template} className="mt-6 hidden lg:flex" /></aside></div></Container></main><div className="invitation-mobile-actions fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 lg:hidden"><div className="mx-auto flex max-w-md"><TemplateActions template={template} className="w-full [&>a:first-child]:order-2 [&>a:last-child]:order-1" /></div></div><Footer /></>;
}
