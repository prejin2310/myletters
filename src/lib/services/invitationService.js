import {
  doc,
  collection,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { MAX_ACTIVE_DRAFTS } from "@/lib/invitationPolicy";

const DRAFT_STATUS = "draft";

export class ActiveDraftLimitError extends Error {
  constructor() {
    super("You have reached the active draft limit.");
    this.code = "active-draft-limit-reached";
  }
}

function cloneDefaultData(value) {
  return JSON.parse(JSON.stringify(value));
}

function requireUser(user) {
  if (!user?.uid) throw new Error("You must be signed in to manage an invitation draft.");
  if (!db) throw new Error("Firebase is not configured yet.");
  return user.uid;
}

function getProductionTemplate(templateId) {
  const template = getInvitationTemplate(templateId);
  if (!template?.defaultData) throw new Error("That invitation template is not available.");
  return template;
}

export async function findExistingDraft({ user, templateId }) {
  const ownerId = requireUser(user);
  getProductionTemplate(templateId);
  const draftRef = doc(db, "invitations", `${ownerId}_${templateId}`);
  const snapshot = await getDoc(draftRef);
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

async function draftRequest(user, method, body) {
  const response = await globalThis.fetch('/api/invitations/drafts', { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await user.getIdToken() }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) { if (result.code === 'draft-limit' || result.error?.includes('draft limit')) { const error = new ActiveDraftLimitError(); error.limit = result.limit; throw error; } throw new Error(result.error || 'Unable to save invitation.'); }
  return result;
}
export async function createInvitationDraft({ user, templateId }) {
  requireUser(user);
  const { id } = await draftRequest(user, 'POST', { templateId });
  return getInvitationDraft({ user, invitationId: id });
}

export async function resolveInvitationDraft({ user, templateId }) {
  const existing = await findExistingDraft({ user, templateId });
  return existing || createInvitationDraft({ user, templateId });
}

export async function getInvitationDraft({ user, invitationId }) {
  const ownerId = requireUser(user);
  const snapshot = await getDoc(doc(db, "invitations", invitationId));
  if (!snapshot.exists() || snapshot.data().ownerId !== ownerId) return null;
  return { id: snapshot.id, ...snapshot.data() };
}

export async function listInvitationDrafts({ user }) {
  const ownerId = requireUser(user);
  const snapshot = await getDocs(query(
    collection(db, "invitations"),
    where("ownerId", "==", ownerId),
    where("status", "==", DRAFT_STATUS)
  ));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function listUserInvitations({ user }) {
  const ownerId = requireUser(user);
  const snapshot = await getDocs(query(
    collection(db, "invitations"),
    where("ownerId", "==", ownerId)
  ));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function deleteInvitationDraft({ user, invitationId }) {
  requireUser(user);
  await draftRequest(user, 'DELETE', { invitationId });
}
export async function deletePublishedInvitation({ user, invitationId }) { requireUser(user); await draftRequest(user, 'DELETE', { invitationId, confirmPublished: true }); }

export async function saveInvitationDraft({ user, invitationId, content, theme }) {
  requireUser(user);
  await draftRequest(user, 'PATCH', { invitationId, content, theme });
}

export const invitationExtrasDefaults = {
  blessing: { enabled: false, type: "none", text: "", asset: null },
  music: { enabled: false, source: "library", trackId: "", customerAsset: null },
  map: { enabled: false, displayMode: "button", url: "" },
  calendar: { enabled: false },
  gallery: { enabled: false, photos: [] },
  video: { enabled: false, provider: "youtube", videoId: "", url: "" }
};

export const updateInvitationDraft = saveInvitationDraft;
