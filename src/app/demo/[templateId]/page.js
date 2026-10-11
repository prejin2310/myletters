import { notFound } from "next/navigation";
import TemplateRenderer from "@/invitation-templates/TemplateRenderer";
import { getAdminTemplate } from "@/lib/server/admin/templates";
import { getDemoInvitation } from "@/lib/server/admin/templateSamples";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { templateId } = await params;
  const template = await getAdminTemplate(templateId);

  return template ? { title: `${template.name} Demo | My Letter`, description: `View the ${template.name} invitation demo.` } : {};
}

export default async function TemplateDemoPage({ params }) {
  const { templateId } = await params;
  const invitation = await getDemoInvitation(templateId);

  if (!invitation) notFound();

  return <TemplateRenderer templateId={templateId} invitation={invitation} mode="guest" />;
}
