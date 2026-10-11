"use client";
import { useSearchParams } from 'next/navigation';
import InvitationEditor from '@/components/editor/InvitationEditor';
import { getInvitationTemplate } from '@/invitation-templates/registry';
const editorUser = { uid: 'editor-test', getIdToken: async () => 'test-token-not-valid-for-firebase' };
export default function EditorFixture() {
  const query = useSearchParams(); const templateId = query.get('template') || 'golden-bloom';
  const template = getInvitationTemplate(templateId);
  return <InvitationEditor editorUser={editorUser} draft={{ id: `editor-test_${templateId}`, templateId, status: 'draft', content: template.defaultData, theme: {} }} templateName="Editor V4 test invitation" />;
}
