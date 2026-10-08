import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getInvitationDisplayTitle } from "@/invitation-templates/registry";
import { templates as catalogTemplates } from "@/invitation-templates/catalog";
import { collectMediaPaths } from "@/lib/server/publicationService";
import { getInvitationMediaBucket, getSupabaseServerClient } from "@/lib/server/supabaseServer";
import { DRAFT_ABANDONED_DAYS, DRAFT_RETENTION_DAYS, DRAFT_WARNING_DAYS } from "@/lib/invitationPolicy";

const DAY = 86400000;
const RECENT_LIMIT = 8;
const ATTENTION_LIMIT = 10;

export function asAdminDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (typeof value.seconds === "number") return new Date(value.seconds * 1000);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function activityDate(invitation) {
  return asAdminDate(invitation.lastActiveAt) || asAdminDate(invitation.updatedAt) || asAdminDate(invitation.createdAt);
}

export function getDraftAdminState(invitation, now = new Date()) {
  if (invitation.status !== "draft") return { status: invitation.status || "unknown", expiresAt: null };
  const activity = activityDate(invitation);
  if (!activity) return { status: "active", expiresAt: null };
  const expiresAt = new Date(activity.getTime() + DRAFT_RETENTION_DAYS * DAY);
  const ageDays = Math.floor((now.getTime() - activity.getTime()) / DAY);
  const warningAt = new Date(expiresAt.getTime() - DRAFT_WARNING_DAYS * DAY);
  if (now > expiresAt) return { status: "expired", expiresAt };
  if (now >= warningAt) return { status: "near_expiry", expiresAt };
  if (ageDays >= DRAFT_ABANDONED_DAYS) return { status: "abandoned", expiresAt };
  return { status: "active", expiresAt };
}

export function formatAdminDate(value) {
  const date = asAdminDate(value);
  return date ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date) : "—";
}

function formatExpiry(expiresAt, now) {
  if (!expiresAt) return "—";
  const days = Math.ceil((expiresAt.getTime() - now.getTime()) / DAY);
  if (days < 0) return `Expired ${Math.abs(days)}d ago`;
  if (days === 0) return "Expires today";
  if (days === 1) return "Expires tomorrow";
  return `Expires in ${days}d`;
}

