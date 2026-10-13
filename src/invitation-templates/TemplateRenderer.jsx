import { getInvitationTemplate } from "./registry";
import InvitationStage from '@/components/editor/InvitationStage';

export default function TemplateRenderer({ templateId, invitation, mode = "guest", onSelectRegion, onChange, onFocus, user, invitationId }) {
  const template = getInvitationTemplate(templateId);

  if (!template) return null;

  const InvitationTemplate = template.component;

  const v = invitation.editorV4 || {};
  const data = { ...invitation, music: { enabled: false } };
  if (v.photoMode === 'separate') data.couplePhoto = v.bridePhoto || v.groomPhoto || null;
  if (v.symbol !== undefined) data.opening = { ...data.opening, logo: null, symbol: { type: "none" }, blessing: { type: 'none' } };
  if (v.nameOrder === 'bride-first') {
    const couple = invitation.couple || {}, note = invitation.invitation || {};
    data.couple = { ...couple, groomName: couple.brideName, brideName: couple.groomName, primary: couple.secondary, secondary: couple.primary, localGroomName: couple.localBrideName, localBrideName: couple.localGroomName };
    data.invitation = { ...note, groomFamily: note.brideFamily, brideFamily: note.groomFamily };
  }
  return <InvitationStage invitation={invitation} mode={mode} config={template.editorConfig}><InvitationTemplate invitation={data} mode={mode} onSelectRegion={onSelectRegion} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} /></InvitationStage>;
}
