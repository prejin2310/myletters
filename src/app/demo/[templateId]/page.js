import { notFound } from "next/navigation";
import TemplateRenderer from "@/invitation-templates/TemplateRenderer";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { getTemplateById } from "@/invitation-templates/catalog";

export async function generateMetadata({ params }) {
  const { templateId } = await params;
  const template = getTemplateById(templateId);

  return template ? { title: `${template.name} Demo | My Letter`, description: `View the ${template.name} invitation demo.` } : {};
}

export default async function TemplateDemoPage({ params }) {
  const { templateId } = await params;
  const catalogTemplate = getTemplateById(templateId);
  const template = getInvitationTemplate(templateId);
  const invitation = template?.defaultData;

  if (!catalogTemplate || !template || !invitation) notFound();

  return <TemplateRenderer templateId={templateId} invitation={invitation} mode="guest" />;
}