function templateLabel(invitation) {
  const templateId = invitation.templateId || "";
  return catalogTemplates.find((template) => template.id === templateId)?.name || (templateId ? templateId.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ") : "Unknown template");
}

async function customerMap(ownerIds) {
  const db = getFirebaseAdminFirestore();
  const refs = [...ownerIds].filter(Boolean).map((uid) => db.doc(`users/${uid}`));
  const snapshots = refs.length ? await db.getAll(...refs) : [];
  return new Map(snapshots.map((snapshot) => [snapshot.id, snapshot.exists ? snapshot.data() : {}]));
}

function normalizeInvitation(snapshot, customers, now) {
  const invitation = { id: snapshot.id, ...snapshot.data() };
  const customer = customers.get(invitation.ownerId) || {};
  const state = getDraftAdminState(invitation, now);
  const title = getInvitationDisplayTitle(invitation.templateId, invitation.content);
  const updatedAt = activityDate(invitation);
  return {
    id: invitation.id,
    ownerUid: invitation.ownerId || "",
    ownerName: customer.name || customer.displayName || customer.email || (invitation.ownerId ? `Customer ${invitation.ownerId.slice(0, 8)}` : "Customer"),
    ownerEmail: customer.email || "",
    templateId: invitation.templateId || "",
    templateName: templateLabel(invitation),
    displayName: title === "Untitled invitation" ? `Invitation ${invitation.id.slice(-6)}` : title,
    storedStatus: invitation.status || "unknown",
    adminStatus: state.status,
    updatedAt: formatAdminDate(updatedAt),
    updatedAtMs: updatedAt?.getTime() || 0,
    expiresAt: formatExpiry(state.expiresAt, now),
    isPublished: invitation.status === "published"
  };
}

async function normalizeRows(snapshots, now) {
  const customerIds = new Set(snapshots.map((snapshot) => snapshot.data()?.ownerId));
  const customers = await customerMap(customerIds);
  return snapshots.map((snapshot) => normalizeInvitation(snapshot, customers, now));
}

export async function normalizeAdminInvitationRows(snapshots, now = new Date()) { return normalizeRows(snapshots, now); }

export async function getAdminDashboardData() {
  const db = getFirebaseAdminFirestore();
  const now = new Date();
  const expiryThreshold = new Date(now.getTime() - DRAFT_RETENTION_DAYS * DAY);
  const warningThreshold = new Date(now.getTime() - (DRAFT_RETENTION_DAYS - DRAFT_WARNING_DAYS) * DAY);
  const abandonedThreshold = new Date(now.getTime() - DRAFT_ABANDONED_DAYS * DAY);
  const [usersCount, invitationsCount, draftsCount, publishedCount, expiredCount, nearOrExpiredCount, attentionOrOlderCount, recentDrafts, recentInvitations, attention] = await Promise.all([
    db.collection("users").count().get(),
    db.collection("invitations").count().get(),
    db.collection("invitations").where("status", "==", "draft").count().get(),
    db.collection("invitations").where("status", "==", "published").count().get(),
    db.collection("invitations").where("status", "==", "draft").where("lastActiveAt", "<=", expiryThreshold).orderBy("lastActiveAt", "desc").count().get(),
    db.collection("invitations").where("status", "==", "draft").where("lastActiveAt", "<=", warningThreshold).orderBy("lastActiveAt", "desc").count().get(),
    db.collection("invitations").where("status", "==", "draft").where("lastActiveAt", "<=", abandonedThreshold).orderBy("lastActiveAt", "desc").count().get(),
    db.collection("invitations").where("status", "==", "draft").orderBy("lastActiveAt", "desc").limit(RECENT_LIMIT).get(),
    db.collection("invitations").orderBy("updatedAt", "desc").limit(RECENT_LIMIT).get(),
    db.collection("invitations").where("status", "==", "draft").where("lastActiveAt", "<=", abandonedThreshold).orderBy("lastActiveAt", "desc").limit(ATTENTION_LIMIT).get()
  ]);
  const [draftRows, invitationRows, attentionRows] = await Promise.all([normalizeRows(recentDrafts.docs, now), normalizeRows(recentInvitations.docs, now), normalizeRows(attention.docs, now)]);
  const expired = expiredCount.data().count;
  const nearExpiry = Math.max(0, nearOrExpiredCount.data().count - expired);
  const abandoned = Math.max(0, attentionOrOlderCount.data().count - nearOrExpiredCount.data().count);
  const cleanup = { nearExpiry, expired, abandoned };
  return {
    metrics: { users: usersCount.data().count, invitations: invitationsCount.data().count, drafts: draftsCount.data().count, published: publishedCount.data().count },
    cleanup,
    needsAttention: attentionRows.filter((row) => ["near_expiry", "expired", "abandoned"].includes(row.adminStatus)),
    recentDrafts: draftRows,
    recentInvitations: invitationRows
  };
}

export async function deleteAdminInvitation({ invitationId, adminUid, reason }) {
  const db = getFirebaseAdminFirestore();
  const reference = db.doc(`invitations/${invitationId}`);
  const snapshot = await reference.get();
  if (!snapshot.exists) { const error = new Error("Invitation not found."); error.code = "not-found"; throw error; }
  const invitation = { id: snapshot.id, ...snapshot.data() };
  if (!invitation.ownerId || !invitation.templateId) { const error = new Error("Invitation cannot be safely removed."); error.code = "invalid-invitation"; throw error; }
  if (invitation.status === "published" && !reason?.trim()) { const error = new Error("A reason is required for published invitations."); error.code = "reason-required"; throw error; }
  const prefix = `${invitation.ownerId}/${invitationId}/`;
  const paths = [...collectMediaPaths({ content: invitation.content, theme: invitation.theme })].filter((path) => path.startsWith(prefix) && !path.includes(".."));
  if (paths.length) {
    const { error } = await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).remove(paths);
    if (error) { const cleanupError = new Error("Invitation media could not be cleaned up."); cleanupError.code = "media-cleanup-failed"; throw cleanupError; }
  }
  const batch = db.batch();
  batch.delete(reference);
  if (invitation.slug) batch.delete(db.doc(`publicInvitations/${invitation.slug}`));
  batch.set(db.collection("adminAudit").doc(), { adminUid, action: "invitation.deleted", targetType: "invitation", targetId: invitationId, ownerUid: invitation.ownerId, templateId: invitation.templateId, previousStatus: invitation.status || "unknown", reason: reason?.trim() || null, timestamp: FieldValue.serverTimestamp() });
  await batch.commit();
  return { deleted: true, mediaCleaned: paths.length };
}
