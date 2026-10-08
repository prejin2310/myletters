import "server-only";

import { FieldPath } from "firebase-admin/firestore";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { formatAdminDate, normalizeAdminInvitationRows } from "@/lib/server/admin/dashboard";

const PAGE_SIZE = 20;
const INVITATION_LIMIT = 20;

function displayUser(uid, data = {}) { return { uid, name: data.name || data.displayName || data.email || data.phone || "Customer", email: data.email || "", phone: data.phone || data.phoneNumber || "", photoURL: data.photoURL || "", joined: formatAdminDate(data.createdAt) }; }

async function groupedInvitationCounts(userIds) {
  if (!userIds.length) return new Map();
  const db = getFirebaseAdminFirestore();
  const snapshot = await db.collection("invitations").where("ownerId", "in", userIds).get();
  const totals = new Map(userIds.map((uid) => [uid, { invitations: 0, drafts: 0, published: 0 }]));
  snapshot.docs.forEach((document) => { const invitation = document.data(); const count = totals.get(invitation.ownerId); if (!count) return; count.invitations += 1; if (invitation.status === "draft") count.drafts += 1; if (invitation.status === "published") count.published += 1; });
  return totals;
}

export async function getAdminUsers({ query = "", cursor = "" } = {}) {
  const db = getFirebaseAdminFirestore();
  const search = query.trim();
  let snapshots;
  let hasNext = false;
  if (search) {
    const checks = [db.collection("users").where("email", "==", search).limit(PAGE_SIZE), db.collection("users").where("phone", "==", search).limit(PAGE_SIZE), db.collection("users").where("phoneNumber", "==", search).limit(PAGE_SIZE), db.collection("users").where("name", "==", search).limit(PAGE_SIZE), db.collection("users").where(FieldPath.documentId(), "==", search).limit(1)];
    const results = await Promise.all(checks.map((check) => check.get()));
    const unique = new Map(results.flatMap((result) => result.docs).map((document) => [document.id, document]));
    snapshots = [...unique.values()].slice(0, PAGE_SIZE);
  } else {
    let request = db.collection("users").orderBy("createdAt", "desc").limit(PAGE_SIZE + 1);
    if (cursor) { const cursorSnapshot = await db.doc(`users/${cursor}`).get(); if (cursorSnapshot.exists) request = request.startAfter(cursorSnapshot); }
    const result = await request.get();
    hasNext = result.docs.length > PAGE_SIZE;
    snapshots = result.docs.slice(0, PAGE_SIZE);
  }
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const [counts, totalUsers, newThisMonth] = await Promise.all([groupedInvitationCounts(snapshots.map((snapshot) => snapshot.id)), db.collection("users").count().get(), db.collection("users").where("createdAt", ">=", monthStart).count().get()]);
  return { users: snapshots.map((snapshot) => ({ ...displayUser(snapshot.id, snapshot.data()), ...(counts.get(snapshot.id) || { invitations: 0, drafts: 0, published: 0 }) })), metrics: { total: totalUsers.data().count, newThisMonth: newThisMonth.data().count }, hasNext, nextCursor: snapshots.at(-1)?.id || "", searchActive: Boolean(search) };
}

export async function getAdminUserDetail(uid) {
  const db = getFirebaseAdminFirestore();
  const userSnapshot = await db.doc(`users/${uid}`).get();
  if (!userSnapshot.exists) return null;
  const [allCount, draftCount, publishedCount, invitationSnapshot] = await Promise.all([
    db.collection("invitations").where("ownerId", "==", uid).count().get(),
    db.collection("invitations").where("ownerId", "==", uid).where("status", "==", "draft").count().get(),
    db.collection("invitations").where("ownerId", "==", uid).where("status", "==", "published").count().get(),
    db.collection("invitations").where("ownerId", "==", uid).orderBy("lastActiveAt", "desc").limit(INVITATION_LIMIT).get()
  ]);
  let providers = "—";
  try { const authUser = await getFirebaseAdminAuth().getUser(uid); providers = authUser.providerData.map((provider) => provider.providerId === "google.com" ? "Google" : provider.providerId === "phone" ? "Phone" : provider.providerId).join(", ") || "—"; } catch {}
  return { user: { ...displayUser(uid, userSnapshot.data()), provider: providers }, summary: { invitations: allCount.data().count, drafts: draftCount.data().count, published: publishedCount.data().count, orders: null }, invitations: await normalizeAdminInvitationRows(invitationSnapshot.docs) };
}
