import {
  doc,
  collection,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  runTransaction,
  serverTimestamp,
  where,
  updateDoc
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

export async function createInvitationDraft({ user, templateId }) {
  const ownerId = requireUser(user);
  const template = getProductionTemplate(templateId);
  const draftId = `${ownerId}_${templateId}`;
  const reference = doc(db, "invitations", draftId);
  const existing = await getDoc(reference);
  if (existing.exists()) return { id: existing.id, ...existing.data() };
  const activeDrafts = await listInvitationDrafts({ user });
  if (activeDrafts.length >= MAX_ACTIVE_DRAFTS) throw new ActiveDraftLimitError();
  const draftData = {
    ownerId,
    templateId,
    status: DRAFT_STATUS,
    content: cloneDefaultData(template.defaultData),
    theme: {},
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastActiveAt: serverTimestamp()
  };
  const draft = await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(reference);
    if (existing.exists()) return existing.data();
    transaction.set(reference, draftData);
    return draftData;
  });
  return { id: reference.id, ...draft };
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
  const ownerId = requireUser(user);
  const reference = doc(db, "invitations", invitationId);
  const snapshot = await getDoc(reference);
  if (!snapshot.exists() || snapshot.data().ownerId !== ownerId) {
    throw new Error("That invitation draft is not available.");
  }
  await deleteDoc(reference);
}

export async function saveInvitationDraft({ user, invitationId, content, theme }) {
  const ownerId = requireUser(user);
  const reference = doc(db, "invitations", invitationId);
  const snapshot = await getDoc(reference);
  if (!snapshot.exists() || snapshot.data().ownerId !== ownerId) {
    throw new Error("That invitation draft is not available.");
  }
  await updateDoc(doc(db, "invitations", invitationId), {
    content,
    theme,
    updatedAt: serverTimestamp(),
    lastActiveAt: serverTimestamp()
  });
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

export async function unpublishTestInvitation({ user, invitationId }) {
  if (!user?.uid) throw new Error("You must be signed in.");
  const response = await globalThis.fetch(`/api/invitations/${invitationId}/test-publish`, { method: "DELETE", headers: { Authorization: `Bearer ${await user.getIdToken()}` } });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.code || "UNPUBLISH_FAILED");
  return result;
}
