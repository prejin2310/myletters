import { getInvitationTemplate } from "./registry";

export default function TemplateRenderer({ templateId, invitation, mode = "guest", onSelectRegion, onChange, onFocus, user, invitationId }) {
  const template = getInvitationTemplate(templateId);

  if (!template) return null;

  const InvitationTemplate = template.component;

  return <InvitationTemplate invitation={invitation} mode={mode} onSelectRegion={onSelectRegion} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} />;
}
