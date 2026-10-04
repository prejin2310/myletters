import { notFound } from "next/navigation";
import Footer from "@/components/home/Footer";
import TemplateActions from "@/components/invitations/TemplateActions";
import TemplateInformation from "@/components/invitations/TemplateInformation";
import TemplatePreview from "@/components/invitations/TemplatePreview";
import Navbar from "@/components/layout/Navbar";
import Container from "@/components/ui/Container";
import { getTemplateBySlug } from "@/invitation-templates/catalog";
import { getTemplateMetadata } from "@/lib/server/templateMetadata";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const base = getTemplateBySlug(slug);
  const metadata = await getTemplateMetadata(slug, { publicOnly: true }).catch(() => null);
  const template = base && metadata ? { ...base, ...metadata, id: slug, slug, price: `From Rs. ${metadata.price}`, style: metadata.tags?.[0] || base.style, features: metadata.tags || [] } : null;

  return template ? { title: `${template.name} | My Letter`, description: `Preview the ${template.name} digital invitation template.` } : {};
}

export default async function InvitationDetailPage({ params }) {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);

  if (!template) notFound();

  return (
    <>
      <Navbar />
      <main className="page-shell pb-32 pt-12 sm:pt-16 lg:min-h-screen lg:pb-24">
        <Container>
          <a href="/invitations" className="inline-flex min-h-10 items-center text-sm font-semibold text-muted-foreground transition-colors hover:text-primary">← All invitations</a>
          <div className="mt-4 grid gap-8 lg:mt-8 lg:grid-cols-[minmax(18rem,0.4fr)_minmax(0,0.6fr)] lg:items-start lg:gap-16">
            <TemplatePreview template={template} />
            <aside className="lg:pt-4">
              <TemplateInformation template={template} />
              <TemplateActions template={template} className="mt-8 hidden lg:flex" />
            </aside>
          </div>
        </Container>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <TemplateActions template={template} className="w-full [&>a:first-child]:order-2 [&>a:last-child]:order-1" />
        </div>
      </div>
      <Footer />
    </>
  );
}
