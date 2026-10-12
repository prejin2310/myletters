import { notFound } from "next/navigation";
import TemplateRenderer from "@/invitation-templates/TemplateRenderer";
import { getDemoInvitation } from "@/lib/server/admin/templateSamples";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { getTemplateById } from "@/invitation-templates/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { templateId } = await params;
  // Metadata must not make the public demo unavailable when Firestore is
  // temporarily unavailable. The shipped template manifest has this data.
  const template = getTemplateById(templateId);

  return template ? { title: `${template.name} Demo | My Letter`, description: `View the ${template.name} invitation demo.` } : {};
}

export default async function TemplateDemoPage({ params }) {
  const { templateId } = await params;
  if (!getInvitationTemplate(templateId)) notFound();
  const invitation = await getDemoInvitation(templateId);

  if (!invitation) notFound();

  return <TemplateRenderer templateId={templateId} invitation={invitation} mode="guest" />;
}
