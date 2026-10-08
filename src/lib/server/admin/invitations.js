import "server-only";

import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { asAdminDate, formatAdminDate, getDraftAdminState, normalizeAdminInvitationRows } from "@/lib/server/admin/dashboard";
import { DRAFT_ABANDONED_DAYS, DRAFT_RETENTION_DAYS, DRAFT_WARNING_DAYS } from "@/lib/invitationPolicy";

const PAGE_SIZE = 20;
const DAY = 86400000;

function statusQuery(db, status) {
  const now = new Date();
  const expiry = new Date(now.getTime() - DRAFT_RETENTION_DAYS * DAY);
  const warning = new Date(now.getTime() - (DRAFT_RETENTION_DAYS - DRAFT_WARNING_DAYS) * DAY);
  const abandoned = new Date(now.getTime() - DRAFT_ABANDONED_DAYS * DAY);
  if (status === "published") return db.collection("invitations").where("status", "==", "published").orderBy("lastActiveAt", "desc");
  if (status === "draft") return db.collection("invitations").where("status", "==", "draft").orderBy("lastActiveAt", "desc");
  if (status === "expired") return db.collection("invitations").where("status", "==", "draft").where("lastActiveAt", "<=", expiry).orderBy("lastActiveAt", "desc");
  if (status === "near_expiry") return db.collection("invitations").where("status", "==", "draft").where("lastActiveAt", ">", expiry).where("lastActiveAt", "<=", warning).orderBy("lastActiveAt", "desc");
  if (status === "abandoned") return db.collection("invitations").where("status", "==", "draft").where("lastActiveAt", ">", warning).where("lastActiveAt", "<=", abandoned).orderBy("lastActiveAt", "desc");
  return db.collection("invitations").orderBy("lastActiveAt", "desc");
}

export async function getAdminInvitations({ status = "all", cursor = "", search = "" } = {}) {
  const db = getFirebaseAdminFirestore();
  const term = search.trim();
  let documents; let hasNext = false;
  if (term) {
    const byId = await db.doc(`invitations/${term}`).get();
    let bySlug = null;
    if (!byId.exists) bySlug = await db.collection("invitations").where("slug", "==", term).limit(1).get();
    documents = byId.exists ? [byId] : bySlug?.docs || [];
  } else {
    let query = statusQuery(db, status).limit(PAGE_SIZE + 1);
    if (cursor) { const cursorSnapshot = await db.doc(`invitations/${cursor}`).get(); if (cursorSnapshot.exists) query = query.startAfter(cursorSnapshot); }
    const snapshot = await query.get(); documents = snapshot.docs.slice(0, PAGE_SIZE); hasNext = snapshot.docs.length > PAGE_SIZE;
  }
  const rows = await normalizeAdminInvitationRows(documents);
  const filtered = status === "all" || term ? rows : rows.filter((row) => status === "draft" ? row.storedStatus === "draft" : status === "published" ? row.storedStatus === "published" : row.adminStatus === status);
  return { invitations: filtered, hasNext, nextCursor: filtered.at(-1)?.id || "" };
}

export async function getAdminInvitationDetail(invitationId) {
  const db = getFirebaseAdminFirestore();
  const snapshot = await db.doc(`invitations/${invitationId}`).get();
  if (!snapshot.exists) return null;
  const invitation = { id: snapshot.id, ...snapshot.data() };
  const customerSnapshot = invitation.ownerId ? await db.doc(`users/${invitation.ownerId}`).get() : null;
  const [row] = await normalizeAdminInvitationRows([snapshot]);
  const state = getDraftAdminState(invitation);
  const content = invitation.content || {};
  const couple = content.couple || {};
  return { row, customer: customerSnapshot?.exists ? { uid: customerSnapshot.id, name: customerSnapshot.data().name || customerSnapshot.data().email || "Customer", email: customerSnapshot.data().email || "", phone: customerSnapshot.data().phone || customerSnapshot.data().phoneNumber || "" } : { uid: invitation.ownerId || "", name: row.ownerName, email: row.ownerEmail, phone: "" }, info: { invitationId, templateId: invitation.templateId || "", eventType: invitation.eventType || "", storedStatus: invitation.status || "unknown", derivedStatus: state.status, createdAt: formatAdminDate(invitation.createdAt), updatedAt: formatAdminDate(invitation.lastActiveAt || invitation.updatedAt), publishedAt: formatAdminDate(invitation.publishedAt), slug: invitation.slug || "", expiry: row.expiresAt, eventName: row.displayName, eventDate: content.date || "", eventTime: content.time || "", venue: content.venue?.name || content.venue || "", couple: [couple.primary, couple.secondary, couple.groomName, couple.brideName].filter(Boolean).join(" & ") }, isPublished: invitation.status === "published" };
}
