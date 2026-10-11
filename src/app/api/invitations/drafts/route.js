import { NextResponse } from 'next/server';
import { verifyFirebaseRequest, requireInvitationOwner, getFirebaseAdminFirestore } from '@/lib/server/firebaseAdmin';
import { deleteOwnedInvitation } from '@/lib/server/publicationService';
import { createEditorDraft, saveEditorDraft } from '@/lib/server/editorDrafts';
export async function POST(request) {
  let user; try { user = await verifyFirebaseRequest(request); } catch { return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 }); }
  try { const { templateId } = await request.json(); const id = await createEditorDraft(user.uid, templateId); return NextResponse.json({ id }); }
  catch (error) { return NextResponse.json({ error: error.message, code: error.code, limit: error.limit }, { status: 400 }); }
}
export async function PATCH(request) {
  let user; try { user = await verifyFirebaseRequest(request); } catch { return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 }); }
  try { const { invitationId, content, theme } = await request.json(); await saveEditorDraft(user.uid, invitationId, content, theme); return NextResponse.json({ saved: true }); }
  catch (error) { return NextResponse.json({ error: error.message }, { status: 400 }); }
}
export async function GET(request) {
  try { const user = await verifyFirebaseRequest(request); const id = new globalThis.URL(request.url).searchParams.get('invitationId'); if (!/^[\w-]+$/.test(id || '')) throw new Error(); const draft = await requireInvitationOwner(id, user.uid); const meta = await getFirebaseAdminFirestore().doc(`templates/${draft.templateId}`).get(); return NextResponse.json({ editorSettings: meta.data()?.editorSettings || {} }); }
  catch { return NextResponse.json({ error: 'Unable to load editor settings.' }, { status: 403 }); }
}
export async function DELETE(request) {
  let user; try { user = await verifyFirebaseRequest(request); } catch { return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 }); }
  try { const { invitationId, confirmPublished = false } = await request.json(); if (!/^[\w-]+$/.test(invitationId || '')) throw new Error('Invalid invitation.'); return NextResponse.json(await deleteOwnedInvitation({ invitationId, ownerId: user.uid, confirmPublished })); }
  catch (error) { return NextResponse.json({ error: error.message || 'Unable to delete draft.' }, { status: 400 }); }
}
