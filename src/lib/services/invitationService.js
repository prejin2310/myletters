import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getInvitationTemplate } from "@/invitation-templates/registry";

const DRAFT_STATUS = "draft";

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

export async function updateInvitationDraft({ user, invitationId, changes }) {
  requireUser(user);
  const safeChanges = { ...changes };
  delete safeChanges.ownerId;
  delete safeChanges.createdAt;
  await updateDoc(doc(db, "invitations", invitationId), {
    ...safeChanges,
    updatedAt: serverTimestamp(),
    lastActiveAt: serverTimestamp()
  });
}
