import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getInvitationDisplayTitle } from "@/invitation-templates/registry";
import { getInvitationMediaBucket, getSupabaseServerClient } from "@/lib/server/supabaseServer";

function slugPart(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
}

function makeBaseSlug(invitation) {
  const couple = invitation.content?.couple || {};
  return slugPart([couple.primary, couple.secondary].filter(Boolean).join(" and ") || getInvitationDisplayTitle(invitation.templateId, invitation.content) || invitation.templateId) || "invitation";
}

function cloneGuestData(value) {
  if (Array.isArray(value)) return value.map(cloneGuestData);
  if (!value || typeof value !== "object") return value;
  const next = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneGuestData(item)]));
  if (next.path && next.mimeType === "image/webp") delete next.src;
  if (next.path && next.mimeType === "audio/mpeg") delete next.url;
  return next;
}

// This deliberately copies only guest-facing fields. Private account/payment fields never enter this document.
export function toPublicInvitation(invitation, slug) {
  return {
    templateId: invitation.templateId,
    slug,
    eventType: invitation.eventType || "wedding",
    content: cloneGuestData(invitation.content || {}),
    theme: cloneGuestData(invitation.theme || invitation.content?.theme || {}),
    publishedAt: FieldValue.serverTimestamp()
  };
}

function validateInvitation(invitation) {
  const couple = invitation.content?.couple;
  if (!invitation.templateId || !(couple?.primary || couple?.groomName)?.trim() || !(couple?.secondary || couple?.brideName)?.trim() || !(invitation.content?.date || invitation.content?.event?.date)) {
    const error = new Error("Invitation is not ready to publish.");
    error.code = "invalid-invitation";
    throw error;
  }
}

export async function publishInvitation({ invitationId, authenticatedUser, paymentContext }) {
  const db = getFirebaseAdminFirestore();
  const invitationRef = db.doc(`invitations/${invitationId}`);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(invitationRef);
    if (!snapshot.exists) { const e = new Error("Invitation is not ready to publish."); e.code = "invalid-invitation"; throw e; }
    const invitation = { id: snapshot.id, ...snapshot.data() };
    if (invitation.ownerId !== authenticatedUser.uid) { const e = new Error("Invitation ownership could not be verified."); e.code = "forbidden"; throw e; }
    if (invitation.status === "published" && invitation.slug) {
      return { slug: invitation.slug, alreadyPublished: true };
    }
    if (invitation.status !== "draft") { const e = new Error("Invitation is not ready to publish."); e.code = "invalid-invitation"; throw e; }
    validateInvitation(invitation);

    const base = makeBaseSlug(invitation);
    let slug = base;
    let suffix = 1;
    while ((await transaction.get(db.doc(`publicInvitations/${slug}`))).exists) slug = `${base}-${++suffix}`;
    const publicRef = db.doc(`publicInvitations/${slug}`);
    const publicData = toPublicInvitation(invitation, slug);
    transaction.set(publicRef, publicData);
    transaction.update(invitationRef, {
      status: "published",
      slug,
      publishedAt: FieldValue.serverTimestamp(),
      payment: paymentContext,
      updatedAt: FieldValue.serverTimestamp(),
      lastActiveAt: FieldValue.serverTimestamp()
    });
    return { slug, alreadyPublished: false };
  });
}

export function collectMediaPaths(value, paths = new Set()) {
  if (Array.isArray(value)) value.forEach((item) => collectMediaPaths(item, paths));
  else if (value && typeof value === "object") { if (typeof value.path === "string" && value.mimeType === "image/webp") paths.add(value.path); Object.values(value).forEach((item) => collectMediaPaths(item, paths)); }
  return paths;
}

export async function deleteOwnedInvitation({ invitationId, ownerId, confirmPublished = false }) {
  const db = getFirebaseAdminFirestore(); const reference = db.doc(`invitations/${invitationId}`);
  const snapshot = await reference.get();
  if (!snapshot.exists || snapshot.data()?.ownerId !== ownerId) throw new Error("This invitation is not available.");
  const invitation = { id: snapshot.id, ...snapshot.data() };
  if (!["draft", "published"].includes(invitation.status)) throw new Error("This invitation cannot be deleted.");
  if (invitation.status === "published" && !confirmPublished) throw new Error("Confirm removal of the published invitation.");
  const prefix = `${ownerId}/${invitationId}/`;
  const paths = [...collectMediaPaths({ content: invitation.content, theme: invitation.theme })].filter(path => path.startsWith(prefix) && !path.includes(".."));
  if (paths.length) { const { error } = await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).remove(paths); if (error) throw new Error("Invitation media could not be removed."); }
  const batch = db.batch(); batch.delete(reference); if (invitation.slug) batch.delete(db.doc(`publicInvitations/${invitation.slug}`)); batch.set(db.collection("adminAudit").doc(), { adminUid: ownerId, action: "invitation.deleted_by_owner", targetType: "invitation", targetId: invitationId, previousStatus: invitation.status, timestamp: FieldValue.serverTimestamp() }); await batch.commit();
  return { deleted: true, wasPublished: invitation.status === "published" };
}
