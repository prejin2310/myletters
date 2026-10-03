import { getInvitationTemplate } from "./registry";

export default function TemplateRenderer({ templateId, invitation }) {
  const template = getInvitationTemplate(templateId);

  if (!template) return null;

  const InvitationTemplate = template.component;

  return <InvitationTemplate invitation={invitation} />;
}
